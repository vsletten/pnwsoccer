import { Compass, ShieldCheck } from "lucide-react";
import { getTryoutDirectory } from "@/lib/tryouts";
import { TryoutsSubnav } from "@/components/TryoutsSubnav";
import { TryoutsHubClient } from "@/components/TryoutsHubClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "WA Youth Soccer Tryout Hub & Club Finder (2026–28)",
  description:
    "Centralized Washington & Pacific Northwest youth soccer tryout directory: school-year age-group calculator, club training locations, published fee structures, official coaching bio links, and live multi-league team ladders.",
  alternates: { canonical: "/tryouts" },
};

export default function TryoutsPage() {
  const clubs = getTryoutDirectory();

  const allInclusiveCount = clubs.filter((c) => c.profile.feeModel === "all_inclusive").length;
  const winterHsCount = clubs.filter((c) => c.profile.hasWinterHsWindow).length;
  const totalLiveTeams = clubs.reduce((s, c) => s + c.liveTeamCount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Hero */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              Washington Tryouts · Locations · Fee Models · Official Staff Links
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
              PNW YOUTH SOCCER{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                TRYOUT HUB
              </span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Every tracked Washington competitive club in one neutral place — compare{" "}
              <strong className="text-white">tryout windows</strong>,{" "}
              <strong className="text-white">primary training complexes</strong>,{" "}
              <strong className="text-white">published fee structures</strong>, and{" "}
              <strong className="text-white">live 2026–27 team ladders</strong> across MLS NEXT, ECNL, GA, RCL, and
              WPL, with direct links to each club&rsquo;s official coaching bios and registration portals.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="glass-panel rounded-xl px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-emerald-400 tabular-nums">
                {clubs.length}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">WA Clubs</div>
            </div>
            <div className="glass-panel rounded-xl px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-white tabular-nums">
                {totalLiveTeams}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Live Teams</div>
            </div>
            <div className="glass-panel rounded-xl px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-cyan-400 tabular-nums">
                {winterHsCount}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Winter HS</div>
            </div>
          </div>
        </div>

        {/* Neutrality Guarantee Strip */}
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-100/90">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-200">Strictly Neutral &amp; Non-Editorial:</strong> PNW Soccer does not rank
            or review clubs or coaches. We display live league team counts from public schedules, verified club-published
            logistics ({allInclusiveCount} all-inclusive models flagged), and direct links to each club&rsquo;s official
            tryout, fee, and coaching-staff bio pages.
          </div>
        </div>
      </section>

      <TryoutsSubnav />

      <TryoutsHubClient clubs={clubs} />

      <SponsorSlot slot="club_banner" region="All PNW" />
    </div>
  );
}
