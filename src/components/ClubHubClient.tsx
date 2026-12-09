"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Heart, ChevronRight } from "lucide-react";
import type { TeamWithClub } from "@/lib/standings";
import { FormPills, LeaguePill } from "./LeaguePill";
import { getStoredWatchlist, toggleWatchlistTeam } from "./Navbar";

export function ClubHubClient({ teams }: { teams: TeamWithClub[] }) {
  const [leagueFilter, setLeagueFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [pinnedIds, setPinnedIds] = useState<number[]>([]);

  useEffect(() => {
    setPinnedIds(getStoredWatchlist());
    const handler = () => setPinnedIds(getStoredWatchlist());
    window.addEventListener("wa-watchlist-updated", handler);
    return () => window.removeEventListener("wa-watchlist-updated", handler);
  }, []);

  const availableLeagues = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of teams) map.set(t.league_slug, t.league_short_name);
    return [...map.entries()];
  }, [teams]);

  const filtered = useMemo(() => {
    return teams.filter((t) => {
      if (leagueFilter !== "all" && t.league_slug !== leagueFilter) return false;
      if (genderFilter !== "all" && t.gender !== genderFilter) return false;
      return true;
    });
  }, [teams, leagueFilter, genderFilter]);

  return (
    <section className="glass-panel rounded-2xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display italic font-extrabold text-2xl text-white">
            ALL CLUB TEAMS ({filtered.length})
          </h2>
          <p className="text-xs text-slate-400">
            Click any team for full PPM standings, What&rsquo;s at Stake projections, weather, and .ics calendar sync.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-950/80 p-1 border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLeagueFilter("all")}
              className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                leagueFilter === "all" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
              }`}
            >
              All
            </button>
            {availableLeagues.map(([slug, label]) => (
              <button
                key={slug}
                type="button"
                onClick={() => setLeagueFilter(slug)}
                className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                  leagueFilter === slug ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-950/80 p-1 border border-slate-800 text-xs font-semibold">
            {["all", "Boys", "Girls"].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                  genderFilter === g ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                {g === "all" ? "All" : g}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((t) => {
          const isPinned = pinnedIds.includes(t.id);
          return (
            <div
              key={t.id}
              className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-emerald-500/45 p-4 transition flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <LeaguePill slug={t.league_slug} label={t.league_short_name} compact />
                    <span className="text-[11px] font-semibold text-slate-400">
                      {t.gender} {t.age_group}
                    </span>
                    {t.rank && (
                      <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded tabular-nums">
                        #{t.rank}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/teams/${t.slug}`}
                    className="font-bold text-sm text-white hover:text-emerald-300 transition block truncate"
                  >
                    {t.name}
                  </Link>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{t.division_name}</div>
                </div>

                <button
                  type="button"
                  onClick={() => setPinnedIds(toggleWatchlistTeam(t.id))}
                  className={`p-2 rounded-lg border transition cursor-pointer shrink-0 ${
                    isPinned
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                      : "bg-slate-950/70 border-slate-800 text-slate-500 hover:text-emerald-300"
                  }`}
                  title={isPinned ? "Unpin from My Family" : "Pin to My Family"}
                >
                  <Heart className={`w-4 h-4 ${isPinned ? "fill-emerald-400" : ""}`} />
                </button>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/80 text-xs tabular-nums">
                <div className="flex items-center gap-3">
                  <span>
                    <strong className="text-white">
                      {t.wins}-{t.draws}-{t.losses}
                    </strong>
                  </span>
                  <span className="text-emerald-400 font-bold">{t.ppm.toFixed(2)} PPM</span>
                  <span className={t.gd >= 0 ? "text-slate-300" : "text-rose-400"}>
                    GD {t.gd > 0 ? `+${t.gd}` : t.gd}
                  </span>
                </div>
                <FormPills form={t.form} />
              </div>

              <Link
                href={`/teams/${t.slug}`}
                className="inline-flex items-center justify-center gap-1 w-full py-1.5 rounded-lg bg-slate-800/80 hover:bg-emerald-500/20 text-xs font-semibold text-slate-200 hover:text-emerald-300 transition"
              >
                Open Standings &amp; Schedule <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
