import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { PNW_VENUES } from "@/lib/venues";
import { PNW_TOURNAMENTS_SEED } from "@/lib/tournaments";

export interface SearchTeamHit {
  id: number;
  slug: string;
  name: string;
  clubName: string;
  clubLogo: string | null;
  clubColor: string;
  leagueSlug: string;
  leagueShortName: string;
  divisionName: string;
  ageGroup: string;
  gender: string;
  rank: number | null;
  record: string;
  ppm: number;
}

export interface SearchClubHit {
  id: number;
  slug: string;
  name: string;
  city: string;
  region: string;
  logoUrl: string | null;
  primaryColor: string;
  teamCount: number;
  isWa: boolean;
}

export interface SearchVenueHit {
  slug: string;
  name: string;
  city: string;
  region: string;
  surface: string;
  fieldCountLabel: string;
}

export interface SearchTournamentHit {
  slug: string;
  name: string;
  city: string;
  venueName: string;
  startDate: string;
  endDate: string;
  ageGroups: string;
}

export interface SearchPageHit {
  href: string;
  title: string;
  subtitle: string;
  keywords: string;
}

const QUICK_PAGES: SearchPageHit[] = [
  {
    href: "/matchday",
    title: "This Weekend Matchday Hub",
    subtitle: "Weekend fixtures, marquee clashes, upsets & field weather",
    keywords: "matchday weekend games clashes upsets streaks schedule live",
  },
  {
    href: "/my-teams",
    title: "My Family Schedule",
    subtitle: "Pinned teams, combined .ics calendar & cloud sync",
    keywords: "my family watchlist pinned calendar ics sync kids",
  },
  {
    href: "/venues/starfire",
    title: "Starfire Sports Complex Hub",
    subtitle: "Tukwila, WA · 12 outdoor fields, parking tips & live AQI",
    keywords: "starfire tukwila sports complex tournaments parking weather",
  },
  {
    href: "/venues",
    title: "PNW Soccer Venue Guides (24 Complexes)",
    subtitle: "Parking tips, turf vs grass, field maps & live weather/AQI",
    keywords: "venues fields complexes parking turf grass maps guides",
  },
  {
    href: "/tryouts",
    title: "PNW Tryout Hub",
    subtitle: "Club tryout windows, age matrix & open registration links",
    keywords: "tryouts tryout registration age matrix club",
  },
  {
    href: "/tryouts/compare",
    title: "Compare WA Soccer Clubs",
    subtitle: "Side-by-side club comparison across leagues, tiers & regions",
    keywords: "compare clubs side by side eastside crossfire seattle united pacnw",
  },
  {
    href: "/tryouts/guide",
    title: "Parent Club Finder Guide",
    subtitle: "Match your player to the right WA league & club pathway",
    keywords: "parent guide finder recommendation pathway",
  },
  {
    href: "/tournaments",
    title: "PNW Tournaments Calendar",
    subtitle: "2026–27 Washington & Starfire youth soccer tournaments",
    keywords: "tournaments cups state cup rainier crossfire challenge starfire",
  },
  {
    href: "/programs",
    title: "WA Elite Pathways (WYS EPD & WPL Academy)",
    subtitle: "ODP, id2/PDP & national showcase dates",
    keywords: "pathways epd odp wpl academy id2 pdp showcase",
  },
  {
    href: "/leagues",
    title: "Leagues & Division Tables",
    subtitle: "MLS NEXT, ECNL, ECNL RL, RCL & WPL standings",
    keywords: "leagues standings tables divisions mls next ecnl rcl wpl",
  },
];

/**
 * Expand a single search token into equivalent youth-soccer variants:
 * e.g. "2012" -> ["2012", "u15", "b12", "g12", "12b", "12g"]
 *      "u15"  -> ["u15", "2012"]
 *      "b12"  -> ["b12", "12b", "2012", "u15"] (plus implies boys)
 */
function expandTokenVariants(token: string): { variants: string[]; impliedGender?: "boys" | "girls" } {
  const t = token.toLowerCase();
  const variants = new Set<string>([t]);
  let impliedGender: "boys" | "girls" | undefined;

  // 4-digit birth year (2007–2019) -> corresponding U-age for 2026-27 season (2027 - birthYear)
  const yr4 = t.match(/^(20(?:0[7-9]|1[0-9]))$/);
  if (yr4) {
    const year = Number.parseInt(yr4[1], 10);
    const shortYr = yr4[1].slice(2);
    const uAge = 2027 - year;
    if (uAge >= 8 && uAge <= 19) variants.add(`u${uAge}`);
    variants.add(`b${shortYr}`);
    variants.add(`g${shortYr}`);
    variants.add(`${shortYr}b`);
    variants.add(`${shortYr}g`);
    return { variants: [...variants] };
  }

  // U-age like "u15" -> corresponding birth year "2012"
  const uMatch = t.match(/^u(0?[89]|1[0-9])$/);
  if (uMatch) {
    const age = Number.parseInt(uMatch[1], 10);
    const birthYear = 2027 - age;
    variants.add(String(birthYear));
    return { variants: [...variants] };
  }

  // Gender + 2-digit year like "b12", "g12", "12b", "12g", "b2012", "g2012"
  const bgMatch = t.match(/^([bg])(?:20)?(0[7-9]|1[0-9])$/) || t.match(/^(?:20)?(0[7-9]|1[0-9])([bg])$/);
  if (bgMatch) {
    const isLetterFirst = bgMatch[1] === "b" || bgMatch[1] === "g";
    const gChar = isLetterFirst ? bgMatch[1] : bgMatch[2];
    const yr2 = isLetterFirst ? bgMatch[2] : bgMatch[1];
    impliedGender = gChar === "b" ? "boys" : "girls";
    const fullYear = 2000 + Number.parseInt(yr2, 10);
    const uAge = 2027 - fullYear;
    variants.add(String(fullYear));
    if (uAge >= 8 && uAge <= 19) variants.add(`u${uAge}`);
    variants.add(`${gChar}${yr2}`);
    variants.add(`${yr2}${gChar}`);
    return { variants: [...variants], impliedGender };
  }

  return { variants: [...variants] };
}

function matchesAllTokens(haystack: string, parsedTokens: Array<{ variants: string[]; impliedGender?: "boys" | "girls" }>): boolean {
  const hay = haystack.toLowerCase();
  for (const pt of parsedTokens) {
    const variantMatched = pt.variants.some((v) => hay.includes(v));
    if (!variantMatched) return false;
    if (pt.impliedGender && !hay.includes(pt.impliedGender)) return false;
  }
  return true;
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  if (checkRateLimit({ bucket: "search", ip, windowMs: 60_000, maxPerIp: 120, maxGlobal: 600 })) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const rawQuery = (searchParams.get("q") || "").trim().slice(0, 80);

  const db = getDb();

  // Empty query -> return curated fast-jump items (popular WA clubs, marquee venues, quick pages)
  if (!rawQuery) {
    const featuredClubs = db
      .prepare(
        `SELECT c.id, c.slug, c.name, c.city, c.region, c.logo_url, c.primary_color, c.is_wa,
                COUNT(t.id) AS team_count
         FROM clubs c
         JOIN teams t ON t.club_id = c.id
         WHERE c.is_wa = 1
         GROUP BY c.id
         ORDER BY COUNT(DISTINCT t.league_id) DESC, team_count DESC, c.name ASC
         LIMIT 5`
      )
      .all() as unknown as Array<{
      id: number;
      slug: string;
      name: string;
      city: string;
      region: string;
      logo_url: string | null;
      primary_color: string;
      is_wa: number;
      team_count: number;
    }>;

    const clubs: SearchClubHit[] = featuredClubs.map((c) => ({
      id: Number(c.id),
      slug: c.slug,
      name: c.name,
      city: c.city,
      region: c.region,
      logoUrl: c.logo_url,
      primaryColor: c.primary_color,
      teamCount: Number(c.team_count),
      isWa: Number(c.is_wa) === 1,
    }));

    const venues: SearchVenueHit[] = PNW_VENUES.slice(0, 4).map((v) => ({
      slug: v.slug,
      name: v.name,
      city: v.city,
      region: v.region,
      surface: v.surface,
      fieldCountLabel: v.fieldCountLabel,
    }));

    return NextResponse.json({
      query: "",
      teams: [],
      clubs,
      venues,
      tournaments: [],
      pages: QUICK_PAGES.slice(0, 4).map(({ href, title, subtitle }) => ({ href, title, subtitle })),
    });
  }

  const rawTokens = rawQuery
    .toLowerCase()
    .split(/[\s,/–-]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);

  const parsedTokens = rawTokens.map(expandTokenVariants);

  // 1. Search Teams in SQLite (each token must match via at least one expanded variant)
  const teamWhereParts: string[] = [];
  const teamParams: string[] = [];
  const teamHaystackSql = `LOWER(
    COALESCE(t.name, '') || ' ' ||
    COALESCE(c.name, '') || ' ' ||
    COALESCE(c.short_name, '') || ' ' ||
    COALESCE(c.city, '') || ' ' ||
    COALESCE(c.region, '') || ' ' ||
    COALESCE(t.age_group, '') || ' ' ||
    COALESCE(t.gender, '') || ' ' ||
    COALESCE(l.short_name, '') || ' ' ||
    COALESCE(l.name, '') || ' ' ||
    COALESCE(d.name, '')
  )`;

  for (const pt of parsedTokens) {
    const orClauses = pt.variants.map(() => `${teamHaystackSql} LIKE ?`);
    teamWhereParts.push(`(${orClauses.join(" OR ")})`);
    for (const v of pt.variants) teamParams.push(`%${v}%`);
    if (pt.impliedGender) {
      teamWhereParts.push(`LOWER(t.gender) = ?`);
      teamParams.push(pt.impliedGender);
    }
  }

  const prefixParam = `${rawQuery.toLowerCase()}%`;
  const rawTeamRows = db
    .prepare(
      `SELECT
        t.id, t.slug, t.name, t.age_group, t.gender, t.rank, t.wins, t.draws, t.losses, t.ppm,
        c.name AS club_name, c.logo_url AS club_logo, c.primary_color AS club_color, c.is_wa,
        l.slug AS league_slug, l.short_name AS league_short_name, l.priority AS league_priority,
        d.name AS division_name
       FROM teams t
       JOIN clubs c ON c.id = t.club_id
       JOIN leagues l ON l.id = t.league_id
       JOIN divisions d ON d.id = t.division_id
       WHERE ${teamWhereParts.join(" AND ")}
       ORDER BY
         c.is_wa DESC,
         CASE WHEN LOWER(t.name) LIKE ? OR LOWER(c.name) LIKE ? THEN 0 ELSE 1 END ASC,
         l.priority ASC,
         COALESCE(t.rank, 999) ASC,
         t.ppm DESC
       LIMIT 10`
    )
    .all(...teamParams, prefixParam, prefixParam) as unknown as Array<{
    id: number;
    slug: string;
    name: string;
    age_group: string;
    gender: string;
    rank: number | null;
    wins: number;
    draws: number;
    losses: number;
    ppm: number;
    club_name: string;
    club_logo: string | null;
    club_color: string;
    league_slug: string;
    league_short_name: string;
    division_name: string;
  }>;

  const teams: SearchTeamHit[] = rawTeamRows.map((r) => ({
    id: Number(r.id),
    slug: r.slug,
    name: r.name,
    clubName: r.club_name,
    clubLogo: r.club_logo,
    clubColor: r.club_color,
    leagueSlug: r.league_slug,
    leagueShortName: r.league_short_name,
    divisionName: r.division_name,
    ageGroup: r.age_group,
    gender: r.gender,
    rank: r.rank != null ? Number(r.rank) : null,
    record: `${r.wins}-${r.draws}-${r.losses}`,
    ppm: Number(r.ppm),
  }));

  // 2. Search Clubs in SQLite
  const clubWhereParts: string[] = [];
  const clubParams: string[] = [];
  const clubHaystackSql = `LOWER(
    COALESCE(c.name, '') || ' ' ||
    COALESCE(c.short_name, '') || ' ' ||
    COALESCE(c.city, '') || ' ' ||
    COALESCE(c.region, '') || ' ' ||
    COALESCE(c.slug, '')
  )`;

  for (const pt of parsedTokens) {
    const orClauses = pt.variants.map(() => `${clubHaystackSql} LIKE ?`);
    clubWhereParts.push(`(${orClauses.join(" OR ")})`);
    for (const v of pt.variants) clubParams.push(`%${v}%`);
  }

  const rawClubRows = db
    .prepare(
      `SELECT c.id, c.slug, c.name, c.city, c.region, c.logo_url, c.primary_color, c.is_wa,
              COUNT(t.id) AS team_count
       FROM clubs c
       LEFT JOIN teams t ON t.club_id = c.id
       WHERE ${clubWhereParts.join(" AND ")}
       GROUP BY c.id
       ORDER BY
         c.is_wa DESC,
         CASE WHEN LOWER(c.name) LIKE ? OR LOWER(c.short_name) LIKE ? THEN 0 ELSE 1 END ASC,
         team_count DESC,
         c.name ASC
       LIMIT 6`
    )
    .all(...clubParams, prefixParam, prefixParam) as unknown as Array<{
    id: number;
    slug: string;
    name: string;
    city: string;
    region: string;
    logo_url: string | null;
    primary_color: string;
    is_wa: number;
    team_count: number;
  }>;

  const clubs: SearchClubHit[] = rawClubRows.map((c) => ({
    id: Number(c.id),
    slug: c.slug,
    name: c.name,
    city: c.city,
    region: c.region,
    logoUrl: c.logo_url,
    primaryColor: c.primary_color,
    teamCount: Number(c.team_count),
    isWa: Number(c.is_wa) === 1,
  }));

  // 3. Search 24 PNW Venues & Field Guides
  const venues: SearchVenueHit[] = PNW_VENUES.filter((v) => {
    const hay = [
      v.name,
      v.shortName,
      v.city,
      v.region,
      v.address,
      v.surface,
      ...v.homeClubs.map((hc) => hc.name),
    ].join(" ");
    return matchesAllTokens(hay, parsedTokens);
  })
    .slice(0, 5)
    .map((v) => ({
      slug: v.slug,
      name: v.name,
      city: v.city,
      region: v.region,
      surface: v.surface,
      fieldCountLabel: v.fieldCountLabel,
    }));

  // 4. Search PNW Tournaments
  const tournaments: SearchTournamentHit[] = PNW_TOURNAMENTS_SEED.filter((t) => {
    const hay = [t.name, t.host_name, t.venue_name, t.city, t.region, t.age_groups, t.level, t.sanctioning].join(" ");
    return matchesAllTokens(hay, parsedTokens);
  })
    .slice(0, 4)
    .map((t) => ({
      slug: t.slug,
      name: t.name,
      city: t.city,
      venueName: t.venue_name,
      startDate: t.start_date,
      endDate: t.end_date,
      ageGroups: t.age_groups,
    }));

  // 5. Search Quick Pages / Pathways
  const pages = QUICK_PAGES.filter((p) => matchesAllTokens(`${p.title} ${p.subtitle} ${p.keywords}`, parsedTokens))
    .slice(0, 4)
    .map(({ href, title, subtitle }) => ({ href, title, subtitle }));

  return NextResponse.json({
    query: rawQuery,
    teams,
    clubs,
    venues,
    tournaments,
    pages,
  });
}
