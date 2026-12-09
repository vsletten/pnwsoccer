import { NextResponse } from "next/server";
import {
  getSessionUser,
  getUserWatchlistIds,
  mergeUserWatchlist,
  replaceUserWatchlist,
} from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  return NextResponse.json({ teamIds: getUserWatchlistIds(user.id) });
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { teamIds?: unknown };
    const ids = Array.isArray(body.teamIds) ? body.teamIds.map((x) => Number(x)) : [];
    const saved = replaceUserWatchlist(user.id, ids);
    return NextResponse.json({ ok: true, teamIds: saved });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { teamIds?: unknown };
    const ids = Array.isArray(body.teamIds) ? body.teamIds.map((x) => Number(x)) : [];
    const saved = mergeUserWatchlist(user.id, ids);
    return NextResponse.json({ ok: true, teamIds: saved });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
