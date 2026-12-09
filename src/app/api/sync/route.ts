import { NextResponse } from "next/server";
import { getSyncStatusData } from "@/lib/queries";
import { runAllSyncs, runLeagueSync, type LeagueSlug } from "@/lib/sync";

export async function GET() {
  return NextResponse.json(getSyncStatusData());
}

export async function POST(req: Request) {
  const secret = process.env.SYNC_SECRET;
  if (secret && secret !== "change-me-in-prod") {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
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
  return NextResponse.json({ results });
}
