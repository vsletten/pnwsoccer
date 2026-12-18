import Link from "next/link";
import { ArrowRight, Star, Trophy, MapPin, Calendar } from "lucide-react";
import { getAllTournaments, getStarfireHubData } from "@/lib/tournaments";
import { TournamentsClient } from "@/components/TournamentsClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "PNW Youth Soccer Tournaments (2026–27)",
  description:
    "Unified 2026–27 Washington & Pacific Northwest youth soccer tournament calendar — Starfire Sports cups, PacNW Winter Classic, Rainier Challenge, Crossfire Select Cup, Bigfoot, WYS State Cups, and .ics calendar downloads.",
  alternates: { canonical: "/tournaments" },
};

export default function TournamentsPage() {
  const tournaments = getAllTournaments();
  const starfire = getStarfireHubData();
  const today = new Date().toISOString().slice(0, 10);

  const upcomingCount = tournaments.filter((t) => t.end_date >= today).length;
  const starfireUpcomingCount = starfire.upcomingTournaments.length;
  const confirmedCount = tournaments.filter((t) => t.end_date >= today && t.date_confidence === "confirmed").length;
  const regionCount = new Set(tournaments.map((t) => t.region)).size;

  const confirmedUpcoming = tournaments.filter((t) => t.end_date >= today && t.date_confidence === "confirmed");
  const eventsJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "2026–27 Pacific Northwest Youth Soccer Tournaments",
        itemListElement: confirmedUpcoming.map((t, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "SportsEvent",
            name: t.name,
            sport: "Soccer",
            url: `https://pnwsoccer.ai/tournaments/${t.slug}`,
            startDate: t.start_date,
            endDate: t.end_date,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            image: [
              "https://pnwsoccer.ai/opengraph-image",
              "https://pnwsoccer.ai/icons/icon-512.png",
            ],
            location: {
              "@type": "Place",
              name: t.venue_name,
              address: {
                "@type": "PostalAddress",
                addressLocality: t.city,
                addressRegion: t.state,
                addressCountry: "US",
              },
            },
            performer: {
              "@type": "SportsOrganization",
              name: t.host_name,
              url: t.host_club_slug
                ? `https://pnwsoccer.ai/clubs/${t.host_club_slug}`
                : t.website_url || `https://pnwsoccer.ai/tournaments/${t.slug}`,
            },
            organizer: {
              "@type": "Organization",
              name: t.host_name,
              url:
                t.website_url ||
                (t.host_club_slug
                  ? `https://pnwsoccer.ai/clubs/${t.host_club_slug}`
                  : `https://pnwsoccer.ai/tournaments/${t.slug}`),
            },
            description: t.summary,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Tournaments", item: "https://pnwsoccer.ai/tournaments" },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventsJsonLd) }}
      />
      {/* Hero */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Trophy className="w-3.5 h-3.5" />
            2026–27 PNW Tournament Directory · Updated Monthly
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
            PACIFIC NORTHWEST{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              TOURNAMENTS
            </span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
            Every major Washington club tournament, Starfire Sports classic, college showcase, and WYS State Cup in one
            searchable calendar — with one-tap <code className="text-cyan-300">.ics</code> downloads and Google Maps
            pins.
          </p>
        </div>

        {/* Counters */}
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5 shrink-0 tabular-nums">
          {[
            { label: "Upcoming", val: upcomingCount, accent: "text-emerald-400" },
            { label: "Starfire", val: starfireUpcomingCount, accent: "text-amber-300" },
            { label: "Confirmed", val: confirmedCount, accent: "text-cyan-300" },
            { label: "Regions", val: regionCount, accent: "text-white" },
          ].map((stat) => (
            <div key={stat.label} className="glass-panel rounded-xl px-3 py-2.5 text-center">
              <div className={`font-display italic font-extrabold text-2xl ${stat.accent}`}>{stat.val}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Starfire Sports Complex Callout */}
      <Link
        href="/venues/starfire"
        className="glass-panel rounded-2xl p-5 border-amber-500/30 hover:border-amber-400/60 transition flex flex-col md:flex-row md:items-center justify-between gap-4 group relative overflow-hidden"
      >
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-amber-400 to-emerald-400" />
        <div className="pl-2 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Star className="w-3.5 h-3.5" />
            Featured PNW Soccer Capital · Tukwila, WA
          </div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white group-hover:text-amber-200 transition">
            STARFIRE SPORTS COMPLEX HUB
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Former Sounders FC training home &amp; 12-field tournament capital — live Tukwila pitch weather,{" "}
            <strong className="text-white">{starfireUpcomingCount} upcoming Starfire tournaments</strong>, and{" "}
            <strong className="text-emerald-300">{starfire.totalTrackedMatches} tracked league fixtures</strong> right
            on one page.
          </p>
        </div>
        <div className="flex items-center gap-3 pl-2 md:pl-0 shrink-0">
          <div className="hidden sm:flex flex-col text-right text-[11px] text-slate-400">
            <span className="inline-flex items-center justify-end gap-1 text-slate-300">
              <MapPin className="w-3 h-3 text-amber-400" /> 14800 Starfire Way
            </span>
            <span className="inline-flex items-center justify-end gap-1">
              <Calendar className="w-3 h-3 text-cyan-400" /> {starfire.upcomingMatches.length} upcoming league games
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 font-bold text-xs sm:text-sm group-hover:bg-amber-400 group-hover:text-slate-950 transition">
            Open Starfire Hub <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </Link>

      {/* Optional Regional Sponsor Slot (invisible when no active sponsor exists) */}
      <SponsorSlot slot="club_banner" region="South King County" />

      {/* Interactive Filterable Tournaments Directory */}
      <TournamentsClient tournaments={tournaments} />
    </div>
  );
}
