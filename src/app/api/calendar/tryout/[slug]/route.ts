import { NextResponse } from "next/server";
import { getTryoutClubBySlug } from "@/lib/tryouts";
import { buildTryoutIcs } from "@/lib/ics";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.replace(/\.ics$/i, "");
  const entry = getTryoutClubBySlug(cleanSlug);
  if (!entry) {
    return NextResponse.json({ error: "Club tryout profile not found" }, { status: 404 });
  }

  const p = entry.profile;
  const primaryVenue = p.primaryVenues[0];
  const location = primaryVenue
    ? `${primaryVenue.name}, ${primaryVenue.city}`
    : `${entry.city || entry.region}, WA`;

  const ics = buildTryoutIcs({
    clubSlug: entry.clubSlug,
    clubName: entry.clubName,
    windowLabel: p.tryoutWindowLabel,
    startDate: p.tryoutWindowStart,
    endDate: p.tryoutWindowEnd,
    location,
    tryoutFee: p.tryoutFee,
    officialUrl: p.officialTryoutUrl,
    notes: p.tryoutNotes,
  });

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${cleanSlug}-tryouts.ics"`,
      "Cache-Control": "public, max-age=1800",
    },
  });
}
