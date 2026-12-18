import { NextResponse } from "next/server";
import { getLatestSyncIso, renderSitemapIndexXml, SITE_BASE } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export function GET() {
  const latestSync = getLatestSyncIso();
  const xml = renderSitemapIndexXml([
    { loc: `${SITE_BASE}/sitemaps/core.xml`, lastmod: latestSync },
    { loc: `${SITE_BASE}/sitemaps/tournaments.xml` },
    { loc: `${SITE_BASE}/sitemaps/venues.xml` },
    { loc: `${SITE_BASE}/sitemaps/clubs.xml`, lastmod: latestSync },
    { loc: `${SITE_BASE}/sitemaps/teams.xml`, lastmod: latestSync },
  ]);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
