"use client";

import { useMemo, useState } from "react";
import { Calendar, CalendarPlus, ExternalLink, MapPin, Sparkles } from "lucide-react";
import type { ShowcaseEventDef } from "@/lib/programs";
import { googleMapsUrl } from "@/lib/venues";

interface ProgramsClientProps {
  events: ShowcaseEventDef[];
}

function formatDateRange(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00Z`);
  const e = new Date(`${endIso}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return startIso;
  const monShort = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
  if (startIso === endIso) return `${monShort.format(s)} ${s.getUTCDate()}, ${s.getUTCFullYear()}`;
  if (s.getUTCMonth() === e.getUTCMonth()) {
    return `${monShort.format(s)} ${s.getUTCDate()}–${e.getUTCDate()}, ${s.getUTCFullYear()}`;
  }
  return `${monShort.format(s)} ${s.getUTCDate()} – ${monShort.format(e)} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
}

const PROGRAM_BADGE_STYLES: Record<ShowcaseEventDef["program"], string> = {
  epd: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  "wpl-academy": "bg-violet-500/15 text-violet-300 border-violet-500/35",
  "mls-next": "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
  ecnl: "bg-amber-500/15 text-amber-300 border-amber-500/35",
};

export function ProgramsClient({ events }: ProgramsClientProps) {
  const [filter, setFilter] = useState<"all" | ShowcaseEventDef["program"] | "in_wa">("all");
  const today = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      if (filter === "all") return true;
      if (filter === "in_wa") return Boolean(ev.inWashington);
      return ev.program === filter;
    });
  }, [events, filter]);

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-cyan-400" />
            2026–27 ELITE SHOWCASE &amp; ID CALENDAR
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Major national showcases, regional championships, and Washington ID windows — with one-tap{" "}
            <code className="text-cyan-300">.ics</code> downloads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "All Events" },
            { id: "epd", label: "WYS EPD / ODP" },
            { id: "wpl-academy", label: "WPL Academy" },
            { id: "mls-next", label: "MLS NEXT" },
            { id: "ecnl", label: "ECNL" },
            { id: "in_wa", label: "In Washington" },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/50"
                    : "bg-slate-900/75 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((ev) => {
          const isLiveNow = ev.startDate <= today && ev.endDate >= today;
          const mapHref = googleMapsUrl(ev.venue, null, `${ev.city}, ${ev.state}`);
          return (
            <article
              key={ev.slug}
              className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3.5 transition ${
                ev.inWashington ? "border-emerald-500/30 hover:border-emerald-400/55" : "hover:border-cyan-500/40"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-cyan-300 tabular-nums">
                    {formatDateRange(ev.startDate, ev.endDate)}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isLiveNow && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-400/40">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" /> Happening Now
                      </span>
                    )}
                    {ev.inWashington && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                        <Sparkles className="w-2.5 h-2.5" /> Hosted in WA
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${PROGRAM_BADGE_STYLES[ev.program]}`}
                    >
                      {ev.programLabel}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-display italic font-extrabold text-2xl text-white leading-tight">{ev.name}</h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      {ev.venue} · {ev.city}, {ev.state}
                    </span>
                    <span>·</span>
                    <span className="text-slate-300 font-medium">{ev.ages}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{ev.summary}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <a
                    href={ev.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 font-bold transition"
                  >
                    Official Hub <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`/api/calendar/program/${ev.slug}.ics`}
                    download={`${ev.slug}.ics`}
                    rel="nofollow"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 font-semibold transition"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" /> .ics
                  </a>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                    {ev.dateConfidence === "confirmed" ? "Confirmed" : "Typical Window"}
                  </span>
                  {mapHref && (
                    <a href={mapHref} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">
                      Map ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
