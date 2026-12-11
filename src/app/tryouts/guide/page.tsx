import { ClipboardCheck, ShieldCheck } from "lucide-react";
import { TryoutsSubnav } from "@/components/TryoutsSubnav";
import { ParentGuideClient } from "@/components/ParentGuideClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Parent Guide to Comparing WA Youth Soccer Clubs (Preference Checklist)",
  description:
    "Interactive, strictly neutral Washington youth soccer club evaluation guide: choose your family's priorities to generate a custom 'Look For -> Ask About -> Watch Out For' checklist and true all-in cost worksheet.",
  alternates: { canonical: "/tryouts/guide" },
};

export default function ParentGuidePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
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
    </div>
  );
}
