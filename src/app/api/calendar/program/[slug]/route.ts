import { NextResponse } from "next/server";
import { getShowcaseEventBySlug } from "@/lib/programs";
import { buildTournamentIcs } from "@/lib/ics";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.replace(/\.ics$/i, "");
  const ev = getShowcaseEventBySlug(cleanSlug);
  if (!ev) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const ics = buildTournamentIcs({
    slug: ev.slug,
    name: `${ev.name} (${ev.programLabel})`,
    host_name: ev.programLabel,
    venue_name: ev.venue,
    city: ev.city,
    state: ev.state,
    start_date: ev.startDate,
    end_date: ev.endDate,
    age_groups: ev.ages,
    genders: "Elite Selection / Showcase",
    level: ev.programLabel,
    summary: ev.summary,
    website_url: ev.officialUrl,
  });

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${cleanSlug}.ics"`,
      "Cache-Control": "public, max-age=1800",
    },
  });
}
