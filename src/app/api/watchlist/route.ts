import { NextResponse } from "next/server";
import { getWatchlistBundle } from "@/lib/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("teams") || "";
  const ids = raw
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n) && n > 0)
    .slice(0, 25);

  const bundle = getWatchlistBundle(ids);
  return NextResponse.json(bundle);
}
