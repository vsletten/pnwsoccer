import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getOpponentScoutReport } from "@/lib/scout";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  if (checkRateLimit({ bucket: "scout", ip, windowMs: 60_000, maxPerIp: 90, maxGlobal: 450 })) {
    return NextResponse.json({ common: [], directMeetings: [], homeScout: null, awayScout: null }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const homeId = Number.parseInt(searchParams.get("homeId") || "", 10);
  const awayId = Number.parseInt(searchParams.get("awayId") || "", 10);

  if (!Number.isInteger(homeId) || homeId <= 0 || !Number.isInteger(awayId) || awayId <= 0 || homeId === awayId) {
    return NextResponse.json({ common: [], directMeetings: [], homeScout: null, awayScout: null });
  }

  const report = getOpponentScoutReport(homeId, awayId);
  return NextResponse.json(report);
}
