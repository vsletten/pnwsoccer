import { getDb } from "./db";
import type { EnrichedMatch } from "./queries";
import type { TeamWithClub } from "./standings";
import { lookupVenueGuide } from "./venues";

export interface MatchdayFixture extends EnrichedMatch {
  age_group: string;
  gender: string;
  home_ppm: number | null;
  away_ppm: number | null;
  home_gp: number | null;
  away_gp: number | null;
  home_region: string | null;
  away_region: string | null;
  home_is_wa: number;
  away_is_wa: number;
  venue_guide_slug: string | null;
  venue_guide_name: string | null;
}

export interface MarqueeClash {
  match: MatchdayFixture;
  badge: string;
  combinedPpm: number;
}

export interface RecentUpset {
  match: MatchdayFixture;
  winnerName: string;
  winnerRank: number;
  loserName: string;
  loserRank: number;
  rankGap: number;
  scoreLabel: string;
}

export interface HotTeamStreak {
  team: TeamWithClub;
  winStreak: number;
  unbeaten: boolean;
}

export interface MatchdayHubData {
  windowLabel: string;
  isCurrentWeekend: boolean;
  weekendStart: string;
  weekendEnd: string;
  weekendFixtures: MatchdayFixture[];
  next7DaysFixtures: MatchdayFixture[];
  recentResults: MatchdayFixture[];
  marqueeClashes: MarqueeClash[];
  recentUpsets: RecentUpset[];
  hotTeams: HotTeamStreak[];
}

function pacificTodayIso(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value || "2026";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${d}`;
}

function addDaysIso(iso: string, delta: number): string {
  const dt = new Date(`${iso}T12:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

function formatWindowLabel(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00Z`);
  const e = new Date(`${endIso}T12:00:00Z`);
  const fmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  return `${fmt.format(s)} – ${fmt.format(e)}`;
}

/** Computes the active Fri–Sun weekend window containing today (or the upcoming Fri–Sun on Mon–Thu). */
function getTargetWeekendWindow(todayIso: string): { start: string; end: string } {
  const dt = new Date(`${todayIso}T12:00:00Z`);
  const dow = dt.getUTCDay(); // 0=Sun, 1=Mon ... 5=Fri, 6=Sat
  let friOffset: number;
  if (dow === 5) friOffset = 0; // Fri
  else if (dow === 6) friOffset = -1; // Sat -> yesterday was Fri
  else if (dow === 0) friOffset = -2; // Sun -> 2 days ago was Fri
  else friOffset = 5 - dow; // Mon–Thu -> upcoming Fri

  const start = addDaysIso(todayIso, friOffset);
  const end = addDaysIso(start, 2);
  return { start, end };
}

const MATCHDAY_SQL = `
  SELECT
    m.*,
    l.slug AS league_slug,
    l.short_name AS league_short_name,
    d.name AS division_name,
    d.age_group AS age_group,
    d.gender AS gender,
    hc.slug AS home_club_slug,
    ac.slug AS away_club_slug,
    hc.logo_url AS home_club_logo,
    ac.logo_url AS away_club_logo,
    hc.primary_color AS home_club_color,
    ac.primary_color AS away_club_color,
    hc.region AS home_region,
    ac.region AS away_region,
    COALESCE(hc.is_wa, 0) AS home_is_wa,
    COALESCE(ac.is_wa, 0) AS away_is_wa,
    ht.slug AS home_team_slug,
    at.slug AS away_team_slug,
    ht.rank AS home_rank,
    at.rank AS away_rank,
    ht.ppm AS home_ppm,
    at.ppm AS away_ppm,
    ht.gp AS home_gp,
    at.gp AS away_gp,
    CASE WHEN ht.id IS NOT NULL THEN ht.wins || '-' || ht.draws || '-' || ht.losses ELSE NULL END AS home_record,
    CASE WHEN at.id IS NOT NULL THEN at.wins || '-' || at.draws || '-' || at.losses ELSE NULL END AS away_record
  FROM matches m
  JOIN leagues l ON l.id = m.league_id
  JOIN divisions d ON d.id = m.division_id
  LEFT JOIN clubs hc ON hc.id = m.home_club_id
  LEFT JOIN clubs ac ON ac.id = m.away_club_id
  LEFT JOIN teams ht ON ht.id = m.home_team_id
  LEFT JOIN teams at ON at.id = m.away_team_id
`;

function enrichWithVenue(rows: unknown[]): MatchdayFixture[] {
  return rows.map((raw) => {
    const row = { ...(raw as Record<string, unknown>) } as unknown as MatchdayFixture;
    const vg = lookupVenueGuide(row.venue_name);
    row.venue_guide_slug = vg ? vg.slug : null;
    row.venue_guide_name = vg ? vg.shortName : null;
    return row;
  });
}

function trailingWinCount(form: string): number {
  let count = 0;
  for (let i = form.length - 1; i >= 0; i--) {
    if (form[i] === "W") count++;
    else break;
  }
  return count;
}

export function getMatchdayHubData(): MatchdayHubData {
  const db = getDb();
  const today = pacificTodayIso();
  let { start: weekendStart, end: weekendEnd } = getTargetWeekendWindow(today);
  let isCurrentWeekend = true;

  // Query scheduled matches for this Fri-Sun weekend (WA-involved prioritized)
  let weekendFixtures = enrichWithVenue(
    db
      .prepare(
        `${MATCHDAY_SQL}
         WHERE m.status = 'scheduled'
           AND m.local_date BETWEEN ? AND ?
           AND (COALESCE(hc.is_wa, 0) = 1 OR COALESCE(ac.is_wa, 0) = 1)
         ORDER BY m.local_date ASC, m.local_time ASC, l.priority ASC`
      )
      .all(weekendStart, weekendEnd)
  );

  // If this weekend is an off-weekend (0 WA matches), automatically snap to the next active match weekend
  if (weekendFixtures.length === 0) {
    const nextRow = db
      .prepare(
        `SELECT MIN(m.local_date) AS next_d
         FROM matches m
         LEFT JOIN clubs hc ON hc.id = m.home_club_id
         LEFT JOIN clubs ac ON ac.id = m.away_club_id
         WHERE m.status = 'scheduled'
           AND m.local_date >= ?
           AND (COALESCE(hc.is_wa, 0) = 1 OR COALESCE(ac.is_wa, 0) = 1)`
      )
      .get(today) as unknown as { next_d: string | null } | undefined;

    if (nextRow?.next_d) {
      const nextWin = getTargetWeekendWindow(nextRow.next_d);
      weekendStart = nextWin.start;
      weekendEnd = nextWin.end;
      isCurrentWeekend = false;
      weekendFixtures = enrichWithVenue(
        db
          .prepare(
            `${MATCHDAY_SQL}
             WHERE m.status = 'scheduled'
               AND m.local_date BETWEEN ? AND ?
               AND (COALESCE(hc.is_wa, 0) = 1 OR COALESCE(ac.is_wa, 0) = 1)
             ORDER BY m.local_date ASC, m.local_time ASC, l.priority ASC`
          )
          .all(weekendStart, weekendEnd)
      );
    }
  }

  const next7End = addDaysIso(today, 7);
  const next7DaysFixtures = enrichWithVenue(
    db
      .prepare(
        `${MATCHDAY_SQL}
         WHERE m.status = 'scheduled'
           AND m.local_date BETWEEN ? AND ?
           AND (COALESCE(hc.is_wa, 0) = 1 OR COALESCE(ac.is_wa, 0) = 1)
         ORDER BY m.local_date ASC, m.local_time ASC, l.priority ASC
         LIMIT 250`
      )
      .all(today, next7End)
  );

  const recentStart = addDaysIso(today, -14);
  const recentResults = enrichWithVenue(
    db
      .prepare(
        `${MATCHDAY_SQL}
         WHERE m.status = 'final'
           AND m.home_score IS NOT NULL
           AND m.away_score IS NOT NULL
           AND m.local_date >= ?
           AND m.local_date <= ?
           AND (COALESCE(hc.is_wa, 0) = 1 OR COALESCE(ac.is_wa, 0) = 1)
         ORDER BY m.local_date DESC, l.priority ASC, m.id DESC
         LIMIT 200`
      )
      .all(recentStart, today)
  );

  // 1. Marquee Top-of-the-Table Clashes from the active weekend (or next 7 days fallback)
  const clashPool = weekendFixtures.length > 0 ? weekendFixtures : next7DaysFixtures;
  const marqueeClashes: MarqueeClash[] = clashPool
    .filter(
      (m) =>
        m.home_rank != null &&
        m.away_rank != null &&
        m.home_ppm != null &&
        m.away_ppm != null &&
        (m.home_gp ?? 0) >= 3 &&
        (m.away_gp ?? 0) >= 3
    )
    .map((m) => {
      const hr = m.home_rank!;
      const ar = m.away_rank!;
      const combinedPpm = Number((m.home_ppm! + m.away_ppm!).toFixed(2));
      const topRank = Math.min(hr, ar);
      const secondRank = Math.max(hr, ar);

      let badge = "High-PPM Clash";
      let score = combinedPpm * 10;
      if (topRank === 1 && secondRank === 2) {
        badge = "#1 vs #2 Title Clash";
        score += 40;
      } else if (topRank <= 2 && secondRank <= 3) {
        badge = `#${hr} vs #${ar} Top-3 Showdown`;
        score += 28;
      } else if (topRank <= 3 && secondRank <= 4) {
        badge = `#${hr} vs #${ar} Top-4 Battle`;
        score += 18;
      } else if (m.home_ppm! >= 2.0 && m.away_ppm! >= 2.0) {
        badge = "2.0+ PPM Heavyweights";
        score += 15;
      } else {
        score -= 100; // Filter out non-marquee matchups
      }

      return { match: m, badge, combinedPpm, _score: score };
    })
    .filter((x) => x._score > 0)
    .sort((a, b) => b._score - a._score)
    .slice(0, 6)
    .map(({ match, badge, combinedPpm }) => ({ match, badge, combinedPpm }));

  // 2. Biggest Recent Upsets (lower-ranked team beat higher-ranked opponent by >= 3 spots)
  const recentUpsets: RecentUpset[] = recentResults
    .filter(
      (m) =>
        m.home_rank != null &&
        m.away_rank != null &&
        m.home_score !== null &&
        m.away_score !== null &&
        m.home_score !== m.away_score &&
        (m.home_gp ?? 0) >= 3 &&
        (m.away_gp ?? 0) >= 3
    )
    .map((m) => {
      const homeWon = m.home_score! > m.away_score!;
      const winnerRank = homeWon ? m.home_rank! : m.away_rank!;
      const loserRank = homeWon ? m.away_rank! : m.home_rank!;
      const rankGap = winnerRank - loserRank; // positive means underdog won!
      return {
        match: m,
        winnerName: homeWon ? m.home_team_name : m.away_team_name,
        winnerRank,
        loserName: homeWon ? m.away_team_name : m.home_team_name,
        loserRank,
        rankGap,
        scoreLabel: `${m.home_score}–${m.away_score}`,
      };
    })
    .filter((u) => u.rankGap >= 3 && u.loserRank <= 5)
    .sort((a, b) => b.rankGap - a.rankGap || a.loserRank - b.loserRank)
    .slice(0, 6);

  // 3. Hottest WA Form Streaks (4+ consecutive wins in recent matches)
  const rawHot = db
    .prepare(
      `SELECT
        t.*,
        c.name AS club_name, c.slug AS club_slug, c.short_name AS club_short_name,
        c.logo_url AS club_logo_url, c.primary_color AS club_primary_color,
        c.city AS club_city, c.region AS club_region, c.is_wa AS club_is_wa,
        l.slug AS league_slug, l.name AS league_name, l.short_name AS league_short_name,
        d.name AS division_name, d.conference AS division_conference
       FROM teams t
       JOIN clubs c ON c.id = t.club_id
       JOIN leagues l ON l.id = t.league_id
       JOIN divisions d ON d.id = t.division_id
       WHERE c.is_wa = 1 AND t.gp >= 4 AND t.form LIKE '%WWWW'
       ORDER BY t.ppm DESC, t.gd DESC, t.wins DESC
       LIMIT 16`
    )
    .all() as unknown as TeamWithClub[];

  const hotTeams: HotTeamStreak[] = rawHot
    .map((raw) => {
      const team = { ...raw };
      const winStreak = trailingWinCount(team.form || "");
      return {
        team,
        winStreak,
        unbeaten: team.losses === 0,
      };
    })
    .filter((h) => h.winStreak >= 4)
    .sort((a, b) => b.winStreak - a.winStreak || b.team.ppm - a.team.ppm || b.team.gd - a.team.gd)
    .slice(0, 8);

  return {
    windowLabel: formatWindowLabel(weekendStart, weekendEnd),
    isCurrentWeekend,
    weekendStart,
    weekendEnd,
    weekendFixtures,
    next7DaysFixtures,
    recentResults,
    marqueeClashes,
    recentUpsets,
    hotTeams,
  };
}
