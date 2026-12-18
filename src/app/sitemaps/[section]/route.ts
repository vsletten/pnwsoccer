import { NextResponse } from "next/server";
import {
  getClubsSitemapEntries,
  getCoreSitemapEntries,
  getTeamsSitemapEntries,
  getTournamentsSitemapEntries,
  getVenuesSitemapEntries,
  renderUrlSetXml,
} from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ section: string }> }
) {
  const { section } = await context.params;
  const key = section.replace(/\.xml$/i, "");

  let entries;
  switch (key) {
    case "core":
      entries = getCoreSitemapEntries();
      break;
    case "tournaments":
      entries = getTournamentsSitemapEntries();
      break;
    case "venues":
      entries = getVenuesSitemapEntries();
      break;
    case "clubs":
      entries = getClubsSitemapEntries();
      break;
    case "teams":
      entries = getTeamsSitemapEntries();
      break;
    default:
      return new NextResponse("Not Found", { status: 404 });
  }

  return new NextResponse(renderUrlSetXml(entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
