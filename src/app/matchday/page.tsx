import Link from "next/link";
import { Calendar, Flame, MapPin } from "lucide-react";
import { getMatchdayHubData } from "@/lib/matchday";
import { MatchdayClient } from "@/components/MatchdayClient";
import { SponsorSlot } from "@/components/SponsorSlot";
import { VenueWeatherWidget } from "@/components/VenueWeatherWidget";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "This Weekend in PNW Youth Soccer — Matchday Hub, Clashes & Upsets",
  description:
    "Live Pacific Northwest & Washington youth soccer matchday hub: this weekend's full fixture board, top-of-the-table clashes, biggest recent upsets, hot win streaks, field guides, and one-tap shareable TeamSnap blurbs & PNG match cards.",
  alternates: { canonical: "/matchday" },
};

export default function MatchdayPage() {
  const data = getMatchdayHubData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5" />
            {data.isCurrentWeekend ? "Live Weekend Pulse" : "Next Active Match Weekend"} · {data.windowLabel}
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
            THIS WEEKEND IN{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
              PNW SOCCER
            </span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Every tracked Washington fixture across <strong className="text-white">MLS NEXT</strong>,{" "}
            <strong className="text-white">ECNL</strong>, and <strong className="text-white">RCL</strong> — spotlighting
            top-of-the-table clashes, biggest recent upsets, and hottest win streaks, with one-tap{" "}
            <strong className="text-emerald-300">Team Blurbs</strong> and{" "}
            <strong className="text-cyan-300">Matchday PNG Cards</strong> for team chats.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs pt-0.5">
            <Link href="/venues" className="inline-flex items-center gap-1 text-cyan-300 hover:underline font-semibold">
              <MapPin className="w-3.5 h-3.5" /> Browse 24 PNW Venue &amp; Field Guides →
            </Link>
            <span className="text-slate-700">·</span>
            <Link href="/my-teams" className="inline-flex items-center gap-1 text-emerald-300 hover:underline font-semibold">
              <Calendar className="w-3.5 h-3.5" /> Open My Family Schedule →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="glass-panel rounded-xl px-4 py-3 text-center">
            <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-emerald-400 tabular-nums">
              {data.weekendFixtures.length}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Weekend</div>
          </div>
          <div className="glass-panel rounded-xl px-4 py-3 text-center">
            <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-amber-300 tabular-nums">
              {data.marqueeClashes.length}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Marquee</div>
          </div>
          <div className="glass-panel rounded-xl px-4 py-3 text-center">
            <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-cyan-300 tabular-nums">
              {data.recentResults.length}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">14d Finals</div>
          </div>
        </div>
      </section>

      <VenueWeatherWidget
        title="PNW Weekend Field Conditions"
        subtitle="Puget Sound · Rain, Wind & Smoke AQI"
        lat={47.54}
        lng={-122.22}
      />

      <MatchdayClient
        windowLabel={data.windowLabel}
        isCurrentWeekend={data.isCurrentWeekend}
        weekendFixtures={data.weekendFixtures}
        next7DaysFixtures={data.next7DaysFixtures}
        recentResults={data.recentResults}
        marqueeClashes={data.marqueeClashes}
        recentUpsets={data.recentUpsets}
        hotTeams={data.hotTeams}
      />

      <SponsorSlot slot="club_banner" region="All PNW" />
    </div>
  );
}
