import { getDb, type MatchRow, type TeamRow } from "./db";

/** Current calendar date (YYYY-MM-DD) in America/Los_Angeles (Pacific Time). */
export function pacificTodayIso(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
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

export interface TeamWithClub extends TeamRow {
  club_name: string;
  club_slug: string;
  club_short_name: string;
  club_logo_url: string | null;
  club_primary_color: string;
  club_city: string;
  club_region: string;
  club_is_wa: number;
  league_slug: string;
  league_name: string;
  league_short_name: string;
  division_name: string;
  division_conference: string;
}

export interface WhatsAtStakeScenario {
  outcome: "Win" | "Draw" | "Loss";
  projectedPoints: number;
  projectedPpm: number;
  projectedRank: number;
  rankDelta: number; // positive = moved up
  opponentRankDelta: number;
}

export interface HeadToHeadPreview {
  teamA: TeamWithClub;
  teamB: TeamWithClub;
  aGfPg: number;
  aGaPg: number;
  aGdPg: number;
  bGfPg: number;
  bGaPg: number;
  bGdPg: number;
}

/**
 * Recompute GP, W, D, L, GF, GA, GD, Pts, PPM, Last-5 form, and PPM-sorted Rank
 * for all teams in a division from finalized matches.
 * If a division has no finalized matches yet, preserves existing team standings rows (e.g. from upstream standings tables).
 */
export function recomputeDivisionStandings(divisionId: number) {
  const db = getDb();
  const teams = db.prepare("SELECT * FROM teams WHERE division_id = ?").all(divisionId) as unknown as TeamRow[];
  if (teams.length === 0) return;

  const today = pacificTodayIso();
  const matches = db
    .prepare(
      `SELECT * FROM matches
       WHERE division_id = ?
         AND status = 'final'
         AND home_score IS NOT NULL
         AND away_score IS NOT NULL
         AND (local_date IS NULL OR local_date <= ?)
       ORDER BY COALESCE(kickoff_utc, local_date, '') ASC, id ASC`
    )
    .all(divisionId, today) as unknown as MatchRow[];

  if (matches.length > 0) {
    const stats = new Map<
      number,
      { gp: number; wins: number; draws: number; losses: number; gf: number; ga: number; form: string[] }
    >();
    for (const t of teams) {
      stats.set(t.id, { gp: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, form: [] });
    }

    for (const m of matches) {
      const hs = m.home_score!;
      const as = m.away_score!;
      if (m.home_team_id && stats.has(m.home_team_id)) {
        const s = stats.get(m.home_team_id)!;
        s.gp++;
        s.gf += hs;
        s.ga += as;
        if (hs > as) {
          s.wins++;
          s.form.push("W");
        } else if (hs < as) {
          s.losses++;
          s.form.push("L");
        } else {
          s.draws++;
          s.form.push("D");
        }
      }
      if (m.away_team_id && stats.has(m.away_team_id)) {
        const s = stats.get(m.away_team_id)!;
        s.gp++;
        s.gf += as;
        s.ga += hs;
        if (as > hs) {
          s.wins++;
          s.form.push("W");
        } else if (as < hs) {
          s.losses++;
          s.form.push("L");
        } else {
          s.draws++;
          s.form.push("D");
        }
      }
    }

    const updateStmt = db.prepare(`
      UPDATE teams
      SET gp = ?, wins = ?, draws = ?, losses = ?, gf = ?, ga = ?, gd = ?, points = ?, ppm = ?, form = ?
      WHERE id = ?
    `);

    for (const t of teams) {
      const s = stats.get(t.id)!;
      // Only overwrite if team actually played matches OR had 0 GP previously
      if (s.gp > 0 || t.gp === 0) {
        const pts = s.wins * 3 + s.draws;
        const gd = s.gf - s.ga;
        const ppm = s.gp > 0 ? Number((pts / s.gp).toFixed(3)) : 0;
        const form = s.form.slice(-5).join("");
        updateStmt.run(s.gp, s.wins, s.draws, s.losses, s.gf, s.ga, gd, pts, ppm, form, t.id);
      }
    }
  }

  // Always compute PPM-first rank across all teams in the division
  const refreshed = db.prepare("SELECT * FROM teams WHERE division_id = ?").all(divisionId) as unknown as TeamRow[];
  refreshed.sort((a, b) => {
    if (b.ppm !== a.ppm) return b.ppm - a.ppm;
    if (b.points !== a.points) return b.points - a.points;
    const aGdPg = a.gp > 0 ? a.gd / a.gp : 0;
    const bGdPg = b.gp > 0 ? b.gd / b.gp : 0;
    if (bGdPg !== aGdPg) return bGdPg - aGdPg;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return b.gp - a.gp;
  });

  const rankStmt = db.prepare("UPDATE teams SET rank = ? WHERE id = ?");
  refreshed.forEach((t, idx) => {
    rankStmt.run(idx + 1, t.id);
  });
}

/**
 * Compute "What's at Stake" projected standings for Win / Draw / Loss against the next opponent
 * in the same division (just like mlsnexttracker.com).
 */
export function computeWhatsAtStake(
  table: TeamWithClub[],
  teamId: number,
  opponentId: number | null
): WhatsAtStakeScenario[] {
  const me = table.find((t) => t.id === teamId);
  if (!me) return [];
  const currentRank = me.rank || table.findIndex((t) => t.id === teamId) + 1;
  const opp = opponentId ? table.find((t) => t.id === opponentId) : null;
  const oppCurrentRank = opp ? opp.rank || table.findIndex((t) => t.id === opp.id) + 1 : 0;

  const scenarios: Array<{ outcome: "Win" | "Draw" | "Loss"; myPts: number; oppPts: number; myGd: number; oppGd: number }> = [
    { outcome: "Win", myPts: 3, oppPts: 0, myGd: 1, oppGd: -1 },
    { outcome: "Draw", myPts: 1, oppPts: 1, myGd: 0, oppGd: 0 },
    { outcome: "Loss", myPts: 0, oppPts: 3, myGd: -1, oppGd: 1 },
  ];

  return scenarios.map((sc) => {
    const simulated = table.map((t) => {
      if (t.id === teamId) {
        const gp = t.gp + 1;
        const points = t.points + sc.myPts;
        const gd = t.gd + sc.myGd;
        return { id: t.id, gp, points, gd, gf: t.gf + (sc.myPts === 3 ? 1 : 0), ppm: Number((points / gp).toFixed(3)) };
      }
      if (opp && t.id === opp.id) {
        const gp = t.gp + 1;
        const points = t.points + sc.oppPts;
        const gd = t.gd + sc.oppGd;
        return { id: t.id, gp, points, gd, gf: t.gf + (sc.oppPts === 3 ? 1 : 0), ppm: Number((points / gp).toFixed(3)) };
      }
      return { id: t.id, gp: t.gp, points: t.points, gd: t.gd, gf: t.gf, ppm: t.ppm };
    });

    simulated.sort((a, b) => {
      if (b.ppm !== a.ppm) return b.ppm - a.ppm;
      if (b.points !== a.points) return b.points - a.points;
      const aGdPg = a.gp > 0 ? a.gd / a.gp : 0;
      const bGdPg = b.gp > 0 ? b.gd / b.gp : 0;
      if (bGdPg !== aGdPg) return bGdPg - aGdPg;
      if (b.gd !== a.gd) return b.gd - a.gd;
      return b.gf - a.gf;
    });

    const myNewIdx = simulated.findIndex((s) => s.id === teamId);
    const mySim = simulated[myNewIdx];
    const projectedRank = myNewIdx + 1;
    const oppNewIdx = opp ? simulated.findIndex((s) => s.id === opp.id) : -1;
    const opponentRankDelta = opp && oppNewIdx >= 0 ? oppCurrentRank - (oppNewIdx + 1) : 0;

    return {
      outcome: sc.outcome,
      projectedPoints: mySim.points,
      projectedPpm: mySim.ppm,
      projectedRank,
      rankDelta: currentRank - projectedRank,
      opponentRankDelta,
    };
  });
}
