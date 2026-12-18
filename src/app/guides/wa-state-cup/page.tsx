import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar, HelpCircle, Star, Trophy } from "lucide-react";
import { getAllTournaments } from "@/lib/tournaments";
import { PageShareBar } from "@/components/PageShareBar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "WA State Cup & National Qualifying Guide (2026–27) — WYS Championships, Presidents & Founders Cup",
  description:
    "How Washington Youth Soccer State Cup works: Washington State Championships, Presidents Cup, Founders Cup, Recreational Cup, ECNL Playoffs, and MLS NEXT Cup — dates, Starfire finals, and qualifying paths.",
  alternates: { canonical: "/guides/wa-state-cup" },
  openGraph: {
    title: "WA State Cup & Qualifying Guide (2026–27) | PNW Soccer",
    description:
      "Plain-English guide to Washington Youth Soccer State Championships, Presidents Cup, Founders Cup, and national playoff paths.",
    url: "https://pnwsoccer.ai/guides/wa-state-cup",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "WA State Cup Qualifying Guide" }],
  },
};

const FAQ_ITEMS = [
  {
    q: "What is the difference between Washington State Championships, Presidents Cup, and Founders Cup?",
    a: "Washington Youth Soccer runs three competitive State Cup tiers: Washington State Championships (top tier; winners advance to USYS Far West Regionals), Presidents Cup (mid-high competitive tier; winners advance to Far West Presidents Cup), and Founders Cup (select/developmental competitive tier crowning statewide WA champions).",
  },
  {
    q: "Where are Washington State Cup semifinals and finals played?",
    a: "Early group-stage and knockout rounds are played across host complexes throughout Washington, while most WYS State Cup championship semifinals and finals converge at Starfire Sports Complex in Tukwila.",
  },
  {
    q: "How do ECNL and MLS NEXT teams qualify for national playoffs?",
    a: "ECNL teams qualify through their Northwest Conference table finish (points-per-match standings) for the ECNL National Playoffs in June. MLS NEXT teams qualify through league standings and MLS NEXT Flex/Fest performances for MLS NEXT Cup.",
  },
  {
    q: "Do high school boys and girls play WA State Cup at different times of year?",
    a: "Yes. Because Washington WIAA high school girls play in the fall and high school boys play in the spring, WYS schedules Boys High School State Cup in winter (Jan–Feb) and Girls High School / U12–U14 State Cups in late winter through spring (Feb–May).",
  },
];

export default function WaStateCupGuidePage() {
  const stateCups = getAllTournaments().filter(
    (t) => /state|president|founder|championship|cup/i.test(`${t.name} ${t.sanctioning}`) && /wys|state/i.test(`${t.name} ${t.sanctioning}`)
  );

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
          { "@type": "ListItem", position: 3, name: "WA State Cup Guide", item: "https://pnwsoccer.ai/guides/wa-state-cup" },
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
        <PageShareBar path="/guides/wa-state-cup" title="WA State Cup & National Qualifying Guide" campaign="guide_state_cup" compact />
      </div>

      <section className="glass-panel pitch-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-amber-500/25 space-y-3">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <Trophy className="w-3.5 h-3.5" /> Road to Starfire &amp; National Playoffs
        </div>
        <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white leading-[0.95]">
          WA STATE CUP &amp; QUALIFYING GUIDE
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          How Washington Youth Soccer&rsquo;s State Cup tiers (Championship, Presidents, Founders, and Rec Cup) work —
          plus how ECNL and MLS NEXT squads qualify for June national playoffs.
        </p>
      </section>

      {/* Tracked WA State Cup Events */}
      {stateCups.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white">
              2026–27 TRACKED WA STATE CUP EVENTS
            </h2>
            <Link href="/venues/starfire" className="text-xs font-bold text-amber-300 hover:underline inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5" /> Starfire Complex Guide →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {stateCups.map((t) => (
              <Link
                key={t.slug}
                href={`/tournaments/${t.slug}`}
                className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-amber-400/45 p-4 transition group"
              >
                <div className="text-xs font-bold text-cyan-300 inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {t.start_date} – {t.end_date}
                </div>
                <h3 className="font-bold text-white text-base group-hover:text-amber-300 transition mt-1">{t.name}</h3>
                <div className="text-xs text-slate-400 mt-0.5">
                  {t.venue_name} ({t.city}) · {t.age_groups}
                </div>
                <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{t.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Pathways Cross-Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <Link href="/leagues" className="glass-panel rounded-xl p-4 hover:border-emerald-400/45 transition">
          <div className="font-bold text-emerald-300">Live PPM Standings →</div>
          <p className="text-slate-400 mt-1">Track live MLS NEXT, ECNL, and RCL division tables and qualifying races.</p>
        </Link>
        <Link href="/programs" className="glass-panel rounded-xl p-4 hover:border-cyan-400/45 transition">
          <div className="font-bold text-cyan-300">Elite Pathways (EPD / WPL) →</div>
          <p className="text-slate-400 mt-1">Explore WYS EPD (ODP), WPL Academy, and national showcase calendars.</p>
        </Link>
        <Link href="/tournaments" className="glass-panel rounded-xl p-4 hover:border-amber-400/45 transition">
          <div className="font-bold text-amber-300">Full Tournament Calendar →</div>
          <p className="text-slate-400 mt-1">Browse all 2026–27 WA club cups and college showcases.</p>
        </Link>
      </div>

      {/* Visible FAQ */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-400" /> STATE CUP &amp; QUALIFYING FAQ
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
