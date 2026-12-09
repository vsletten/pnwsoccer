import { getDb } from "../db";
import { syncMlsNext } from "./mls-next";
import { syncEcnl } from "./ecnl";
import { syncRcl } from "./rcl";
import { syncWpl } from "./wpl";

export type LeagueSlug = "mls-next" | "ecnl" | "rcl" | "wpl";

export interface SyncResult {
  league: LeagueSlug;
  status: "ok" | "gated" | "error";
  teams: number;
  matches: number;
  message: string;
  durationMs: number;
}

export async function runLeagueSync(
  slug: LeagueSlug,
  opts: { allFlights?: boolean } = {}
): Promise<SyncResult> {
  const db = getDb();
  const startedAt = new Date().toISOString();
  const t0 = Date.now();
  const runInsert = db
    .prepare("INSERT INTO sync_runs (league_slug, started_at, status) VALUES (?, ?, 'running')")
    .run(slug, startedAt);
  const runId = Number(runInsert.lastInsertRowid);

  try {
    let res: { teams: number; matches: number; message: string };
    if (slug === "mls-next") res = await syncMlsNext();
    else if (slug === "ecnl") res = await syncEcnl();
    else if (slug === "rcl") res = await syncRcl({ allFlights: opts.allFlights });
    else res = await syncWpl();

    const leagueRow = db.prepare("SELECT sync_status FROM leagues WHERE slug = ?").get(slug) as { sync_status: string };
    const status = (leagueRow?.sync_status === "gated" ? "gated" : "ok") as "ok" | "gated";
    const finishedAt = new Date().toISOString();

    db.prepare(
      "UPDATE sync_runs SET finished_at = ?, status = ?, teams_synced = ?, matches_synced = ?, message = ? WHERE id = ?"
    ).run(finishedAt, status, res.teams, res.matches, res.message, runId);

    return {
      league: slug,
      status,
      teams: res.teams,
      matches: res.matches,
      message: res.message,
      durationMs: Date.now() - t0,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const finishedAt = new Date().toISOString();
    db.prepare("UPDATE sync_runs SET finished_at = ?, status = 'error', message = ? WHERE id = ?").run(
      finishedAt,
      message,
      runId
    );
    db.prepare("UPDATE leagues SET sync_status = 'error', sync_notes = ? WHERE slug = ?").run(message, slug);
    return {
      league: slug,
      status: "error",
      teams: 0,
      matches: 0,
      message,
      durationMs: Date.now() - t0,
    };
  }
}

export async function runAllSyncs(opts: { allFlights?: boolean } = {}): Promise<SyncResult[]> {
  const order: LeagueSlug[] = ["mls-next", "ecnl", "rcl", "wpl"];
  const results: SyncResult[] = [];
  for (const slug of order) {
    results.push(await runLeagueSync(slug, opts));
  }
  return results;
}
