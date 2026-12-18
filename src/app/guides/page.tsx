import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, DollarSign, Layers, Trophy } from "lucide-react";

export const metadata: Metadata = {
  title: "Washington Youth Soccer Parent Guides (Leagues, Costs, Tryouts & State Cup)",
  description:
    "Plain-English, strictly neutral parent guides to Washington & Pacific Northwest youth soccer: ECNL vs. MLS NEXT vs. RCL vs. WPL, true all-in club costs, WA State Cup qualifying, and tryout checklists.",
  alternates: { canonical: "/guides" },
};

const GUIDES = [
  {
    href: "/guides/ecnl-vs-mls-next-vs-rcl",
    badge: "League Explainer",
    title: "ECNL vs. MLS NEXT vs. RCL vs. WPL in Washington",
    description:
      "Plain-English comparison of every competitive youth soccer tier in Washington: boys & girls pathways, travel commitment, high school soccer eligibility, and live WA club counts.",
    icon: Layers,
    tone: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  {
    href: "/guides/cost-guide",
    badge: "Budget & Fees",
    title: "Washington Youth Soccer Cost Guide (2026–27)",
    description:
      "What competitive club soccer actually costs in Washington once you add registration dues, uniform kits, tournaments, travel splits, and winter turf — plus financial aid timelines.",
    icon: DollarSign,
    tone: "text-cyan-300 border-cyan-500/30 bg-cyan-500/10",
  },
  {
    href: "/guides/wa-state-cup",
    badge: "Championships",
    title: "WA State Cup & National Qualifying Guide",
    description:
      "How WYS Washington State Championships, Presidents Cup, Founders Cup, ECNL Playoffs, and MLS NEXT Cup work — with Starfire dates and tournament links.",
    icon: Trophy,
    tone: "text-amber-300 border-amber-500/30 bg-amber-500/10",
  },
  {
    href: "/tryouts/guide",
    badge: "Interactive Tool",
    title: "Parent Club Decision Checklist & Tryout Timeline",
    description:
      "Pick your family's top priorities (development, commute, budget, multi-sport balance) to build a custom printable tryout checklist and question sheet.",
    icon: ClipboardCheck,
    tone: "text-violet-300 border-violet-500/30 bg-violet-500/10",
  },
];

export default function GuidesIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Washington Youth Soccer Parent Guides",
        itemListElement: GUIDES.map((g, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Article",
            name: g.title,
            url: `https://pnwsoccer.ai${g.href}`,
            description: g.description,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Parent Guides", item: "https://pnwsoccer.ai/guides" },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="glass-panel pitch-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400" />
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" /> Washington Youth Soccer 101 · Strictly Neutral
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
            PNW SOCCER{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
              PARENT GUIDES
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Clear, no-hype answers to the questions every Washington soccer family runs into — from decoding MLS NEXT,
            ECNL, RCL, and WPL to budgeting for a full season and navigating May tryouts and WYS State Cups.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GUIDES.map((guide) => {
          const Icon = guide.icon;
          return (
            <Link
              key={guide.href}
              href={guide.href}
              className="glass-panel rounded-2xl p-6 border-slate-800 hover:border-emerald-500/45 transition flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${guide.tone}`}>
                    <Icon className="w-3.5 h-3.5" />
                    {guide.badge}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-300 group-hover:translate-x-0.5 transition" />
                </div>
                <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white group-hover:text-emerald-300 transition leading-tight">
                  {guide.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">{guide.description}</p>
              </div>
              <div className="text-xs font-bold text-emerald-400">Read Guide →</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
