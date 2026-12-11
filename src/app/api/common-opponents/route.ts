import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

interface RawTeamResult {
  opp_id: number;
  opp_name: string;
  opp_slug: string | null;
  my_score: number;
  opp_score: number;
  local_date: string | null;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const homeId = Number.parseInt(searchParams.get("homeId") || "", 10);
  const awayId = Number.parseInt(searchParams.get("awayId") || "", 10);

  if (!Number.isInteger(homeId) || homeId <= 0 || !Number.isInteger(awayId) || awayId <= 0 || homeId === awayId) {
    return NextResponse.json({ common: [] });
  }

  const db = getDb();

  const fetchTeamResults = (teamId: number): RawTeamResult[] => {
    const rows = db
      .prepare(
        `SELECT
          CASE WHEN m.home_team_id = ? THEN m.away_team_id ELSE m.home_team_id END AS opp_id,
          CASE WHEN m.home_team_id = ? THEN m.away_team_name ELSE m.home_team_name END AS opp_name,
          CASE WHEN m.home_team_id = ? THEN at.slug ELSE ht.slug END AS opp_slug,
          CASE WHEN m.home_team_id = ? THEN m.home_score ELSE m.away_score END AS my_score,
          CASE WHEN m.home_team_id = ? THEN m.away_score ELSE m.home_score END AS opp_score,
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
      .all(teamId, teamId, teamId, teamId, teamId, teamId, teamId) as unknown as RawTeamResult[];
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

  const formatScore = (r: RawTeamResult) => {
    const outcome = r.my_score > r.opp_score ? "W" : r.my_score < r.opp_score ? "L" : "D";
    return { outcome, score: `${r.my_score}-${r.opp_score}`, date: r.local_date };
  };

  const seenOpp = new Set<number>();
  const common: Array<{
    oppId: number;
    oppName: string;
    oppSlug: string | null;
    homeResults: Array<{ outcome: string; score: string; date: string | null }>;
    awayResults: Array<{ outcome: string; score: string; date: string | null }>;
  }> = [];

  for (const r of homeRes) {
    if (seenOpp.has(r.opp_id)) continue;
    const awayMatches = awayByOpp.get(r.opp_id);
    if (!awayMatches || awayMatches.length === 0) continue;
    seenOpp.add(r.opp_id);
    const homeMatches = homeRes.filter((x) => x.opp_id === r.opp_id);
    common.push({
      oppId: r.opp_id,
      oppName: r.opp_name,
      oppSlug: r.opp_slug,
      homeResults: homeMatches.slice(0, 2).map(formatScore),
      awayResults: awayMatches.slice(0, 2).map(formatScore),
    });
    if (common.length >= 6) break;
  }

  return NextResponse.json({ common });
}
