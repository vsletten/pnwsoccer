import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Info,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { ELITE_PROGRAMS, SHOWCASE_EVENTS_2026_27, WA_PYRAMID_TIERS } from "@/lib/programs";
import { PathwayMapSection, SeasonCycleDiagram } from "@/components/PathwaysDiagrams";
import { ProgramsClient } from "@/components/ProgramsClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "WA Elite Pathways: WYS EPD, WPL Academy & National Showcases",
  description:
    "Guide to Washington youth soccer elite selection programs — WYS Elite Player Development (EPD / ODP), WPL Academy (US Club PDP & id2), and the 2026–27 national showcase calendar.",
  alternates: { canonical: "/programs" },
};

export default function ProgramsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero */}
      <section className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/35 text-violet-300 text-xs font-bold uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5" />
          State Selection · ID Programs · National Showcases
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          WA ELITE SELECTION &amp;{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
            PATHWAYS HUB
          </span>
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Beyond weekly club league play, Washington&rsquo;s top players compete in supplemental state &amp; regional
          selection programs — <strong className="text-white">WYS EPD (ODP)</strong> and{" "}
          <strong className="text-white">WPL Academy (US Club PDP / id2)</strong> — plus national showcases like{" "}
          <strong className="text-white">MLS NEXT Fest</strong>,{" "}
          <strong className="text-white">ODP Far West Championships</strong>, and the{" "}
          <strong className="text-emerald-300">2027 ECNL Boys National Playoffs in Seattle</strong>.
        </p>

        {/* Privacy + Age Matrix Quick Callout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-100/90">
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-200">2026–27 Age-Matrix Heads-Up:</strong> While standard club leagues
              transitioned to the Aug 1–Jul 31 school-year cutoff, <strong className="text-white">WYS EPD</strong>{" "}
              continues operating on a <strong className="text-white">calendar birth-year</strong> structure (e.g.
              2009–2015 pools).
            </div>
          </div>
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-100/90">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-200">Youth Privacy Guarantee:</strong> PNW Soccer tracks programs,
              training cadences, tryout windows, and showcase calendars only — we never scrape or publish player names
              or youth rosters.
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Pathway Architecture & Age-Cutoff Diagrams */}
      <PathwayMapSection />

      {/* Deep-Dive Program Cards: WYS EPD & WPL Academy */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {ELITE_PROGRAMS.map((prog) => {
          const isEmerald = prog.accent === "emerald";
          return (
            <div
              key={prog.slug}
              id={prog.slug}
              className={`glass-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 relative overflow-hidden ${
                isEmerald ? "border-emerald-500/30" : "border-violet-500/30"
              }`}
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 ${
                  isEmerald
                    ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
                    : "bg-gradient-to-r from-violet-500 to-cyan-400"
                }`}
              />

              <div className="space-y-4">
                <div>
                  <div
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                      isEmerald ? "text-emerald-400" : "text-violet-300"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {prog.sanctioning}
                  </div>
                  <h2 className="font-display italic font-extrabold text-3xl text-white mt-1">{prog.name}</h2>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{prog.tagline}</p>
                </div>

                {/* Structured Fact Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-cyan-400" /> Training Cadence
                    </div>
                    <div className="text-slate-200 font-medium mt-1">{prog.cadence}</div>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                      <Users className="w-3 h-3 text-emerald-400" /> Age Structure
                    </div>
                    <div className="text-slate-200 font-medium mt-1">{prog.ageMatrix}</div>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Tryouts / Selection
                    </div>
                    <div className="text-slate-200 font-medium mt-1">{prog.tryoutWindow}</div>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Flagship Competition
                    </div>
                    <div className="text-slate-200 font-medium mt-1">{prog.regionalEvents}</div>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-slate-300">
                  {prog.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${isEmerald ? "text-emerald-400" : "text-violet-400"}`}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2.5">
                <a
                  href={prog.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                    isEmerald
                      ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                      : "bg-violet-500 text-white hover:bg-violet-400"
                  }`}
                >
                  Official {prog.shortName} Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {prog.secondaryUrl && (
                  <a
                    href={prog.secondaryUrl.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs font-semibold transition"
                  >
                    {prog.secondaryUrl.label} <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* 2026–27 Annual Rhythm Swimlane Diagram */}
      <SeasonCycleDiagram events={SHOWCASE_EVENTS_2026_27} />

      {/* Interactive 2026–27 Showcase & ID Calendar */}
      <ProgramsClient events={SHOWCASE_EVENTS_2026_27} />

      {/* Washington Youth Soccer Pyramid Explainer */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
              HOW WASHINGTON&rsquo;S YOUTH SOCCER PYRAMID CONNECTS
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              A quick cheat-sheet for families navigating club leagues alongside supplemental state selection programs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/tryouts" className="text-xs font-semibold text-cyan-300 hover:underline inline-flex items-center gap-1">
              WA Tryout Hub &amp; Club Compare <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/leagues" className="text-xs font-semibold text-emerald-400 hover:underline inline-flex items-center gap-1">
              Explore Live League Standings <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          {WA_PYRAMID_TIERS.map((group) => (
            <div key={group.tier} className="space-y-2">
              <div
                className={`text-xs font-bold uppercase tracking-wider ${
                  group.accent === "emerald"
                    ? "text-emerald-400"
                    : group.accent === "cyan"
                      ? "text-cyan-400"
                      : "text-violet-300"
                }`}
              >
                {group.tier}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {group.items.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-emerald-500/40 p-4 transition group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white text-sm group-hover:text-emerald-300 transition">
                        {item.name}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 shrink-0" />
                    </div>
                    <div className="text-[11px] font-semibold text-cyan-300/90 mt-0.5">{item.scope}</div>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
