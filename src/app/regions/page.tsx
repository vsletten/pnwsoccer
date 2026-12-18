import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, MapPin, Shield, Trophy } from "lucide-react";
import { SOCCER_REGIONS } from "@/lib/regions";
import { getClubDirectory } from "@/lib/queries";
import { PNW_VENUES } from "@/lib/venues";
import { getAllTournaments } from "@/lib/tournaments";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Washington Youth Soccer by City & Region (Eastside, Seattle, North/South Sound, Spokane)",
  description:
    "Explore Washington youth soccer clubs, field complexes, and 2026–27 tournaments by region: Eastside (Bellevue/Redmond/Issaquah), Seattle & Tukwila, North Sound, South Sound, Spokane, Central WA, and Vancouver.",
  alternates: { canonical: "/regions" },
};

export default function RegionsIndexPage() {
  const clubs = getClubDirectory().filter((c) => c.is_wa);
  const tournaments = getAllTournaments();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Washington Youth Soccer Regional Hubs",
        itemListElement: SOCCER_REGIONS.map((r, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "CollectionPage",
            name: r.headline,
            url: `https://pnwsoccer.ai/regions/${r.slug}`,
            description: r.seoDescription,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Regions", item: "https://pnwsoccer.ai/regions" },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="glass-panel pitch-grid rounded-2xl p-6 sm:p-7 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400" />
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" /> Local Washington Soccer Directories
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
            WASHINGTON SOCCER{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              BY REGION &amp; CITY
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Pick your metro area to see every local competitive club, home complex guide, and upcoming 2026–27
            tournament across MLS NEXT, ECNL, RCL, and WPL.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SOCCER_REGIONS.map((region) => {
          const rClubs = clubs.filter((c) => region.matchRegions.includes(c.region));
          const rVenues = PNW_VENUES.filter((v) => region.matchRegions.includes(v.region));
          const rTournaments = tournaments.filter((t) => region.matchRegions.includes(t.region));
          return (
            <Link
              key={region.slug}
              href={`/regions/${region.slug}`}
              className="glass-panel rounded-2xl p-5 border-slate-800 hover:border-emerald-500/45 transition flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-300">
                  {region.citiesLabel}
                </div>
                <h2 className="font-display italic font-extrabold text-2xl text-white group-hover:text-emerald-300 transition leading-tight">
                  {region.shortName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{region.intro}</p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    <strong className="text-white">{rClubs.length}</strong> clubs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <strong className="text-white">{rVenues.length}</strong> venues
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-cyan-400" />
                    <strong className="text-white">{rTournaments.length}</strong> cups
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-300 group-hover:translate-x-0.5 transition shrink-0" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
