import { ClipboardCheck, HelpCircle, ShieldCheck } from "lucide-react";
import { TryoutsSubnav } from "@/components/TryoutsSubnav";
import { ParentGuideClient } from "@/components/ParentGuideClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Parent Guide to Comparing WA Youth Soccer Clubs (Preference Checklist)",
  description:
    "Interactive, strictly neutral Washington youth soccer club evaluation guide: choose your family's priorities to generate a custom 'Look For -> Ask About -> Watch Out For' checklist and true all-in cost worksheet.",
  alternates: { canonical: "/tryouts/guide" },
};

const FAQ_ITEMS = [
  {
    q: "What is the difference between MLS NEXT, ECNL, RCL, and WPL in Washington youth soccer?",
    a: "MLS NEXT (boys) and ECNL / ECNL Regional League (boys and girls) are national travel platforms with Pacific Northwest conferences. RCL (Regional Club League, Washington Youth Soccer) and WPL (Washington Premier League) are Washington's primary statewide competitive club leagues, spanning premier through select divisions across Puget Sound and Eastern WA.",
  },
  {
    q: "When do Washington youth soccer tryouts take place?",
    a: "Most Washington competitive clubs hold main U9–U14 tryouts in May (with pre-registration opening in March–April). High-school-age (U15–U19) teams often run winter or late-spring tryout windows around the WIAA high school soccer seasons.",
  },
  {
    q: "How do youth soccer age groups work for the 2026–27 season?",
    a: "US Soccer, US Youth Soccer, and major national leagues transitioned to an August 1–July 31 school-year age-group cutoff for the 2026–27 seasonal year, aligning most teams closer to school grade cohorts rather than calendar birth years.",
  },
  {
    q: "What costs should parents ask about beyond base club registration dues?",
    a: "Compare true all-in annual cost across clubs: base registration dues, uniform kit cycles, tournament entry fees, coach travel/per-diem splits, winter turf/indoor fees, optional summer camps, and financial aid or scholarship deadlines.",
  },
];

export default function ParentGuidePage() {
  const guideJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Tryout Hub", item: "https://pnwsoccer.ai/tryouts" },
          { "@type": "ListItem", position: 3, name: "Parent Guide", item: "https://pnwsoccer.ai/tryouts/guide" },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd) }}
      />
      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/35 text-violet-300 text-xs font-bold uppercase tracking-wider">
          <ClipboardCheck className="w-3.5 h-3.5" />
          Neutral Framework · Interactive Checklists · Printable Field Sheet
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          PARENT CLUB{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
            DECISION GUIDE
          </span>
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          There is no single &ldquo;best&rdquo; soccer club in Washington — only the best fit for{" "}
          <strong className="text-white">your child&rsquo;s goals, commute, budget, and stage of development</strong>.
          Pick what matters most to your family below to build a custom{" "}
          <strong className="text-emerald-300">&ldquo;If you want X → Look for Y → Ask Z&rdquo;</strong> checklist you
          can copy or print for tryouts.
        </p>

        <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-100/90">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-200">Zero Editorializing, Zero Paid Placements:</strong> PNW Soccer does
            not endorse, rank, or review individual clubs or coaches. Every club profile links directly to the
            club&rsquo;s own published coaching bios and fee documents so families can evaluate fit firsthand.
          </div>
        </div>
      </section>

      <TryoutsSubnav />

      <ParentGuideClient />

      {/* Frequently Asked Questions (matches FAQPage JSON-LD) */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" /> Common Parent Questions
          </div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
            WASHINGTON YOUTH SOCCER FAQ
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5">
              <h3 className="font-bold text-white text-sm leading-snug">{item.q}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
