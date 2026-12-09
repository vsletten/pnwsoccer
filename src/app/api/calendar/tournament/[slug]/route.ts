import { NextResponse } from "next/server";
import { getTournamentBySlug } from "@/lib/tournaments";
import { buildTournamentIcs } from "@/lib/ics";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.replace(/\.ics$/i, "");
  const t = getTournamentBySlug(cleanSlug);
  if (!t) {
    return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
  }

  const ics = buildTournamentIcs(t);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${cleanSlug}.ics"`,
      "Cache-Control": "public, max-age=1800",
    },
  });
}
