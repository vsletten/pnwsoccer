import { NextResponse } from "next/server";
import { getWatchlistBundle } from "@/lib/queries";
import { buildIcsFeed } from "@/lib/ics";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("teams") || "";
  const ids = raw
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n) && n > 0)
    .slice(0, 20);

  if (ids.length === 0) {
    return NextResponse.json({ error: "Provide ?teams=1,2,3" }, { status: 400 });
  }

  const { teams, matches } = getWatchlistBundle(ids);
  const calName =
    teams.length === 1
      ? `${teams[0].name} — WA Soccer Tracker`
      : `My WA Soccer Family (${teams.length} Teams)`;

  const ics = buildIcsFeed(calName, matches);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="wa-soccer-family.ics"',
      "Cache-Control": "public, max-age=900",
    },
  });
}
