import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSyncStatusData } from "@/lib/queries";
import { runAllSyncs, runLeagueSync, type LeagueSlug } from "@/lib/sync";

const DISALLOWED_SECRETS = new Set([
  "",
  "change-me-in-prod",
  "pnwsoccer-local-cron",
  "changeme",
  "secret",
]);

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET() {
  return NextResponse.json(getSyncStatusData());
}

export async function POST(req: Request) {
  const secret = (process.env.SYNC_SECRET || "").trim();

  // Fail closed when SYNC_SECRET is unset or still a placeholder
  if (!secret || DISALLOWED_SECRETS.has(secret) || secret.length < 16) {
    return NextResponse.json(
      { error: "Sync endpoint is disabled until a strong SYNC_SECRET is configured." },
      { status: 503 }
    );
  }

  const auth = req.headers.get("authorization") || "";
  if (!safeEqual(auth, `Bearer ${secret}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let league: LeagueSlug | undefined;
  try {
    const body = await req.json();
    if (["mls-next", "ecnl", "rcl", "wpl"].includes(body?.league)) {
      league = body.league;
    }
  } catch {
    // empty body -> sync all
  }

  const results = league ? [await runLeagueSync(league)] : await runAllSyncs();
  return NextResponse.json({
    results: results.map((r) => ({
      league: r.league,
      status: r.status,
      teams: r.teams,
      matches: r.matches,
      durationMs: r.durationMs,
    })),
  });
}
