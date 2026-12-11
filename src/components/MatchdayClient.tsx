"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Calendar,
  ExternalLink,
  Flame,
  MapPin,
  Search,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import type {
  HotTeamStreak,
  MarqueeClash,
  MatchdayFixture,
  RecentUpset,
} from "@/lib/matchday";
import { googleMapsUrl } from "@/lib/venues";
import { ClubBadge } from "./ClubBadge";
import { FormPills, LeaguePill } from "./LeaguePill";
import { MatchShareButtons } from "./MatchShareButtons";

interface MatchdayClientProps {
  windowLabel: string;
  isCurrentWeekend: boolean;
  weekendFixtures: MatchdayFixture[];
  next7DaysFixtures: MatchdayFixture[];
  recentResults: MatchdayFixture[];
  marqueeClashes: MarqueeClash[];
  recentUpsets: RecentUpset[];
  hotTeams: HotTeamStreak[];
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return "TBD";
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
}

function dayOfWeekShort(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(d);
}

export function MatchdayClient({
  windowLabel,
  isCurrentWeekend,
  weekendFixtures,
  next7DaysFixtures,
  recentResults,
  marqueeClashes,
  recentUpsets,
  hotTeams,
}: MatchdayClientProps) {
  const [spotlightTab, setSpotlightTab] = useState<"clashes" | "upsets" | "streaks">(
    marqueeClashes.length > 0 ? "clashes" : recentUpsets.length > 0 ? "upsets" : "streaks"
  );
  const [boardTab, setBoardTab] = useState<"weekend" | "week" | "results">(
    weekendFixtures.length > 0 ? "weekend" : "results"
  );

  const [query, setQuery] = useState("");
  const [leagueFilter, setLeagueFilter] = useState("all");
  const [dayFilter, setDayFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState<"all" | "Boys" | "Girls">("all");
  const [ageFilter, setAgeFilter] = useState("all");

  const activeList =
    boardTab === "weekend"
      ? weekendFixtures
      : boardTab === "week"
        ? next7DaysFixtures
        : recentResults;

  const availableAges = useMemo(
    () => [...new Set(activeList.map((m) => m.age_group).filter(Boolean))].sort(),
    [activeList]
  );

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeList.filter((m) => {
      if (leagueFilter !== "all" && m.league_slug !== leagueFilter) return false;
      if (genderFilter !== "all" && m.gender !== genderFilter) return false;
      if (ageFilter !== "all" && m.age_group !== ageFilter) return false;
      if (dayFilter !== "all" && dayOfWeekShort(m.local_date) !== dayFilter) return false;
      if (q) {
        const hay = [
          m.home_team_name,
          m.away_team_name,
          m.division_name,
          m.venue_name,
          m.field_name,
          m.home_region,
          m.away_region,
          m.league_short_name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeList, query, leagueFilter, dayFilter, genderFilter, ageFilter]);

  return (
    <div className="space-y-8">
      {/* Editorial Pulse Spotlight: Marquee Clashes / Upsets / Hot Streaks */}
      <section className="glass-panel rounded-2xl p-5 space-y-4 relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" /> Auto-Generated From Live Division Tables
            </div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
              PNW MATCHDAY PULSE
            </h2>
          </div>

          <div className="inline-flex flex-wrap rounded-xl bg-slate-950/90 p-1 border border-slate-800 text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => setSpotlightTab("clashes")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                spotlightTab === "clashes"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Marquee Clashes ({marqueeClashes.length})
            </button>
            <button
              type="button"
              onClick={() => setSpotlightTab("upsets")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                spotlightTab === "upsets"
                  ? "bg-amber-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Recent Upsets ({recentUpsets.length})
            </button>
            <button
              type="button"
              onClick={() => setSpotlightTab("streaks")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                spotlightTab === "streaks"
                  ? "bg-cyan-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Hot Streaks ({hotTeams.length})
            </button>
          </div>
        </div>

        {/* Tab 1: Marquee Clashes */}
        {spotlightTab === "clashes" && (
          marqueeClashes.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
              No top-of-the-table clashes scheduled in this immediate window — browse the full fixture board below.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {marqueeClashes.map(({ match: m, badge, combinedPpm }) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-slate-900/85 border border-emerald-500/25 hover:border-emerald-400/50 p-4 flex flex-col justify-between gap-3 transition"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                        <Flame className="w-3 h-3" /> {badge}
                      </span>
                      <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                    </div>

                    <div className="text-xs font-semibold text-cyan-300">
                      {formatShortDate(m.local_date)}
                      {m.local_time ? ` · ${m.local_time} PT` : ""}
                    </div>

                    <div className="space-y-1.5">
                      <Link
                        href={m.home_team_slug ? `/teams/${m.home_team_slug}` : "#"}
                        className="flex items-center justify-between gap-2 hover:text-emerald-300 transition"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <ClubBadge name={m.home_team_name} logoUrl={m.home_club_logo} primaryColor={m.home_club_color} size="xs" />
                          <span className="text-sm font-bold text-white truncate">{m.home_team_name}</span>
                        </span>
                        <span className="text-[11px] font-bold text-emerald-300 tabular-nums shrink-0">
                          #{m.home_rank} · {m.home_record}
                        </span>
                      </Link>
                      <Link
                        href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                        className="flex items-center justify-between gap-2 hover:text-emerald-300 transition"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <ClubBadge name={m.away_team_name} logoUrl={m.away_club_logo} primaryColor={m.away_club_color} size="xs" />
                          <span className="text-sm font-bold text-white truncate">{m.away_team_name}</span>
                        </span>
                        <span className="text-[11px] font-bold text-cyan-300 tabular-nums shrink-0">
                          #{m.away_rank} · {m.away_record}
                        </span>
                      </Link>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center justify-between gap-2">
                      <span className="truncate">{m.division_name}</span>
                      <span className="shrink-0 text-slate-500 tabular-nums">{combinedPpm.toFixed(2)} comb. PPM</span>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                    {m.venue_guide_slug ? (
                      <Link
                        href={`/venues/${m.venue_guide_slug}`}
                        className="text-emerald-300 hover:underline truncate flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        {m.venue_guide_name}
                      </Link>
                    ) : (
                      <span className="text-slate-400 truncate">{m.venue_name || "Venue TBD"}</span>
                    )}
                    <MatchShareButtons match={m} compact />
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Tab 2: Recent Upsets */}
        {spotlightTab === "upsets" && (
          recentUpsets.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
              No major rank-gap upsets recorded in the last 14 days — favorites held serve across WA divisions!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {recentUpsets.map((u) => {
                const m = u.match;
                return (
                  <div
                    key={m.id}
                    className="rounded-xl bg-slate-900/85 border border-amber-500/30 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-200 border border-amber-400/35">
                          <Zap className="w-3 h-3" /> #{u.winnerRank} def. #{u.loserRank} (+{u.rankGap} spots)
                        </span>
                        <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatShortDate(m.local_date)} · {m.division_name}
                      </div>
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm pt-1">
                        <Link
                          href={m.home_team_slug ? `/teams/${m.home_team_slug}` : "#"}
                          className="font-bold text-white hover:text-emerald-300 truncate"
                        >
                          {m.home_team_name}
                        </Link>
                        <span className="font-display italic font-extrabold text-xl text-amber-300 tabular-nums px-1.5">
                          {u.scoreLabel}
                        </span>
                        <Link
                          href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                          className="font-bold text-white hover:text-emerald-300 truncate text-right"
                        >
                          {m.away_team_name}
                        </Link>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 truncate">
                        {m.home_record} vs {m.away_record}
                      </span>
                      <MatchShareButtons match={m} compact />
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {/* Tab 3: Hot Form Streaks */}
        {spotlightTab === "streaks" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {hotTeams.map(({ team, winStreak, unbeaten }) => (
              <Link
                key={team.id}
                href={`/teams/${team.slug}`}
                className="rounded-xl bg-slate-900/85 border border-cyan-500/25 hover:border-cyan-400/55 p-3.5 transition flex flex-col justify-between gap-2.5 group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                      {winStreak}W Streak{unbeaten ? " · Unbeaten" : ""}
                    </span>
                    <LeaguePill slug={team.league_slug} label={team.league_short_name} compact />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ClubBadge
                      name={team.club_name}
                      logoUrl={team.club_logo_url}
                      primaryColor={team.club_primary_color}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white group-hover:text-emerald-300 transition truncate">
                        {team.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{team.division_name}</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs tabular-nums">
                  <span className="text-slate-200 font-bold">
                    {team.wins}-{team.draws}-{team.losses} ·{" "}
                    <span className="text-emerald-300">{team.ppm.toFixed(2)} PPM</span>
                  </span>
                  <FormPills form={team.form} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Main Filterable Weekend Fixture & Result Board */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white flex items-center gap-2">
              <Calendar className="w-6 h-6 text-cyan-400" />
              {boardTab === "weekend"
                ? `${isCurrentWeekend ? "THIS WEEKEND" : "NEXT MATCH WEEKEND"} · ${windowLabel.toUpperCase()}`
                : boardTab === "week"
                  ? "NEXT 7 DAYS ACROSS WASHINGTON"
                  : "RECENT FINAL SCORES (LAST 14 DAYS)"}
            </h2>
          </div>

          <div className="inline-flex rounded-xl bg-slate-950/90 p-1 border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setBoardTab("weekend");
                setDayFilter("all");
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                boardTab === "weekend" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              Weekend ({weekendFixtures.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setBoardTab("week");
                setDayFilter("all");
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                boardTab === "week" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              Next 7 Days ({next7DaysFixtures.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setBoardTab("results");
                setDayFilter("all");
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                boardTab === "results" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              Recent Finals ({recentResults.length})
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-panel rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 items-center">
            <div className="relative h-10">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search club, team, or complex..."
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <select
              value={leagueFilter}
              onChange={(e) => setLeagueFilter(e.target.value)}
              aria-label="Filter by league"
              className="w-full h-10 px-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="all">All Leagues (MLS NEXT · ECNL · RCL)</option>
              <option value="mls-next">MLS NEXT</option>
              <option value="ecnl">ECNL Northwest</option>
              <option value="rcl">Regional Club League (RCL)</option>
            </select>

            <select
              value={ageFilter}
              onChange={(e) => setAgeFilter(e.target.value)}
              aria-label="Filter by age group"
              className="w-full h-10 px-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="all">All Age Groups</option>
              {availableAges.map((age) => (
                <option key={age} value={age}>
                  {age}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              {(["all", "Boys", "Girls"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderFilter(g)}
                  className={`flex-1 h-10 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    genderFilter === g
                      ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/50"
                      : "bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {g === "all" ? "All" : g}
                </button>
              ))}
            </div>
          </div>

          {boardTab === "weekend" && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">Day:</span>
                {["all", "Fri", "Sat", "Sun"].map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setDayFilter(day)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      dayFilter === day
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/50"
                        : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {day === "all" ? "All Days" : day}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-400 tabular-nums">
                Showing <strong className="text-white">{filteredMatches.length}</strong> matches
              </span>
            </div>
          )}
        </div>

        {/* Fixture Cards */}
        {filteredMatches.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            No matches match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {filteredMatches.slice(0, 80).map((m) => {
              const isFinal = m.status === "final" && m.home_score !== null && m.away_score !== null;
              const mapHref = googleMapsUrl(m.venue_name, m.field_name, m.venue_address);
              return (
                <div
                  key={m.id}
                  className="glass-panel rounded-2xl p-4 space-y-2.5 hover:border-slate-700 transition"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-cyan-300">
                      {formatShortDate(m.local_date)}
                      {m.local_time && !isFinal ? ` · ${m.local_time} PT` : ""}
                    </span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[11px] text-slate-400 truncate max-w-[170px]">{m.division_name}</span>
                      <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                    </div>
                  </div>

                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 text-sm">
                    <Link
                      href={m.home_team_slug ? `/teams/${m.home_team_slug}` : "#"}
                      className="flex items-center gap-2 min-w-0 hover:text-emerald-300 transition"
                    >
                      <ClubBadge name={m.home_team_name} logoUrl={m.home_club_logo} primaryColor={m.home_club_color} size="xs" />
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{m.home_team_name}</div>
                        {m.home_record && (
                          <div className="text-[10px] text-slate-400 tabular-nums">
                            {m.home_rank ? `#${m.home_rank} · ` : ""}
                            {m.home_record}
                          </div>
                        )}
                      </div>
                    </Link>

                    {isFinal ? (
                      <span className="font-display italic font-extrabold text-xl text-emerald-300 tabular-nums px-2">
                        {m.home_score}–{m.away_score}
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-500 px-1.5">vs</span>
                    )}

                    <Link
                      href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                      className="flex items-center justify-end gap-2 min-w-0 hover:text-emerald-300 transition text-right"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{m.away_team_name}</div>
                        {m.away_record && (
                          <div className="text-[10px] text-slate-400 tabular-nums">
                            {m.away_rank ? `#${m.away_rank} · ` : ""}
                            {m.away_record}
                          </div>
                        )}
                      </div>
                      <ClubBadge name={m.away_team_name} logoUrl={m.away_club_logo} primaryColor={m.away_club_color} size="xs" />
                    </Link>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div className="flex items-center gap-2 min-w-0">
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      {m.venue_guide_slug ? (
                        <Link
                          href={`/venues/${m.venue_guide_slug}`}
                          className="text-emerald-300 hover:underline font-semibold truncate"
                        >
                          {m.venue_guide_name}
                          {m.field_name ? ` · ${m.field_name}` : ""}
                        </Link>
                      ) : (
                        <span className="truncate">
                          {m.venue_name || "Venue TBD"}
                          {m.field_name ? ` · ${m.field_name}` : ""}
                        </span>
                      )}
                      {mapHref && (
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:underline shrink-0 inline-flex items-center gap-0.5"
                        >
                          Map <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>

                    <MatchShareButtons match={m} compact />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
