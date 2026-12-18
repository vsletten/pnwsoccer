import { MapPin, ShieldCheck } from "lucide-react";
import { getVenuesDirectoryWithCounts } from "@/lib/venues-queries";
import { VenuesDirectoryClient } from "@/components/VenuesDirectoryClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "PNW Youth Soccer Venue & Field Guides (Washington Complexes)",
  description:
    "Matchday parent guides for 24 major Pacific Northwest & Washington soccer complexes: live pitch weather & air quality (AQI), parking tips, turf vs. grass info, nearby food, and upcoming MLS NEXT, ECNL, and RCL matches.",
  alternates: { canonical: "/venues" },
};

export default function VenuesDirectoryPage() {
  const items = getVenuesDirectoryWithCounts();
  const totalMatches = items.reduce((s, i) => s + i.totalMatches, 0);
  const totalUpcoming = items.reduce((s, i) => s + i.upcomingMatches, 0);

  const venuesJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Pacific Northwest & Washington Youth Soccer Complexes",
        itemListElement: items.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Place",
            name: item.venue.name,
            url: `https://pnwsoccer.ai/venues/${item.venue.slug}`,
            address: {
              "@type": "PostalAddress",
              streetAddress: item.venue.address,
              addressLocality: item.venue.city.replace(/,\s*WA$/, ""),
              addressRegion: item.venue.state,
              addressCountry: "US",
            },
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Venue Guides", item: "https://pnwsoccer.ai/venues" },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(venuesJsonLd) }}
      />
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            Parking · Field Surfaces · Live Weather &amp; AQI · Upcoming Games
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
            PNW SOCCER{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
              VENUE &amp; FIELD GUIDES
            </span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Heading to an away weekend or tournament? Check parking fees, turf vs. grass surfaces, wind &amp; air
            quality forecasts, nearby coffee/food, and every live tracked match scheduled at{" "}
            <strong className="text-white">{items.length} major Washington complexes</strong> — from Starfire, 60
            Acres, Marymoor, and Preston to WPFC Puyallup, RAC Lacey, Sozo Yakima, and Spokane Polo Fields.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="glass-panel rounded-xl px-4 py-3 text-center">
            <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-emerald-400 tabular-nums">
              {items.length}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Complexes</div>
          </div>
          <div className="glass-panel rounded-xl px-4 py-3 text-center">
            <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-cyan-300 tabular-nums">
              {totalUpcoming}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Upcoming</div>
          </div>
          <div className="glass-panel rounded-xl px-4 py-3 text-center">
            <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-white tabular-nums">
              {totalMatches.toLocaleString()}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Season Games</div>
          </div>
        </div>
      </section>

      <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-100/90">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-emerald-200">Built for PNW Sidelines:</strong> Every venue guide combines real-time
          Open-Meteo weather + US Air Quality (AQI) forecasts with practical parent arrival tips and live league
          fixtures. Spot a parking or field change? Drop it in the Feedback button anytime.
        </div>
      </div>

      <VenuesDirectoryClient items={items} />

      <SponsorSlot slot="club_banner" region="All PNW" />
    </div>
  );
}
