import { NextResponse } from "next/server";
import { getEnabledProviders, getSessionUser, getUserWatchlistIds } from "@/lib/auth";

export async function GET() {
  const providers = getEnabledProviders();
  const user = await getSessionUser();
  const teamIds = user ? getUserWatchlistIds(user.id) : [];

  return NextResponse.json(
    {
      user,
      providers,
      teamIds,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
