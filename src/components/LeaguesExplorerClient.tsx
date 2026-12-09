"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Trophy } from "lucide-react";
import type { DivisionRow, LeagueRow } from "@/lib/db";
import type { TeamWithClub } from "@/lib/standings";
import { ClubBadge } from "./ClubBadge";
import { LeaguePill } from "./LeaguePill";

interface DivisionWithLeaders extends DivisionRow {
  league_slug: string;
  league_short_name: string;
  team_count: number;
  match_count: number;
  leaders: TeamWithClub[];
}

export function LeaguesExplorerClient({
  leagues,
  divisions,
  initialLeague = "all",
  initialGender = "all",
  initialAge = "all",
}: {
  leagues: Array<LeagueRow & { division_count: number; team_count: number; match_count: number }>;
  divisions: DivisionWithLeaders[];
  initialLeague?: string;
  initialGender?: string;
  initialAge?: string;
}) {
  const [leagueFilter, setLeagueFilter] = useState(initialLeague);
  const [genderFilter, setGenderFilter] = useState(initialGender);
  const [ageFilter, setAgeFilter] = useState(initialAge);

  // Keep the browser URL query params in sync with active filters (instant, no reload)
  useEffect(() => {
    const params = new URLSearchParams();
    if (leagueFilter !== "all") params.set("league", leagueFilter);
    if (genderFilter !== "all") params.set("gender", genderFilter);
    if (ageFilter !== "all") params.set("age", ageFilter);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [leagueFilter, genderFilter, ageFilter]);

  const ages = useMemo(() => {
    const set = new Set<string>();
    for (const d of divisions) {
      if (leagueFilter === "all" || d.league_slug === leagueFilter) set.add(d.age_group);
    }
    return [...set].sort();
  }, [divisions, leagueFilter]);

  const filtered = useMemo(() => {
    return divisions.filter((d) => {
      if (leagueFilter !== "all" && d.league_slug !== leagueFilter) return false;
      if (genderFilter !== "all" && d.gender !== genderFilter) return false;
      if (ageFilter !== "all" && d.age_group !== ageFilter) return false;
      return true;
    });
  }, [divisions, leagueFilter, genderFilter, ageFilter]);

  return (
    <div className="space-y-6">
      {/* League Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {leagues.map((l) => {
          const active = leagueFilter === l.slug;
          return (
            <button
              key={l.slug}
              type="button"
              onClick={() => {
                setLeagueFilter(active ? "all" : l.slug);
                setAgeFilter("all");
              }}
              className={`text-left glass-panel rounded-2xl p-4 transition cursor-pointer ${
                active ? "border-emerald-400/70 ring-1 ring-emerald-400/40" : "hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <LeaguePill slug={l.slug} label={l.short_name} />
                <span className="text-[11px] text-slate-400 font-semibold">Priority #{l.priority}</span>
              </div>
              <div className="font-bold text-white text-sm">{l.name}</div>
              <div className="text-xs text-slate-400 mt-1 tabular-nums">
                {l.division_count} divisions · {l.team_count} teams · {l.match_count.toLocaleString()} matches
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLeagueFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              leagueFilter === "all" ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-800"
            }`}
          >
            All Leagues
          </button>
          {["Boys", "Girls"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenderFilter(genderFilter === g ? "all" : g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                genderFilter === g ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-800"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAgeFilter("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
              ageFilter === "all" ? "bg-slate-200 text-slate-950" : "bg-slate-900 text-slate-400 border border-slate-800"
            }`}
          >
            All Ages
          </button>
          {ages.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAgeFilter(ageFilter === a ? "all" : a)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                ageFilter === a ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-400 border border-slate-800"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Divisions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((div) => (
          <div key={div.id} className="glass-panel rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <LeaguePill slug={div.league_slug} label={div.league_short_name} compact />
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {div.team_count > 0 ? `${div.team_count} teams · ${div.match_count} games` : "External GotSport Event"}
                </span>
              </div>
              <h3 className="font-bold text-white text-base">{div.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {div.conference} · {div.season}
              </p>

              {div.leaders.length > 0 ? (
                <div className="mt-3.5 space-y-2 border-t border-slate-800/80 pt-3">
                  {div.leaders.map((t) => (
                    <Link
                      key={t.id}
                      href={`/teams/${t.slug}`}
                      className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-slate-800/70 transition group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 text-xs font-bold text-emerald-400 tabular-nums">#{t.rank}</span>
                        <ClubBadge
                          name={t.club_name}
                          logoUrl={t.club_logo_url}
                          primaryColor={t.club_primary_color}
                          size="xs"
                        />
                        <span className="text-xs font-semibold text-slate-100 group-hover:text-emerald-300 truncate">
                          {t.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-300 tabular-nums shrink-0">
                        {t.ppm.toFixed(2)} <span className="text-slate-500 font-normal">PPM</span>
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-3.5 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                  <p className="mb-2">
                    Hosted on GotSport (automated scraping gated). Open official GotSport schedule directly:
                  </p>
                  {div.source_url && (
                    <a
                      href={div.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-violet-300 hover:text-violet-200 font-semibold"
                    >
                      Open on GotSport <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {div.leaders[0] && (
              <Link
                href={`/teams/${div.leaders[0].slug}`}
                className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-slate-900 hover:bg-emerald-500/20 border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-slate-200 hover:text-emerald-300 transition"
              >
                <Trophy className="w-3.5 h-3.5" /> View Full Division Table
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
