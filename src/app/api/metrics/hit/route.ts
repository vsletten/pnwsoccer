import { NextResponse } from "next/server";
import { recordPageView } from "@/lib/analytics";

const BOT_RE = /bot|crawler|spider|headless|lighthouse|curl|wget|python|uptime|monitor|pingdom/i;

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT_RE.test(ua)) {
    return new NextResponse(null, { status: 204 });
  }

  let pathname = "/";
  try {
    const body = (await req.json()) as { pathname?: unknown };
    if (typeof body.pathname === "string" && body.pathname.startsWith("/")) {
      pathname = body.pathname.slice(0, 240);
    }
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  try {
    recordPageView({ pathname, ip, userAgent: ua });
  } catch (err) {
    console.error("[metrics] failed to record hit:", err);
  }

  return new NextResponse(null, { status: 204 });
}
