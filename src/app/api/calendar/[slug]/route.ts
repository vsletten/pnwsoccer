import { NextResponse } from "next/server";
import { getTeamDetail } from "@/lib/queries";
import { buildIcsFeed } from "@/lib/ics";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.replace(/\.ics$/i, "");
  const detail = getTeamDetail(cleanSlug);
  if (!detail) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  const ics = buildIcsFeed(`${detail.team.name} (${detail.team.league_short_name})`, detail.allMatches);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${cleanSlug}.ics"`,
      "Cache-Control": "public, max-age=900",
    },
  });
}
