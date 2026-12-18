import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, DollarSign, HelpCircle, Scale } from "lucide-react";
import { getTryoutDirectory } from "@/lib/tryouts";
import { PageShareBar } from "@/components/PageShareBar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Washington Youth Soccer Cost Guide (2026–27) — True All-In Club Fees & Budgets",
  description:
    "Transparent 2026–27 Washington youth soccer cost guide: compare base registration dues, uniform kits, tournament fees, coach travel splits, all-inclusive vs. team-budget clubs, and financial aid.",
  alternates: { canonical: "/guides/cost-guide" },
  openGraph: {
    title: "Washington Youth Soccer Cost Guide (2026–27) | PNW Soccer",
    description:
      "True all-in annual costs for Washington youth soccer clubs across Rec, RCL/WPL Select, and ECNL/MLS NEXT — plus financial aid timelines.",
    url: "https://pnwsoccer.ai/guides/cost-guide",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "WA Youth Soccer Cost Guide" }],
  },
};

const COST_TIERS = [
  {
    tier: "Community / Recreational Soccer",
    annualRange: "$150 – $400 / year",
    includes: "Fall season league registration, basic jersey, volunteer parent coaching, local city fields",
    watchOut: "Spring season, cleats, shin guards, and optional summer skills camps are billed separately.",
  },
  {
    tier: "Statewide Competitive (RCL / WPL Select)",
    annualRange: "$1,800 – $3,600 / year",
    includes: "Licensed coach, 2–3x/week turf training, fall/spring league play, 2–4 regional PNW tournaments",
    watchOut: "Check whether tournament entries, referee fees, winter indoor, and uniform kits ($250–$450 on 2-year cycles) are bundled or billed via a separate team budget.",
  },
  {
    tier: "National Platforms (ECNL / ECNL RL / MLS NEXT / GA)",
    annualRange: "$3,500 – $7,500+ / year (incl. travel)",
    includes: "Higher weekly training volume, video/HUDL or Veo tools, regional conference travel + 1–3 out-of-state showcases",
    watchOut: "Family flights, hotels, rental cars, and shared coach travel/per-diem splits often match or exceed base club dues.",
  },
];

const FAQ_ITEMS = [
  {
    q: "What is the difference between all-inclusive club fees and base dues + team fees?",
    a: "An all-inclusive club fee rolls league registration, coaching, field rentals, and a set number of tournaments into one upfront number. A base-dues model advertises a lower headline fee, then adds separate team-level assessments during the season for tournaments, State Cup, coach travel, and winter indoor leagues.",
  },
  {
    q: "When do Washington soccer clubs accept financial aid or scholarship applications?",
    a: "Most WA clubs require financial aid applications right around tryout registration (April–May) or within days of roster acceptance. Almost every major non-profit club in Washington offers need-based aid, payment plans, and multi-sibling discounts — ask before signing a roster contract.",
  },
  {
    q: "How often do families have to buy new club uniform kits?",
    a: "Most Washington clubs operate on a 2-year uniform cycle (home/away jerseys, shorts, socks, training tops, warmups, and backpack), typically costing $250–$450 in cycle-change years.",
  },
  {
    q: "Are Washington youth soccer club fees refundable if a player leaves mid-year?",
    a: "Generally no. Competitive roster spots are full-year financial commitments (June–May), though most clubs offer optional third-party registration insurance for season-ending injuries or relocation.",
  },
];

export default function CostGuidePage() {
  const clubs = getTryoutDirectory();
  const allInclusiveCount = clubs.filter((c) => c.profile.feeModel === "all_inclusive").length;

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
          { "@type": "ListItem", position: 3, name: "WA Soccer Cost Guide", item: "https://pnwsoccer.ai/guides/cost-guide" },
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
        <PageShareBar path="/guides/cost-guide" title="Washington Youth Soccer Cost Guide (2026–27)" campaign="guide_cost" compact />
      </div>

      <section className="glass-panel pitch-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-cyan-500/25 space-y-3">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-bold uppercase tracking-wider">
          <DollarSign className="w-3.5 h-3.5" /> 2026–27 Family Budget Worksheet
        </div>
        <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white leading-[0.95]">
          WASHINGTON YOUTH SOCCER COST GUIDE
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Headline registration numbers rarely tell the full story. Here is what Washington families typically budget
          across Rec, RCL/WPL Select, and ECNL/MLS NEXT — plus the hidden line items to ask about at tryouts.
          Out of <strong className="text-white">{clubs.length} tracked WA clubs</strong>,{" "}
          <strong className="text-emerald-300">{allInclusiveCount}</strong> publish all-inclusive fee structures.
        </p>
      </section>

      <section className="space-y-3.5">
        {COST_TIERS.map((c) => (
          <div key={c.tier} className="glass-panel rounded-2xl p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display italic font-extrabold text-2xl text-white">{c.tier}</h2>
              <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-bold text-sm tabular-nums">
                {c.annualRange}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <strong className="text-white">Typically includes:</strong> {c.includes}
            </p>
            <p className="text-xs sm:text-sm text-amber-200/90 leading-relaxed">
              <strong className="text-amber-300">Ask about:</strong> {c.watchOut}
            </p>
          </div>
        ))}
      </section>

      <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-emerald-500/25">
        <div className="space-y-1">
          <div className="font-bold text-white text-sm flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-emerald-400" /> Compare Published Club Fee Pages Directly
          </div>
          <p className="text-xs text-slate-400">
            Every club card on our Tryout Hub links straight to the club&rsquo;s official published fees &amp; financial aid page.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link href="/tryouts" className="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition">
            Open Tryout Hub →
          </Link>
          <Link href="/tryouts/guide" className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-semibold text-xs hover:border-cyan-400/50 transition">
            Parent Checklist →
          </Link>
        </div>
      </div>

      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-cyan-400" /> COST &amp; FINANCIAL AID FAQ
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
