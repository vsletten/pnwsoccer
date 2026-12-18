import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, HelpCircle, Layers, ShieldCheck } from "lucide-react";
import { getAllLeagues } from "@/lib/queries";
import { PageShareBar } from "@/components/PageShareBar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ECNL vs. MLS NEXT vs. RCL vs. WPL — Washington Youth Soccer League Guide (2026–27)",
  description:
    "Plain-English comparison of MLS NEXT, ECNL, ECNL Regional League, Girls Academy, RCL (Washington Youth Soccer), and WPL in Washington: travel, high school eligibility, costs, and age groups.",
  alternates: { canonical: "/guides/ecnl-vs-mls-next-vs-rcl" },
  openGraph: {
    title: "ECNL vs. MLS NEXT vs. RCL vs. WPL — Washington Youth Soccer Guide | PNW Soccer",
    description:
      "Understand every competitive youth soccer league in Washington & the Pacific Northwest — travel, high school soccer rules, costs, and live WA club counts.",
    url: "https://pnwsoccer.ai/guides/ecnl-vs-mls-next-vs-rcl",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "WA Youth Soccer League Guide" }],
  },
};

const FAQ_ITEMS = [
  {
    q: "What is the main difference between MLS NEXT and ECNL in Washington?",
    a: "MLS NEXT is a boys-only national platform (U13–U19) anchored by MLS academies like Seattle Sounders FC and select elite PNW clubs; its Homegrown tier traditionally restricts WIAA high school soccer participation. ECNL runs both Girls and Boys national conferences (U13–U19) across major WA clubs (Crossfire Premier, Eastside FC, PacNW, Seattle United, Washington Premier, Washington Timbers) and permits players to play WIAA high school soccer.",
  },
  {
    q: "How do RCL and WPL compare for Washington families?",
    a: "Both RCL (Regional Club League, run by Washington Youth Soccer) and WPL (Washington Premier League, US Club Soccer) are statewide competitive leagues serving U9–U19 players across multiple skill divisions. Most games are played within Washington (Puget Sound, Eastern WA, SW WA), keeping travel time and costs significantly lower than national air-travel circuits.",
  },
  {
    q: "What is ECNL Regional League (ECNL RL) vs. ECNL National?",
    a: "ECNL Regional League (NW Conference) sits directly beneath ECNL National, offering strong regional competition across Washington and Oregon clubs with fewer long-haul flights while providing a direct pathway and showcase access for high-school-age players.",
  },
  {
    q: "Which league is best for a U10–U12 player in Washington?",
    a: "National platforms (MLS NEXT and ECNL) start at U13. For U9–U12 players, families choose between local RCL, WPL, or club-internal pre-ECNL/pre-MLS NEXT pools — prioritizing coaching quality, ball touches, healthy team environment, and reasonable weeknight commute.",
  },
];

const LEAGUE_TIERS = [
  {
    name: "MLS NEXT (Homegrown & Academy Div.)",
    genders: "Boys (U13–U19)",
    travel: "Regional (WA/OR/CA) + 2–3 national flights/year",
    hsRules: "Homegrown tier generally restricts HS soccer; Academy Division is more flexible (verify with club)",
    bestFit: "Top boys players aiming for MLS academy pathways or D1 college recruiting with heavy year-round commitment",
  },
  {
    name: "ECNL National (Boys & Girls)",
    genders: "Girls & Boys (U13–U19)",
    travel: "PNW + Northern CA conference games + 1–2 national showcases",
    hsRules: "Permits WIAA high school soccer in Washington",
    bestFit: "High-level girls and boys seeking premier regional/national competition while still playing high school soccer",
  },
  {
    name: "ECNL Regional League (ECNL RL) / Girls Academy (GA)",
    genders: "Girls & Boys (U13–U19)",
    travel: "Mostly WA/OR regional driving + 1–2 regional showcases",
    hsRules: "Permits WIAA high school soccer",
    bestFit: "Strong competitive players wanting structured regional competition and showcase visibility without full national flight schedules",
  },
  {
    name: "RCL (Washington Youth Soccer Regional Club League)",
    genders: "Girls & Boys (U9–U19)",
    travel: "Statewide Washington (Divisions 1–6 by skill)",
    hsRules: "Scheduled around WIAA high school seasons",
    bestFit: "The broadest statewide pyramid in WA — strong option for U9–U12 development and competitive multi-tier high school play",
  },
  {
    name: "WPL (Washington Premier League)",
    genders: "Girls & Boys (U9–U19)",
    travel: "Statewide Washington (Super League, Classic, Copa)",
    hsRules: "Scheduled around WIAA high school seasons",
    bestFit: "Competitive US Club Soccer pathway across Puget Sound, North Sound, and Eastern WA with flexible division tiers",
  },
];

export default function LeagueExplainerGuidePage() {
  const leagues = getAllLeagues();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Parent Guides", item: "https://pnwsoccer.ai/guides" },
          {
            "@type": "ListItem",
            position: 3,
            name: "ECNL vs MLS NEXT vs RCL vs WPL",
            item: "https://pnwsoccer.ai/guides/ecnl-vs-mls-next-vs-rcl",
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/guides" className="text-xs font-semibold text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> All Parent Guides
        </Link>
        <PageShareBar path="/guides/ecnl-vs-mls-next-vs-rcl" title="ECNL vs. MLS NEXT vs. RCL vs. WPL (WA Guide)" campaign="guide_leagues" compact />
      </div>

      <section className="glass-panel pitch-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-emerald-500/25 space-y-3">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5" /> 2026–27 Washington League Explainer
        </div>
        <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white leading-[0.95]">
          ECNL VS. MLS NEXT VS. RCL VS. WPL IN WASHINGTON
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Youth soccer acronyms in the Pacific Northwest can be overwhelming. Here is a strictly neutral, side-by-side
          breakdown of how Washington&rsquo;s competitive leagues actually compare on travel, high school eligibility,
          and age cutoffs.
        </p>
      </section>

      {/* Live Tracked League Snapshot */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {leagues.map((l) => (
          <Link
            key={l.slug}
            href={`/leagues?league=${l.slug}`}
            className="glass-panel rounded-xl p-3.5 hover:border-emerald-500/45 transition"
          >
            <div className="text-xs font-bold text-emerald-300 uppercase">{l.short_name}</div>
            <div className="font-display italic font-extrabold text-2xl text-white tabular-nums mt-0.5">
              {l.team_count} <span className="text-xs font-sans font-normal text-slate-400">teams</span>
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">{l.match_count.toLocaleString()} live games →</div>
          </Link>
        ))}
      </div>

      {/* Comparison Cards */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
          SIDE-BY-SIDE PATHWAY BREAKDOWN
        </h2>
        <div className="space-y-3">
          {LEAGUE_TIERS.map((tier) => (
            <div key={tier.name} className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-white text-base">{tier.name}</h3>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {tier.genders}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-slate-300 pt-1">
                <div>
                  <strong className="text-slate-400 uppercase text-[10px] block">Travel Load</strong>
                  {tier.travel}
                </div>
                <div>
                  <strong className="text-slate-400 uppercase text-[10px] block">High School Soccer</strong>
                  {tier.hsRules}
                </div>
                <div>
                  <strong className="text-slate-400 uppercase text-[10px] block">Typical Fit</strong>
                  {tier.bestFit}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Neutrality & Next Links */}
      <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-100/90">
        <div className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Ready to compare actual Washington clubs side-by-side by league ladder and commute distance?
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/tryouts/compare" className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition">
            Compare WA Clubs →
          </Link>
          <Link href="/guides/cost-guide" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-semibold hover:border-cyan-400/50 transition">
            See Cost Guide →
          </Link>
        </div>
      </div>

      {/* Visible FAQ */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-emerald-400" /> FREQUENTLY ASKED QUESTIONS
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5">
              <h3 className="font-bold text-white text-sm">{item.q}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
