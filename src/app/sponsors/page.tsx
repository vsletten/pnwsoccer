import type { Metadata } from "next";
import { MapPin, Sparkles, ShieldCheck, BarChart3, ExternalLink, Layers, CheckCircle2, ArrowDownRight } from "lucide-react";
import { getAllLeagues, getClubDirectory } from "@/lib/queries";
import { SponsorInquiryForm } from "@/components/SponsorInquiryForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Local Community Sponsorships",
  description:
    "Sponsor Pacific Northwest youth soccer & basketball families on pnwsoccer.ai and pnwhoops.ai — $149/mo founding dual-site bundle, one sponsor per category, month-to-month.",
  alternates: { canonical: "/sponsors" },
};

export default function SponsorsPage() {
  const leagues = getAllLeagues();
  const clubs = getClubDirectory();

  const waClubs = clubs.filter((c) => c.is_wa);
  const totalTeams = leagues.reduce((s, l) => s + l.team_count, 0);
  const totalMatches = leagues.reduce((s, l) => s + l.match_count, 0);

  // Group WA clubs by region for regional sponsor targeting breakdown
  const regionMap = new Map<string, { clubs: number; teams: number; sample: string[] }>();
  for (const c of waClubs) {
    const key = c.region || "Washington";
    const entry = regionMap.get(key) || { clubs: 0, teams: 0, sample: [] };
    entry.clubs += 1;
    entry.teams += c.team_count;
    if (entry.sample.length < 3) entry.sample.push(c.short_name);
    regionMap.set(key, entry);
  }
  const regionBreakdown = [...regionMap.entries()].sort((a, b) => b[1].teams - a[1].teams);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Hero */}
      <section className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          Local Community Partnerships
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-6xl text-white leading-[0.95]">
          SPONSOR{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            PNW SOCCER
          </span>
        </h1>
        <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
          Reach competitive youth soccer families across Washington &amp; the Pacific Northwest every game weekend —
          with clean, broadcast-style regional sponsorships. Zero popups, zero ad-network clutter, and zero third-party
          tracking pixels.
        </p>

        {/* Live Platform Footprint */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="font-display italic font-extrabold text-3xl text-emerald-400 tabular-nums">
              {waClubs.length}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              WA Competitive Clubs
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="font-display italic font-extrabold text-3xl text-white tabular-nums">{totalTeams}</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              Active 2026–27 Teams
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="font-display italic font-extrabold text-3xl text-cyan-400 tabular-nums">
              {totalMatches.toLocaleString()}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              Tracked Fixtures
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center border-emerald-500/30">
            <div className="font-display italic font-extrabold text-3xl text-amber-300 tabular-nums">$149/mo</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              Founding Dual-Site Rate
            </div>
          </div>
        </div>
      </section>

      {/* Founding Dual-Sport Bundle */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 border-emerald-500/35 relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5" />
              Founding Partner Offer · Both Sites Included
            </div>
            <h2 className="font-display italic font-extrabold text-3xl sm:text-4xl text-white leading-tight">
              FOUNDING DUAL-SPORT BUNDLE
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Reach Pacific Northwest youth sports households year-round on{" "}
              <strong className="text-white">pnwsoccer.ai</strong> and{" "}
              <strong className="text-white">pnwhoops.ai</strong> with one simple flat monthly rate.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 rounded-2xl bg-slate-950/75 border border-emerald-500/30 px-5 py-4">
            <div className="lg:text-right">
              <div className="flex items-baseline lg:justify-end gap-1">
                <span className="font-display italic font-extrabold text-4xl sm:text-5xl text-emerald-400 tabular-nums">
                  $149
                </span>
                <span className="text-sm font-semibold text-slate-400">/month</span>
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Both sites · Month-to-month · 12-mo rate lock
              </div>
            </div>
            <a
              href="#inquire"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/20"
            >
              Claim Your Category <ArrowDownRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-6">
          {[
            {
              title: "Both Sites Included",
              body: "Native sponsor placements across pnwsoccer.ai and pnwhoops.ai in your target region.",
            },
            {
              title: "One Sponsor Per Category",
              body: "Category exclusivity in your zone — you won’t share space with a direct local competitor.",
            },
            {
              title: "Month-to-Month · Cancel Anytime",
              body: "Simple monthly billing with zero long-term contracts or surprise commitments.",
            },
            {
              title: "Rate Locked for 12 Months",
              body: "Your $149/month founding partner rate stays locked for a full year as traffic grows.",
            },
            {
              title: "Monthly Impression & Click Report",
              body: "Honest, first-party monthly view and click totals emailed directly to you.",
            },
            {
              title: "Live Within 3 Business Days",
              body: "Send your logo and complete payment — your regional cards go live within 3 business days.",
            },
          ].map((term) => (
            <div
              key={term.title}
              className="rounded-2xl bg-slate-950/60 border border-slate-800/90 p-4 flex items-start gap-3"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm text-white">{term.title}</div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{term.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Local Businesses Love It + Broadcast Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            BUILT FOR HIGH-TRUST LOCAL BRANDS
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Ideal for <strong className="text-white">orthodontists, pediatric dentists, sports PT &amp; orthopedic clinics, soccer shops, private trainers, local restaurants, and family services</strong>{" "}
            looking to connect with active PNW soccer households on Friday–Sunday matchdays.
          </p>

          <div className="space-y-3">
            {[
              {
                icon: MapPin,
                title: "Geo-Targeted by Club Region — Zero User Tracking",
                body: "Sponsor only the regions you serve (e.g., Eastside clubs like Atletico, Crossfire, and Eastside FC, or South Sound clubs like WPFC and Mt. Rainier) without cookies or invasive ad trackers.",
              },
              {
                icon: Layers,
                title: "Dual-Sport Founding Bundle ($149/mo for Both Sites)",
                body: "Many Puget Sound households play both youth soccer and youth basketball. Reach both calendars across pnwsoccer.ai and pnwhoops.ai for $149/month with one sponsor per category.",
              },
              {
                icon: ShieldCheck,
                title: "Clean Stadium-Broadcast Aesthetics",
                body: "Your logo and message appear as a crisp, native presenting card — never buried next to spammy clickbait banner ads.",
              },
              {
                icon: BarChart3,
                title: "First-Party Monthly Impression & Click Reports",
                body: "Every partner receives clean monthly view and click counts directly from pnwsoccer.ai.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="glass-panel rounded-xl p-4 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">{item.title}</div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Example Broadcast Placement Preview */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            EXAMPLE PLACEMENT PREVIEW
          </h2>
          <p className="text-xs text-slate-400">
            How a regional partner appears on matching club hubs and team schedules:
          </p>

          <div className="rounded-2xl border border-dashed border-slate-700/80 p-4 space-y-4 bg-slate-950/50">
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-2">
                1. Regional Hub Presenter Card (Club Pages)
              </div>
              <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-emerald-500/30 relative overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-1 bg-emerald-400" />
                <div className="flex items-center gap-3 pl-2">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center font-display font-extrabold text-slate-950 text-lg shrink-0">
                    CO
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">
                      Eastside Community Partner
                    </div>
                    <div className="font-bold text-sm text-white">Example Local Orthodontics</div>
                    <div className="text-xs text-slate-300">
                      Proud supporter of Eastside youth soccer · Free consultations for club families
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-bold shrink-0">
                  Learn More <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-2">
                2. Matchday Partner Strip (Team Schedule &amp; Weather Pages)
              </div>
              <div className="glass-panel rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 border-slate-700/70">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-cyan-500 flex items-center justify-center text-xs font-extrabold text-slate-950 shrink-0">
                    PT
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      PNW Matchday Partner · <span className="text-emerald-400">Example Sports PT</span>
                    </div>
                    <div className="text-xs text-slate-200 truncate">
                      Same-week injury screens for youth soccer athletes across King &amp; Snohomish Counties
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-cyan-300 shrink-0">Book ↗</span>
              </div>
            </div>
          </div>

          {/* Regional Coverage Grid */}
          <div className="glass-panel rounded-2xl p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Available Regional Zones (2026–27)
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {regionBreakdown.map(([region, info]) => (
                <div key={region} className="rounded-xl bg-slate-900/75 border border-slate-800 p-2.5">
                  <div className="font-bold text-white">{region}</div>
                  <div className="text-[11px] text-emerald-400 tabular-nums mt-0.5">
                    {info.clubs} {info.clubs === 1 ? "club" : "clubs"} · {info.teams} {info.teams === 1 ? "team" : "teams"}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{info.sample.join(", ")}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <SponsorInquiryForm />
    </div>
  );
}
