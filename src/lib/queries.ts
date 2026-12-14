import { getDb, type ClubRow, type DivisionRow, type LeagueRow, type MatchRow, type SyncRunRow } from "./db";
import { computeWhatsAtStake, pacificTodayIso, type TeamWithClub, type WhatsAtStakeScenario } from "./standings";
import { getTeamScoutSummary, type TeamScoutSummary } from "./scout";

/** Convert Node 22 node:sqlite null-prototype rows into plain objects safe for Next.js RSC serialization. */
function plain<T>(row: unknown): T {
  if (!row || typeof row !== "object") return row as T;
  return { ...(row as Record<string, unknown>) } as T;
}

function plainAll<T>(rows: unknown[]): T[] {
  return rows.map((r) => plain<T>(r));
}

export interface ClubDirectoryItem extends ClubRow {
  team_count: number;
  leagues: string[]; // short_names e.g. ['ECNL', 'RCL']
  league_slugs: string[];
  age_groups: string[];
  total_wins: number;
  total_draws: number;
  total_losses: number;
  avg_ppm: number;
  sample_teams: Array<{ slug: string; age_group: string; gender: string; league_short_name: string }>;
}

export interface EnrichedMatch extends MatchRow {
  league_slug: string;
  league_short_name: string;
  division_name: string;
  home_club_slug: string | null;
  away_club_slug: string | null;
  home_club_logo: string | null;
  away_club_logo: string | null;
  home_club_color: string | null;
  away_club_color: string | null;
  home_team_slug: string | null;
  away_team_slug: string | null;
  home_rank: number | null;
  away_rank: number | null;
  home_record: string | null;
  away_record: string | null;
}

const TEAM_WITH_CLUB_SQL = `
  SELECT
    t.*,
    c.name AS club_name,
    c.slug AS club_slug,
    c.short_name AS club_short_name,
    c.logo_url AS club_logo_url,
    c.primary_color AS club_primary_color,
    c.city AS club_city,
    c.region AS club_region,
    c.is_wa AS club_is_wa,
    l.slug AS league_slug,
    l.name AS league_name,
    l.short_name AS league_short_name,
    d.name AS division_name,
    d.conference AS division_conference
  FROM teams t
  JOIN clubs c ON c.id = t.club_id
  JOIN leagues l ON l.id = t.league_id
  JOIN divisions d ON d.id = t.division_id
`;

const ENRICHED_MATCH_SQL = `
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

export function getAllLeagues(): Array<LeagueRow & { division_count: number; team_count: number; match_count: number }> {
  const db = getDb();
  return plainAll(
    db
      .prepare(
        `SELECT l.*,
          (SELECT COUNT(*) FROM divisions d WHERE d.league_id = l.id) AS division_count,
          (SELECT COUNT(*) FROM teams t WHERE t.league_id = l.id) AS team_count,
          (SELECT COUNT(*) FROM matches m WHERE m.league_id = l.id) AS match_count
         FROM leagues l
         ORDER BY l.priority ASC`
      )
      .all()
  );
}

export function getClubDirectory(): ClubDirectoryItem[] {
  const db = getDb();
  const clubs = db
    .prepare(
      `SELECT c.*,
        COUNT(t.id) AS team_count,
        COALESCE(SUM(t.wins), 0) AS total_wins,
        COALESCE(SUM(t.draws), 0) AS total_draws,
        COALESCE(SUM(t.losses), 0) AS total_losses,
        COALESCE(AVG(CASE WHEN t.gp > 0 THEN t.ppm END), 0) AS avg_ppm
       FROM clubs c
       JOIN teams t ON t.club_id = c.id
       GROUP BY c.id
       ORDER BY c.is_wa DESC, COUNT(DISTINCT t.league_id) DESC, team_count DESC, c.name ASC`
    )
    .all() as unknown as Array<
    ClubRow & {
      team_count: number;
      total_wins: number;
      total_draws: number;
      total_losses: number;
      avg_ppm: number;
    }
  >;

  const teamsMeta = db
    .prepare(
      `SELECT t.club_id, t.slug, t.age_group, t.gender, l.short_name AS league_short_name, l.slug AS league_slug, l.priority
       FROM teams t
       JOIN leagues l ON l.id = t.league_id
       ORDER BY l.priority ASC, t.age_group DESC, t.gender ASC`
    )
    .all() as unknown as Array<{
    club_id: number;
    slug: string;
    age_group: string;
    gender: string;
    league_short_name: string;
    league_slug: string;
    priority: number;
  }>;

  const byClub = new Map<number, typeof teamsMeta>();
  for (const row of teamsMeta) {
    const arr = byClub.get(row.club_id) || [];
    arr.push(row);
    byClub.set(row.club_id, arr);
  }

  return clubs.map((c) => {
    const rows = byClub.get(c.id) || [];
    const leagueSet = new Set<string>();
    const slugSet = new Set<string>();
    const ageSet = new Set<string>();
    for (const r of rows) {
      leagueSet.add(r.league_short_name);
      slugSet.add(r.league_slug);
      ageSet.add(r.age_group);
    }
    return {
      ...c,
      avg_ppm: Number((c.avg_ppm || 0).toFixed(2)),
      leagues: [...leagueSet],
      league_slugs: [...slugSet],
      age_groups: [...ageSet].sort(),
      sample_teams: rows.slice(0, 6).map((r) => ({
        slug: r.slug,
        age_group: r.age_group,
        gender: r.gender,
        league_short_name: r.league_short_name,
      })),
    };
  });
}

export function getFeaturedUpcomingMatches(limit = 8): EnrichedMatch[] {
  const db = getDb();
  const today = pacificTodayIso();
  const upcoming = plainAll<EnrichedMatch>(
    db
      .prepare(
        `${ENRICHED_MATCH_SQL}
         WHERE m.status = 'scheduled' AND m.local_date >= ? AND (hc.is_wa = 1 OR ac.is_wa = 1)
         ORDER BY m.local_date ASC, m.local_time ASC
         LIMIT ?`
      )
      .all(today, limit)
  );

  if (upcoming.length > 0) return upcoming;

  return plainAll<EnrichedMatch>(
    db
      .prepare(
        `${ENRICHED_MATCH_SQL}
         WHERE m.status = 'final' AND (m.local_date IS NULL OR m.local_date <= ?) AND (hc.is_wa = 1 OR ac.is_wa = 1)
         ORDER BY m.local_date DESC, m.id DESC
         LIMIT ?`
      )
      .all(today, limit)
  );
}

export function getRecentWaResults(limit = 8): EnrichedMatch[] {
  const db = getDb();
  const today = pacificTodayIso();
  return plainAll<EnrichedMatch>(
    db
      .prepare(
        `${ENRICHED_MATCH_SQL}
         WHERE m.status = 'final' AND (m.local_date IS NULL OR m.local_date <= ?) AND (hc.is_wa = 1 OR ac.is_wa = 1)
         ORDER BY m.local_date DESC, m.id DESC
         LIMIT ?`
      )
      .all(today, limit)
  );
}

export function getClubDetail(slug: string) {
  const db = getDb();
  const rawClub = db.prepare("SELECT * FROM clubs WHERE slug = ?").get(slug);
  if (!rawClub) return null;
  const club = plain<ClubRow>(rawClub);

  const teams = plainAll<TeamWithClub>(
    db
      .prepare(
        `${TEAM_WITH_CLUB_SQL}
         WHERE t.club_id = ?
         ORDER BY l.priority ASC, t.gender ASC, t.age_group DESC, t.ppm DESC`
      )
      .all(club.id)
  );

  const today = pacificTodayIso();

  const upcomingMatches = plainAll<EnrichedMatch>(
    db
      .prepare(
        `${ENRICHED_MATCH_SQL}
         WHERE (m.home_club_id = ? OR m.away_club_id = ?) AND m.status = 'scheduled' AND (m.local_date IS NULL OR m.local_date >= ?)
         ORDER BY COALESCE(m.local_date, '9999-12-31') ASC, m.local_time ASC
         LIMIT 30`
      )
      .all(club.id, club.id, today)
  );

  const recentResults = plainAll<EnrichedMatch>(
    db
      .prepare(
        `${ENRICHED_MATCH_SQL}
         WHERE (m.home_club_id = ? OR m.away_club_id = ?) AND m.status = 'final' AND (m.local_date IS NULL OR m.local_date <= ?)
         ORDER BY COALESCE(m.local_date, '0000-00-00') DESC, m.id DESC
         LIMIT 24`
      )
      .all(club.id, club.id, today)
  );

  const totals = teams.reduce(
    (acc, t) => {
      acc.gp += t.gp;
      acc.wins += t.wins;
      acc.draws += t.draws;
      acc.losses += t.losses;
      acc.gf += t.gf;
      acc.ga += t.ga;
      acc.points += t.points;
      return acc;
    },
    { gp: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, points: 0 }
  );

  return {
    club,
    teams,
    upcomingMatches,
    recentResults,
    totals: {
      ...totals,
      gd: totals.gf - totals.ga,
      ppm: totals.gp > 0 ? Number((totals.points / totals.gp).toFixed(2)) : 0,
      winPct: totals.gp > 0 ? Math.round((totals.wins / totals.gp) * 100) : 0,
    },
  };
}

export function getTeamDetail(slug: string) {
  const db = getDb();
  const rawTeam = db.prepare(`${TEAM_WITH_CLUB_SQL} WHERE t.slug = ?`).get(slug);
  if (!rawTeam) return null;
  const team = plain<TeamWithClub>(rawTeam);

  const division = plain<DivisionRow>(db.prepare("SELECT * FROM divisions WHERE id = ?").get(team.division_id));
  const standings = plainAll<TeamWithClub>(
    db
      .prepare(
        `${TEAM_WITH_CLUB_SQL}
         WHERE t.division_id = ?
         ORDER BY COALESCE(t.rank, 999) ASC, t.ppm DESC, t.points DESC, t.gd DESC`
      )
      .all(team.division_id)
  );

  const clubSiblings = plainAll<TeamWithClub>(
    db
      .prepare(
        `${TEAM_WITH_CLUB_SQL}
         WHERE t.club_id = ?
         ORDER BY l.priority ASC, t.gender ASC, t.age_group DESC`
      )
      .all(team.club_id)
  );

  const allMatches = plainAll<EnrichedMatch>(
    db
      .prepare(
        `${ENRICHED_MATCH_SQL}
         WHERE m.home_team_id = ? OR m.away_team_id = ?
         ORDER BY COALESCE(m.local_date, '9999-12-31') ASC, m.local_time ASC`
      )
      .all(team.id, team.id)
  );

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = allMatches.filter((m) => m.status === "scheduled" && (!m.local_date || m.local_date >= today));
  const previous = allMatches.filter((m) => m.status === "final").reverse();
  const nextMatch = upcoming[0] || null;

  let whatsAtStake: WhatsAtStakeScenario[] = [];
  if (nextMatch) {
    const oppId = nextMatch.home_team_id === team.id ? nextMatch.away_team_id : nextMatch.home_team_id;
    whatsAtStake = computeWhatsAtStake(standings, team.id, oppId);
  }

  const teamScout: TeamScoutSummary = getTeamScoutSummary(team.id);

  return {
    team,
    division,
    standings,
    clubSiblings,
    allMatches,
    upcoming,
    previous,
    nextMatch,
    whatsAtStake,
    teamScout,
  };
}

export function getLeaguesExplorerData() {
  const db = getDb();
  const leagues = getAllLeagues();
  const divisions = plainAll<DivisionRow & { league_slug: string; league_short_name: string; team_count: number; match_count: number }>(
    db
      .prepare(
        `SELECT d.*, l.slug AS league_slug, l.short_name AS league_short_name,
          (SELECT COUNT(*) FROM teams t WHERE t.division_id = d.id) AS team_count,
          (SELECT COUNT(*) FROM matches m WHERE m.division_id = d.id) AS match_count
         FROM divisions d
         JOIN leagues l ON l.id = d.league_id
         ORDER BY l.priority ASC, d.gender ASC, d.age_group DESC, d.name ASC`
      )
      .all()
  );

  const topTeams = plainAll<TeamWithClub>(
    db
      .prepare(
        `${TEAM_WITH_CLUB_SQL}
         WHERE t.rank IS NOT NULL AND t.rank <= 3
         ORDER BY t.division_id ASC, t.rank ASC`
      )
      .all()
  );

  const leadersByDiv = new Map<number, TeamWithClub[]>();
  for (const t of topTeams) {
    const arr = leadersByDiv.get(t.division_id) || [];
    arr.push(t);
    leadersByDiv.set(t.division_id, arr);
  }

  return {
    leagues,
    divisions: divisions.map((d) => ({
      ...d,
      leaders: leadersByDiv.get(d.id) || [],
    })),
  };
}

export function getSyncStatusData() {
  const db = getDb();
  const leagues = getAllLeagues();
  const runs = plainAll<SyncRunRow>(db.prepare("SELECT * FROM sync_runs ORDER BY id DESC LIMIT 25").all());
  return { leagues, runs };
}

export function getWatchlistBundle(teamIds: number[]) {
  if (teamIds.length === 0) return { teams: [] as TeamWithClub[], matches: [] as EnrichedMatch[] };
  const db = getDb();
  const placeholders = teamIds.map(() => "?").join(",");
  const teams = plainAll<TeamWithClub>(
    db
      .prepare(`${TEAM_WITH_CLUB_SQL} WHERE t.id IN (${placeholders}) ORDER BY l.priority ASC, t.age_group DESC`)
      .all(...teamIds)
  );

  const matches = plainAll<EnrichedMatch>(
    db
      .prepare(
        `${ENRICHED_MATCH_SQL}
         WHERE m.home_team_id IN (${placeholders}) OR m.away_team_id IN (${placeholders})
         ORDER BY COALESCE(m.local_date, '9999-12-31') ASC, m.local_time ASC`
      )
      .all(...teamIds, ...teamIds)
  );

  return { teams, matches };
}
