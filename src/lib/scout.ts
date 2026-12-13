import { getDb } from "./db";

export interface TeamSplitStats {
  gp: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  points: number;
  ppm: number;
}

export interface RemainingScheduleStrength {
  remainingMatches: number;
  ratedOpponents: number;
  avgOpponentPpm: number | null;
  rating: "Tough" | "Balanced" | "Favorable" | null;
  toughestOpponent: {
    id: number;
    name: string;
    slug: string | null;
    ppm: number;
    rank: number | null;
    date: string | null;
  } | null;
}

export interface TeamScoutSummary {
  splits: {
    home: TeamSplitStats;
    away: TeamSplitStats;
  };
  remainingSos: RemainingScheduleStrength;
}

export interface CommonOpponentResult {
  outcome: "W" | "D" | "L";
  score: string;
  date: string | null;
  isHome: boolean;
}

export interface CommonOpponentRow {
  oppId: number;
  oppName: string;
  oppSlug: string | null;
  oppRank: number | null;
  oppPpm: number | null;
  homeResults: CommonOpponentResult[];
  awayResults: CommonOpponentResult[];
}

export interface DirectMeetingRow {
  matchId: number;
  date: string | null;
  homeTeamId: number | null;
  homeTeamName: string;
  awayTeamName: string;
  homeScore: number;
  awayScore: number;
}

export interface OpponentScoutReport {
  common: CommonOpponentRow[];
  directMeetings: DirectMeetingRow[];
  homeScout: TeamScoutSummary;
  awayScout: TeamScoutSummary;
}

interface RawSplitRow {
  is_home: number;
  gp: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
}

interface RawRemainingRow {
  opp_id: number | null;
  opp_name: string;
  opp_slug: string | null;
  opp_ppm: number | null;
  opp_gp: number | null;
  opp_rank: number | null;
  local_date: string | null;
}

interface RawTeamResult {
  opp_id: number;
  opp_name: string;
  opp_slug: string | null;
  opp_rank: number | null;
  opp_ppm: number | null;
  my_score: number;
  opp_score: number;
  is_home: number;
  local_date: string | null;
}

function emptySplit(): TeamSplitStats {
  return { gp: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, points: 0, ppm: 0 };
}

function toSplitStats(row: RawSplitRow | undefined): TeamSplitStats {
  if (!row || !row.gp) return emptySplit();
  const gp = Number(row.gp) || 0;
  const wins = Number(row.wins) || 0;
  const draws = Number(row.draws) || 0;
  const losses = Number(row.losses) || 0;
  const gf = Number(row.gf) || 0;
  const ga = Number(row.ga) || 0;
  const points = wins * 3 + draws;
  const ppm = gp > 0 ? Number((points / gp).toFixed(2)) : 0;
  return { gp, wins, draws, losses, gf, ga, points, ppm };
}

function classifySos(avgPpm: number | null): "Tough" | "Balanced" | "Favorable" | null {
  if (avgPpm === null) return null;
  if (avgPpm >= 1.75) return "Tough";
  if (avgPpm >= 1.25) return "Balanced";
  return "Favorable";
}

function todayPacificIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Pure SQL computation of a team's Home vs. Away splits and Strength of Remaining Schedule
 * (average PPM of remaining scheduled opponents) directly from `matches` + `teams`.
 */
export function getTeamScoutSummary(teamId: number): TeamScoutSummary {
  const db = getDb();

  const splitRows = db
    .prepare(
      `SELECT
        CASE WHEN m.home_team_id = ? THEN 1 ELSE 0 END AS is_home,
        COUNT(*) AS gp,
        SUM(CASE
          WHEN (m.home_team_id = ? AND m.home_score > m.away_score)
            OR (m.away_team_id = ? AND m.away_score > m.home_score)
          THEN 1 ELSE 0 END) AS wins,
        SUM(CASE WHEN m.home_score = m.away_score THEN 1 ELSE 0 END) AS draws,
        SUM(CASE
          WHEN (m.home_team_id = ? AND m.home_score < m.away_score)
            OR (m.away_team_id = ? AND m.away_score < m.home_score)
          THEN 1 ELSE 0 END) AS losses,
        SUM(CASE WHEN m.home_team_id = ? THEN m.home_score ELSE m.away_score END) AS gf,
        SUM(CASE WHEN m.home_team_id = ? THEN m.away_score ELSE m.home_score END) AS ga
       FROM matches m
       WHERE (m.home_team_id = ? OR m.away_team_id = ?)
         AND m.status = 'final'
         AND m.home_score IS NOT NULL
         AND m.away_score IS NOT NULL
       GROUP BY is_home`
    )
    .all(teamId, teamId, teamId, teamId, teamId, teamId, teamId, teamId, teamId) as unknown as RawSplitRow[];

  const homeRow = splitRows.find((r) => Number(r.is_home) === 1);
  const awayRow = splitRows.find((r) => Number(r.is_home) === 0);

  const today = todayPacificIso();
  const remainingRows = db
    .prepare(
      `SELECT
        CASE WHEN m.home_team_id = ? THEN m.away_team_id ELSE m.home_team_id END AS opp_id,
        CASE WHEN m.home_team_id = ? THEN m.away_team_name ELSE m.home_team_name END AS opp_name,
        opp.slug AS opp_slug,
        opp.ppm AS opp_ppm,
        opp.gp AS opp_gp,
        opp.rank AS opp_rank,
        m.local_date
       FROM matches m
       LEFT JOIN teams opp ON opp.id = CASE WHEN m.home_team_id = ? THEN m.away_team_id ELSE m.home_team_id END
       WHERE (m.home_team_id = ? OR m.away_team_id = ?)
         AND m.status = 'scheduled'
         AND (m.local_date IS NULL OR m.local_date >= ?)
       ORDER BY COALESCE(m.local_date, '9999-12-31') ASC`
    )
    .all(teamId, teamId, teamId, teamId, teamId, today) as unknown as RawRemainingRow[];

  const rated = remainingRows.filter(
    (r) => r.opp_id != null && r.opp_gp != null && Number(r.opp_gp) > 0 && typeof r.opp_ppm === "number"
  );

  const avgOpponentPpm =
    rated.length > 0
      ? Number((rated.reduce((sum, r) => sum + Number(r.opp_ppm), 0) / rated.length).toFixed(2))
      : null;

  let toughestOpponent: RemainingScheduleStrength["toughestOpponent"] = null;
  for (const r of rated) {
    const ppm = Number(r.opp_ppm);
    if (!toughestOpponent || ppm > toughestOpponent.ppm) {
      toughestOpponent = {
        id: Number(r.opp_id),
        name: r.opp_name,
        slug: r.opp_slug ?? null,
        ppm: Number(ppm.toFixed(2)),
        rank: r.opp_rank != null ? Number(r.opp_rank) : null,
        date: r.local_date ?? null,
      };
    }
  }

  return {
    splits: {
      home: toSplitStats(homeRow),
      away: toSplitStats(awayRow),
    },
    remainingSos: {
      remainingMatches: remainingRows.length,
      ratedOpponents: rated.length,
      avgOpponentPpm,
      rating: classifySos(avgOpponentPpm),
      toughestOpponent,
    },
  };
}

/**
 * Full Opponent Scout report comparing two teams:
 * - Common opponents & scores against each
 * - Prior direct head-to-head meetings this season
 * - Home vs. Away splits for both teams
 * - Strength of Remaining Schedule (average opponent PPM) for both teams
 */
export function getOpponentScoutReport(homeId: number, awayId: number): OpponentScoutReport {
  const db = getDb();

  const fetchTeamResults = (teamId: number): RawTeamResult[] => {
    const rows = db
      .prepare(
        `SELECT
          CASE WHEN m.home_team_id = ? THEN m.away_team_id ELSE m.home_team_id END AS opp_id,
          CASE WHEN m.home_team_id = ? THEN m.away_team_name ELSE m.home_team_name END AS opp_name,
          CASE WHEN m.home_team_id = ? THEN at.slug ELSE ht.slug END AS opp_slug,
          CASE WHEN m.home_team_id = ? THEN at.rank ELSE ht.rank END AS opp_rank,
          CASE WHEN m.home_team_id = ? THEN at.ppm ELSE ht.ppm END AS opp_ppm,
          CASE WHEN m.home_team_id = ? THEN m.home_score ELSE m.away_score END AS my_score,
          CASE WHEN m.home_team_id = ? THEN m.away_score ELSE m.home_score END AS opp_score,
          CASE WHEN m.home_team_id = ? THEN 1 ELSE 0 END AS is_home,
          m.local_date
         FROM matches m
         LEFT JOIN teams ht ON ht.id = m.home_team_id
         LEFT JOIN teams at ON at.id = m.away_team_id
         WHERE (m.home_team_id = ? OR m.away_team_id = ?)
           AND m.status = 'final'
           AND m.home_score IS NOT NULL
           AND m.away_score IS NOT NULL
         ORDER BY COALESCE(m.local_date, '0000-00-00') DESC`
      )
      .all(
        teamId,
        teamId,
        teamId,
        teamId,
        teamId,
        teamId,
        teamId,
        teamId,
        teamId,
        teamId
      ) as unknown as RawTeamResult[];
    return rows.filter((r) => r.opp_id && r.opp_id !== homeId && r.opp_id !== awayId);
  };

  const homeRes = fetchTeamResults(homeId);
  const awayRes = fetchTeamResults(awayId);

  const awayByOpp = new Map<number, RawTeamResult[]>();
  for (const r of awayRes) {
    const arr = awayByOpp.get(r.opp_id) || [];
    arr.push(r);
    awayByOpp.set(r.opp_id, arr);
  }

  const formatResult = (r: RawTeamResult): CommonOpponentResult => {
    const outcome: "W" | "D" | "L" = r.my_score > r.opp_score ? "W" : r.my_score < r.opp_score ? "L" : "D";
    return {
      outcome,
      score: `${r.my_score}–${r.opp_score}`,
      date: r.local_date ?? null,
      isHome: Number(r.is_home) === 1,
    };
  };

  const seenOpp = new Set<number>();
  const common: CommonOpponentRow[] = [];

  for (const r of homeRes) {
    if (seenOpp.has(r.opp_id)) continue;
    const awayMatches = awayByOpp.get(r.opp_id);
    if (!awayMatches || awayMatches.length === 0) continue;
    seenOpp.add(r.opp_id);
    const homeMatches = homeRes.filter((x) => x.opp_id === r.opp_id);
    common.push({
      oppId: Number(r.opp_id),
      oppName: r.opp_name,
      oppSlug: r.opp_slug ?? null,
      oppRank: r.opp_rank != null ? Number(r.opp_rank) : null,
      oppPpm: r.opp_ppm != null ? Number(Number(r.opp_ppm).toFixed(2)) : null,
      homeResults: homeMatches.slice(0, 2).map(formatResult),
      awayResults: awayMatches.slice(0, 2).map(formatResult),
    });
    if (common.length >= 8) break;
  }

  // Sort common opponents by opponent strength (rank asc, then PPM desc)
  common.sort((a, b) => {
    const ar = a.oppRank ?? 999;
    const br = b.oppRank ?? 999;
    if (ar !== br) return ar - br;
    return (b.oppPpm ?? 0) - (a.oppPpm ?? 0);
  });

  // Prior direct head-to-head finalized meetings this season
  const directRows = db
    .prepare(
      `SELECT id, local_date, home_team_id, home_team_name, away_team_name, home_score, away_score
       FROM matches
       WHERE ((home_team_id = ? AND away_team_id = ?) OR (home_team_id = ? AND away_team_id = ?))
         AND status = 'final'
         AND home_score IS NOT NULL
         AND away_score IS NOT NULL
       ORDER BY COALESCE(local_date, '0000-00-00') DESC
       LIMIT 4`
    )
    .all(homeId, awayId, awayId, homeId) as unknown as Array<{
    id: number;
    local_date: string | null;
    home_team_id: number | null;
    home_team_name: string;
    away_team_name: string;
    home_score: number;
    away_score: number;
  }>;

  const directMeetings: DirectMeetingRow[] = directRows.map((d) => ({
    matchId: Number(d.id),
    date: d.local_date ?? null,
    homeTeamId: d.home_team_id != null ? Number(d.home_team_id) : null,
    homeTeamName: d.home_team_name,
    awayTeamName: d.away_team_name,
    homeScore: Number(d.home_score),
    awayScore: Number(d.away_score),
  }));

  return {
    common,
    directMeetings,
    homeScout: getTeamScoutSummary(homeId),
    awayScout: getTeamScoutSummary(awayId),
  };
}
