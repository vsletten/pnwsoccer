"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckSquare,
  ClipboardCheck,
  Copy,
  DollarSign,
  Eye,
  HelpCircle,
  Layers,
  Printer,
  RotateCcw,
  Scale,
  Sparkles,
  Square,
} from "lucide-react";
import {
  ALL_IN_COST_ITEMS,
  PARENT_PRIORITIES,
  TRYOUT_TIMELINE_STEPS,
  type ParentPriorityDef,
} from "@/lib/tryouts-shared";

const CHECKLIST_STORAGE_KEY = "pnw-soccer-parent-checklist-v1";

const ACCENT_STYLES: Record<
  ParentPriorityDef["accent"],
  { pillActive: string; border: string; badge: string; bar: string }
> = {
  emerald: {
    pillActive: "bg-emerald-500/20 border-emerald-400/60 text-emerald-200 ring-1 ring-emerald-400/30",
    border: "border-emerald-500/35",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
    bar: "from-emerald-500 to-cyan-400",
  },
  cyan: {
    pillActive: "bg-cyan-500/20 border-cyan-400/60 text-cyan-200 ring-1 ring-cyan-400/30",
    border: "border-cyan-500/35",
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
    bar: "from-cyan-500 to-sky-400",
  },
  amber: {
    pillActive: "bg-amber-500/20 border-amber-400/60 text-amber-200 ring-1 ring-amber-400/30",
    border: "border-amber-500/35",
    badge: "bg-amber-500/15 text-amber-200 border-amber-400/35",
    bar: "from-amber-500 to-orange-400",
  },
  violet: {
    pillActive: "bg-violet-500/20 border-violet-400/60 text-violet-200 ring-1 ring-violet-400/30",
    border: "border-violet-500/35",
    badge: "bg-violet-500/15 text-violet-200 border-violet-400/35",
    bar: "from-violet-500 to-fuchsia-400",
  },
  rose: {
    pillActive: "bg-rose-500/20 border-rose-400/60 text-rose-200 ring-1 ring-rose-400/30",
    border: "border-rose-500/35",
    badge: "bg-rose-500/15 text-rose-200 border-rose-400/35",
    bar: "from-rose-500 to-amber-400",
  },
  sky: {
    pillActive: "bg-sky-500/20 border-sky-400/60 text-sky-200 ring-1 ring-sky-400/30",
    border: "border-sky-500/35",
    badge: "bg-sky-500/15 text-sky-200 border-sky-400/35",
    bar: "from-sky-500 to-emerald-400",
  },
};

export function ParentGuideClient() {
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([
    "development-playing-time",
    "commute-multisport",
    "budget-transparency",
  ]);
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [copiedText, setCopiedText] = useState(false);

  // Hydrate saved checklist progress from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.checked)) {
        setCheckedKeys(parsed.checked.filter((x: unknown) => typeof x === "string"));
      }
      if (Array.isArray(parsed?.priorities) && parsed.priorities.length > 0) {
        setSelectedPriorities(parsed.priorities.filter((x: unknown) => typeof x === "string"));
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  function persistState(priorities: string[], checked: string[]) {
    try {
      window.localStorage.setItem(
        CHECKLIST_STORAGE_KEY,
        JSON.stringify({ priorities, checked })
      );
    } catch {
      // ignore
    }
  }

  function togglePriority(id: string) {
    setSelectedPriorities((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      persistState(next, checkedKeys);
      return next;
    });
  }

  function selectAllPriorities() {
    const all = PARENT_PRIORITIES.map((p) => p.id);
    setSelectedPriorities(all);
    persistState(all, checkedKeys);
  }

  function toggleCheck(key: string) {
    setCheckedKeys((prev) => {
      const next = prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key];
      persistState(selectedPriorities, next);
      return next;
    });
  }

  function resetChecks() {
    setCheckedKeys([]);
    persistState(selectedPriorities, []);
  }

  const activeGuides = useMemo(
    () => PARENT_PRIORITIES.filter((p) => selectedPriorities.includes(p.id)),
    [selectedPriorities]
  );

  const totalQuestionsCount = useMemo(
    () => activeGuides.reduce((s, g) => s + g.askClub.length, 0),
    [activeGuides]
  );

  const checkedQuestionsCount = useMemo(() => {
    let count = 0;
    for (const g of activeGuides) {
      g.askClub.forEach((_, idx) => {
        if (checkedKeys.includes(`ask:${g.id}:${idx}`)) count += 1;
      });
    }
    return count;
  }, [activeGuides, checkedKeys]);

  const checkedCostsCount = useMemo(
    () => ALL_IN_COST_ITEMS.filter((item) => checkedKeys.includes(`cost:${item.id}`)).length,
    [checkedKeys]
  );

  async function handleCopyQuestions() {
    const lines: string[] = [
      "PNW Soccer — Custom Club Tryout Evaluation Checklist (pnwsoccer.ai/tryouts/guide)",
      "",
    ];

    for (const g of activeGuides) {
      lines.push(`=== ${g.shortTitle.toUpperCase()} ===`);
      lines.push(`${g.wantStatement}:`);
      lines.push("LOOK FOR:");
      g.lookFor.forEach((item) => lines.push(`  • ${item}`));
      lines.push("QUESTIONS TO ASK THE CLUB / COACH:");
      g.askClub.forEach((q, idx) => {
        const done = checkedKeys.includes(`ask:${g.id}:${idx}`) ? "[x]" : "[ ]";
        lines.push(`  ${done} ${q}`);
      });
      lines.push("WATCH OUT FOR:");
      g.watchOutFor.forEach((w) => lines.push(`  ! ${w}`));
      lines.push("");
    }

    lines.push("=== TRUE ALL-IN COST LINE ITEMS TO CONFIRM ===");
    ALL_IN_COST_ITEMS.forEach((item) => {
      const done = checkedKeys.includes(`cost:${item.id}`) ? "[x]" : "[ ]";
      lines.push(`  ${done} ${item.label} (${item.typicalWaRange}) — ${item.tip}`);
    });

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2400);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-8">
      {/* Step 1: Interactive Priority Selector */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" /> Step 1 · Personalize Your Checklist
            </div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
              WHAT MATTERS MOST FOR YOUR PLAYER THIS YEAR?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Toggle the priorities that fit your family right now. Your checklist below updates automatically — and
              your checkmarks save right in this browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={selectAllPriorities}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-700 hover:border-slate-500 hover:text-white transition cursor-pointer"
            >
              Show All 6
            </button>
            <button
              type="button"
              onClick={handleCopyQuestions}
              disabled={activeGuides.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-40 transition cursor-pointer"
            >
              {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedText ? "Checklist Copied!" : "Copy Checklist"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 transition cursor-pointer print:hidden"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Sheet
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PARENT_PRIORITIES.map((p) => {
            const active = selectedPriorities.includes(p.id);
            const styles = ACCENT_STYLES[p.accent];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePriority(p.id)}
                className={`text-left rounded-2xl p-3.5 border transition cursor-pointer flex items-start gap-3 ${
                  active
                    ? styles.pillActive
                    : "bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {active ? (
                    <CheckSquare className="w-4.5 h-4.5 text-current" />
                  ) : (
                    <Square className="w-4.5 h-4.5 text-slate-500" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-snug">{p.shortTitle}</div>
                  <div className="text-[11px] opacity-80 mt-0.5 leading-snug">{p.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Progress strip */}
        {activeGuides.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
            <div>
              Active focus areas: <strong className="text-white">{activeGuides.length}</strong> · Questions asked:{" "}
              <strong className="text-emerald-300 tabular-nums">
                {checkedQuestionsCount}/{totalQuestionsCount}
              </strong>{" "}
              · Cost items verified:{" "}
              <strong className="text-cyan-300 tabular-nums">
                {checkedCostsCount}/{ALL_IN_COST_ITEMS.length}
              </strong>
            </div>
            {checkedKeys.length > 0 && (
              <button
                type="button"
                onClick={resetChecks}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset checkmarks
              </button>
            )}
          </div>
        )}
      </section>

      {/* Step 2: Tailored "If You Want X -> Look For Y -> Ask Z" Cards */}
      {activeGuides.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center space-y-2">
          <ClipboardCheck className="w-8 h-8 text-emerald-400 mx-auto" />
          <div className="text-base font-bold text-white">Select at least one family priority above</div>
          <p className="text-xs text-slate-400">
            Your custom &ldquo;Look For → Ask About → Watch Out For&rdquo; checklist will appear here.
          </p>
        </div>
      ) : (
        <section className="space-y-5">
          {activeGuides.map((g) => {
            const styles = ACCENT_STYLES[g.accent];
            return (
              <article
                key={g.id}
                className={`glass-panel rounded-2xl p-5 sm:p-6 relative overflow-hidden ${styles.border}`}
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${styles.bar}`} />

                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${styles.badge}`}
                      >
                        {g.shortTitle}
                      </span>
                      <h3 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-1.5 leading-tight">
                        {g.wantStatement}…
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Column 1: Look For (Y) */}
                    <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                        <Eye className="w-4 h-4" />
                        Then Look For
                      </div>
                      <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                        {g.lookFor.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Column 2: Ask the Club / Coach (Z) — interactive checklist */}
                    <div className="rounded-xl bg-slate-900/80 border border-cyan-500/25 p-4 space-y-2.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4" />
                        Ask the Club / Coach (Tap to Check)
                      </div>
                      <ul className="space-y-2 text-xs leading-relaxed">
                        {g.askClub.map((q, idx) => {
                          const key = `ask:${g.id}:${idx}`;
                          const done = checkedKeys.includes(key);
                          return (
                            <li key={key}>
                              <button
                                type="button"
                                onClick={() => toggleCheck(key)}
                                className={`w-full text-left flex items-start gap-2 rounded-lg p-1.5 -m-1.5 transition cursor-pointer ${
                                  done
                                    ? "text-slate-500 line-through"
                                    : "text-slate-100 hover:bg-slate-800/60"
                                }`}
                              >
                                {done ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                ) : (
                                  <Square className="w-4 h-4 text-cyan-400/80 shrink-0 mt-0.5" />
                                )}
                                <span>{q}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Column 3: Watch Out For */}
                    <div className="rounded-xl bg-slate-900/80 border border-amber-500/25 p-4 space-y-2.5 flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4" />
                          Watch Out For
                        </div>
                        <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                          {g.watchOutFor.map((w, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {g.relevantFilters && (
                        <div className="mt-3 pt-2.5 border-t border-slate-800 text-[11px] text-cyan-200/90">
                          <strong>Tip:</strong> {g.relevantFilters.hint}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Step 3: Interactive "True All-In Cost" Worksheet */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
              <DollarSign className="w-3.5 h-3.5" /> Apples-to-Apples Budget Worksheet
            </div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
              THE &ldquo;TRUE ALL-IN COST&rdquo; CHECKLIST
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
              Clubs bundle costs very differently in Washington — an &ldquo;All-Inclusive&rdquo; club can actually cost
              less overall than a lower headline registration fee that bills tournaments, uniforms, and coach travel
              separately. Check each line item once you&rsquo;ve confirmed it in writing.
            </p>
          </div>
          <div className="text-xs font-bold text-cyan-300 tabular-nums shrink-0">
            {checkedCostsCount} / {ALL_IN_COST_ITEMS.length} confirmed
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {ALL_IN_COST_ITEMS.map((item) => {
            const key = `cost:${item.id}`;
            const done = checkedKeys.includes(key);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(key)}
                className={`text-left rounded-xl p-3.5 border transition cursor-pointer flex flex-col justify-between gap-2 ${
                  done
                    ? "bg-emerald-500/10 border-emerald-400/40"
                    : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span className={`text-xs font-bold ${done ? "text-emerald-200 line-through" : "text-white"}`}>
                        {item.label}
                      </span>
                    </div>
                    {item.oftenHidden && (
                      <span className="shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-400/30">
                        Often Extra
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-cyan-300 pl-6">{item.typicalWaRange}</div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pl-6">{item.tip}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 4: WA Tryout Calendar & Offer Etiquette Timeline */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Calendar className="w-3.5 h-3.5" /> How WA Tryouts Actually Unfold
          </div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
            WASHINGTON TRYOUT TIMELINE &amp; OFFER ETIQUETTE
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {TRYOUT_TIMELINE_STEPS.map((step) => (
            <div key={step.phase} className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                  {step.phase}
                </span>
                <span className="text-xs font-bold text-cyan-300">{step.timing}</span>
              </div>
              <h3 className="text-sm font-bold text-white leading-snug">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.details}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Action Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 print:hidden">
        <Link
          href="/tryouts/compare"
          className="glass-panel rounded-2xl p-5 border-emerald-500/30 hover:border-emerald-400/55 transition flex items-center justify-between gap-4 group"
        >
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5" /> Ready to compare your shortlist?
            </div>
            <div className="font-display italic font-extrabold text-2xl text-white">
              COMPARE 2–4 WA CLUBS SIDE-BY-SIDE
            </div>
            <p className="text-xs text-slate-400">
              See live age-group ladders, commute miles, fee models, and direct links to official coaching bios.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-emerald-400 shrink-0 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/programs"
          className="glass-panel rounded-2xl p-5 border-violet-500/30 hover:border-violet-400/55 transition flex items-center justify-between gap-4 group"
        >
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Decoding MLS NEXT, ECNL, RCL, WPL &amp; EPD?
            </div>
            <div className="font-display italic font-extrabold text-2xl text-white">
              VIEW WA LEAGUE PYRAMID &amp; PATHWAYS
            </div>
            <p className="text-xs text-slate-400">
              Plain-English breakdown of Washington&rsquo;s competitive tiers, WYS EPD (ODP), and WPL Academy.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-violet-300 shrink-0 group-hover:translate-x-1 transition-transform" />
        </Link>
      </section>
    </div>
  );
}
