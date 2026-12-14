import { getDb } from "./db";
import type { EnrichedMatch } from "./queries";
import { getAllTournaments, type TournamentRow } from "./tournaments";
import { getVenueGuideBySlug, lookupVenueGuide, PNW_VENUES, type PnwVenueGuide } from "./venues";

function plainAll<T>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as Record<string, unknown>) }) as T);
}

const ENRICHED_MATCH_SELECT = `
  SELECT
    m.*,
    l.slug AS league_slug,
    l.short_name AS league_short_name,
    d.name AS division_name,
    hc.slug AS home_club_slug,
    ac.slug AS away_club_slug,
    hc.logo_url AS home_club_logo,
    ac.logo_url AS away_club_logo,
    hc.primary_color AS home_club_color,
    ac.primary_color AS away_club_color,
    ht.slug AS home_team_slug,
    at.slug AS away_team_slug,
    ht.rank AS home_rank,
    at.rank AS away_rank,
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

export interface VenueDirectoryItem {
  venue: Omit<PnwVenueGuide, "patterns">;
  totalMatches: number;
  upcomingMatches: number;
  upcomingTournaments: number;
}

export function getVenuesDirectoryWithCounts(): VenueDirectoryItem[] {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);

  const rawCounts = db
    .prepare(
      `SELECT venue_name,
        COUNT(*) AS total_c,
        SUM(CASE WHEN status = 'scheduled' AND local_date >= ? THEN 1 ELSE 0 END) AS up_c
       FROM matches
       WHERE venue_name IS NOT NULL AND venue_name != '' AND venue_name != 'TBD' AND venue_name != 'Virtual TBD'
       GROUP BY venue_name`
    )
    .all(today) as unknown as Array<{ venue_name: string; total_c: number; up_c: number }>;

  const totalsBySlug = new Map<string, { total: number; upcoming: number }>();
  for (const row of rawCounts) {
    const guide = lookupVenueGuide(row.venue_name);
    if (!guide) continue;
    const prev = totalsBySlug.get(guide.slug) || { total: 0, upcoming: 0 };
    prev.total += Number(row.total_c || 0);
    prev.upcoming += Number(row.up_c || 0);
    totalsBySlug.set(guide.slug, prev);
  }

  const allTournaments = getAllTournaments().filter((t) => t.end_date >= today);
  const tourneyBySlug = new Map<string, number>();
  for (const t of allTournaments) {
    const guide = lookupVenueGuide(t.venue_name);
    if (!guide) continue;
    tourneyBySlug.set(guide.slug, (tourneyBySlug.get(guide.slug) || 0) + 1);
  }

  return PNW_VENUES.map((v) => {
    const counts = totalsBySlug.get(v.slug) || { total: 0, upcoming: 0 };
    // Strip RegExp patterns before serializing to Client Component
    const { patterns: _patterns, ...serializable } = v;
    return {
      venue: serializable,
      totalMatches: counts.total,
      upcomingMatches: counts.upcoming,
      upcomingTournaments: tourneyBySlug.get(v.slug) || 0,
    };
  }).sort((a, b) => b.totalMatches - a.totalMatches || a.venue.name.localeCompare(b.venue.name));
}

export interface VenueHubDetail {
  venue: Omit<PnwVenueGuide, "patterns">;
  upcomingMatches: EnrichedMatch[];
  recentResults: EnrichedMatch[];
  upcomingTournaments: TournamentRow[];
  totalTrackedMatches: number;
}

export function getVenueHubData(slug: string): VenueHubDetail | null {
  const guide = getVenueGuideBySlug(slug);
  if (!guide) return null;

  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);

  // Pull distinct venue_name strings that match this venue's regex patterns
  const distinctVenues = db
    .prepare(
      `SELECT DISTINCT venue_name FROM matches
       WHERE venue_name IS NOT NULL AND venue_name != ''`
    )
    .all() as unknown as Array<{ venue_name: string }>;

  const matchingNames = distinctVenues
    .map((r) => r.venue_name)
    .filter((name) => guide.patterns.some((p) => p.test(name)));

  let upcomingMatches: EnrichedMatch[] = [];
  let recentResults: EnrichedMatch[] = [];
  let totalTrackedMatches = 0;

  if (matchingNames.length > 0) {
    const placeholders = matchingNames.map(() => "?").join(",");

    const countRow = db
      .prepare(`SELECT COUNT(*) AS c FROM matches WHERE venue_name IN (${placeholders})`)
      .get(...matchingNames) as unknown as { c: number };
    totalTrackedMatches = Number(countRow?.c || 0);

    upcomingMatches = plainAll<EnrichedMatch>(
      db
        .prepare(
          `${ENRICHED_MATCH_SELECT}
           WHERE m.venue_name IN (${placeholders})
             AND m.status = 'scheduled'
             AND COALESCE(m.local_date, '9999-12-31') >= ?
           ORDER BY m.local_date ASC, m.local_time ASC
           LIMIT 30`
        )
        .all(...matchingNames, today)
    );

    recentResults = plainAll<EnrichedMatch>(
      db
        .prepare(
          `${ENRICHED_MATCH_SELECT}
           WHERE m.venue_name IN (${placeholders})
             AND m.status = 'final'
             AND (m.local_date IS NULL OR m.local_date <= ?)
           ORDER BY COALESCE(m.local_date, '0000-00-00') DESC, m.id DESC
           LIMIT 24`
        )
        .all(...matchingNames, today)
    );
  }

  const upcomingTournaments = getAllTournaments().filter(
    (t) => t.end_date >= today && guide.patterns.some((p) => p.test(t.venue_name))
  );

  const { patterns: _patterns, ...serializable } = guide;
  return {
    venue: serializable,
    upcomingMatches,
    recentResults,
    upcomingTournaments,
    totalTrackedMatches,
  };
}
