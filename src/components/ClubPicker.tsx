"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, MapPin, ChevronRight, X, Globe, Sparkles, ExternalLink } from "lucide-react";
import type { ClubDirectoryItem } from "@/lib/queries";
import { ClubBadge } from "./ClubBadge";
import { LeaguePill } from "./LeaguePill";

interface ClubPickerProps {
  clubs: ClubDirectoryItem[];
}

const LEAGUE_TABS = [
  { slug: "all", label: "All Leagues" },
  { slug: "mls-next", label: "MLS NEXT" },
  { slug: "ecnl", label: "ECNL / RL" },
  { slug: "rcl", label: "RCL" },
  { slug: "wpl", label: "WPL" },
];

export function ClubPicker({ clubs }: ClubPickerProps) {
  const [query, setQuery] = useState("");
  const [leagueFilter, setLeagueFilter] = useState("all");
  const [waOnly, setWaOnly] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clubs
      .filter((c) => {
        if (waOnly && !c.is_wa) return false;
        if (leagueFilter !== "all" && !c.league_slugs.includes(leagueFilter)) return false;
        if (q) {
          const hay = `${c.name} ${c.short_name} ${c.city} ${c.region} ${c.leagues.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true }));
  }, [clubs, query, leagueFilter, waOnly]);

  const totalTeamsShown = useMemo(
    () => filtered.reduce((sum, c) => sum + c.team_count, 0),
    [filtered]
  );

  return (
    <section id="clubs" className="glass-panel rounded-2xl p-4 sm:p-6 shadow-2xl shadow-black/40 scroll-mt-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl tracking-wide text-white flex items-center gap-2">
            FIND YOUR PNW CLUB
            <Sparkles className="w-5 h-5 text-emerald-400" />
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            One unified hub per club across MLS NEXT, ECNL, RCL, and WPL — zero legacy dropdown hunting.
          </p>
        </div>

        {/* WA Only vs All NW toggle */}
        <div className="inline-flex rounded-xl bg-slate-900/90 p-1 border border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setWaOnly(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              waOnly ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Washington Clubs
          </button>
          <button
            type="button"
            onClick={() => setWaOnly(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
              !waOnly ? "bg-cyan-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            All NW Conference
          </button>
        </div>
      </div>

      {/* League Tabs + Instant Search */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {LEAGUE_TABS.map((tab) => {
            const active = leagueFilter === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => setLeagueFilter(tab.slug)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                  active
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-sm shadow-emerald-500/15"
                    : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search club, city, or region (e.g. Eastside, Seattle United, Crossfire, Spokane)..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-500/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Live count strip */}
      <div className="flex items-center justify-between text-xs text-slate-400 mb-4 pb-3 border-b border-slate-800/80">
        <span>
          Showing <strong className="text-white tabular-nums">{filtered.length}</strong> clubs ·{" "}
          <strong className="text-emerald-400 tabular-nums">{totalTeamsShown}</strong> active 2026–27 teams
        </span>
        {leagueFilter === "wpl" && filtered.length === 0 && (
          <Link href="/leagues?league=wpl" className="text-violet-300 hover:underline font-medium">
            View WPL GotSport 26–27 Event Hub →
          </Link>
        )}
      </div>

      {/* WPL empty-state helper */}
      {leagueFilter === "wpl" && filtered.length === 0 ? (
        <div className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-6 text-center">
          <p className="text-violet-200 font-semibold text-base">
            WPL 2026–27 GotSport Event Directory Ready
          </p>
          <p className="text-sm text-slate-300 mt-1 max-w-xl mx-auto">
            GotSport currently gates automated requests behind a human verification prompt (which we strictly respect).
            Jump straight to the 5 active WPL 2026–27 schedules on our Leagues Hub, or drop a WPL export into{" "}
            <code className="text-violet-300">data/wpl-import.json</code> to light up WPL clubs inline.
          </p>
          <Link
            href="/leagues"
            className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-xl bg-violet-500/20 border border-violet-400/40 text-violet-200 text-sm font-semibold hover:bg-violet-500/30 transition"
          >
            Open WPL Event Links <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-slate-400">
          No clubs matched <span className="text-white font-semibold">&ldquo;{query}&rdquo;</span>. Try switching to{" "}
          <button type="button" onClick={() => setWaOnly(false)} className="text-cyan-400 underline">
            All NW Conference
          </button>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filtered.map((club) => (
            <div
              key={club.id}
              className="group rounded-2xl bg-slate-900/75 border border-slate-800/90 hover:border-emerald-500/45 hover:bg-slate-900/95 transition-all p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/clubs/${club.slug}`} className="flex items-center gap-3 min-w-0">
                    <ClubBadge
                      name={club.name}
                      logoUrl={club.logo_url}
                      primaryColor={club.primary_color}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate group-hover:text-emerald-300 transition-colors">
                        {club.name}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0 text-slate-500" />
                        <span className="truncate">
                          {club.city ? `${club.city} · ${club.region}` : club.region}
                        </span>
                      </div>
                    </div>
                  </Link>
                  <Link
                    href={`/clubs/${club.slug}`}
                    className="shrink-0 p-1.5 rounded-lg bg-slate-800/70 text-slate-400 group-hover:text-emerald-300 group-hover:bg-emerald-500/15 transition-colors"
                    aria-label={`Open ${club.name} overview`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Leagues + Stats */}
                <div className="flex flex-wrap items-center justify-between gap-2 mt-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {club.league_slugs.map((ls) => (
                      <LeaguePill key={ls} slug={ls} compact />
                    ))}
                  </div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    <span className="text-white font-semibold">{club.team_count}</span> teams ·{" "}
                    <span className="text-emerald-400 font-semibold">{club.avg_ppm.toFixed(2)}</span> avg PPM
                  </div>
                </div>
              </div>

              {/* Quick-jump team pills */}
              <div className="pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
                {club.sample_teams.slice(0, 4).map((st) => (
                  <Link
                    key={st.slug}
                    href={`/teams/${st.slug}`}
                    className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-950/80 border border-slate-800 text-slate-300 hover:border-emerald-400/50 hover:text-emerald-300 transition-colors"
                  >
                    {st.gender === "Girls" ? "G" : "B"}
                    {st.age_group} · {st.league_short_name}
                  </Link>
                ))}
                <div className="ml-auto flex items-center gap-2.5 shrink-0">
                  {club.website && (
                    <a
                      href={club.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400/90 hover:text-cyan-300 transition-colors"
                      title={`Visit ${club.name} official website`}
                    >
                      Site <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <Link
                    href={`/clubs/${club.slug}`}
                    className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    Club Hub →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
