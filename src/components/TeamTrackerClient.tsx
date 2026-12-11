"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  MapPin,
  Heart,
  Share2,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Wind,
  X,
  Check,
  ExternalLink,
  Swords,
} from "lucide-react";
import type { EnrichedMatch } from "@/lib/queries";
import type { TeamWithClub, WhatsAtStakeScenario } from "@/lib/standings";
import { googleMapsUrl, lookupVenueGuide } from "@/lib/venues";
import { ClubBadge } from "./ClubBadge";
import { FormPills, LeaguePill } from "./LeaguePill";
import { MatchShareButtons } from "./MatchShareButtons";
import { getStoredWatchlist, toggleWatchlistTeam } from "./Navbar";

interface WeatherInfo {
  available: boolean;
  condition?: string;
  tempHighF?: number;
  tempLowF?: number;
  rainChance?: number;
  windMph?: number;
  aqi?: number | null;
  aqiLabel?: string | null;
}

interface CommonOpponentRow {
  oppId: number;
  oppName: string;
  oppSlug: string | null;
  homeResults: Array<{ outcome: string; score: string; date: string | null }>;
  awayResults: Array<{ outcome: string; score: string; date: string | null }>;
}

interface TeamTrackerClientProps {
  team: TeamWithClub;
  standings: TeamWithClub[];
  upcoming: EnrichedMatch[];
  previous: EnrichedMatch[];
  allMatches: EnrichedMatch[];
  nextMatch: EnrichedMatch | null;
  whatsAtStake: WhatsAtStakeScenario[];
}

function formatDate(isoDate?: string | null): string {
  if (!isoDate) return "TBD";
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export function TeamTrackerClient({
  team,
  standings,
  upcoming,
  previous,
  allMatches,
  nextMatch,
  whatsAtStake,
}: TeamTrackerClientProps) {
  const [pinned, setPinned] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stakesOpen, setStakesOpen] = useState(true);
  const [tab, setTab] = useState<"upcoming" | "previous" | "all">(upcoming.length > 0 ? "upcoming" : "previous");
  const [previewMatch, setPreviewMatch] = useState<EnrichedMatch | null>(null);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [commonOpps, setCommonOpps] = useState<CommonOpponentRow[]>([]);
  const [loadingCommon, setLoadingCommon] = useState(false);

  const standingsById = useMemo(() => {
    const map = new Map<number, TeamWithClub>();
    for (const row of standings) map.set(row.id, row);
    return map;
  }, [standings]);

  useEffect(() => {
    setPinned(getStoredWatchlist().includes(team.id));
    const handler = () => setPinned(getStoredWatchlist().includes(team.id));
    window.addEventListener("wa-watchlist-updated", handler);
    return () => window.removeEventListener("wa-watchlist-updated", handler);
  }, [team.id]);

  useEffect(() => {
    if (!previewMatch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewMatch(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewMatch]);

  useEffect(() => {
    if (!previewMatch?.home_team_id || !previewMatch?.away_team_id) {
      setCommonOpps([]);
      return;
    }
    let cancelled = false;
    setLoadingCommon(true);
    fetch(`/api/common-opponents?homeId=${previewMatch.home_team_id}&awayId=${previewMatch.away_team_id}`)
      .then((r) => (r.ok ? r.json() : { common: [] }))
      .then((data) => {
        if (!cancelled) {
          setCommonOpps(Array.isArray(data.common) ? data.common : []);
          setLoadingCommon(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCommonOpps([]);
          setLoadingCommon(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [previewMatch]);

  useEffect(() => {
    if (!nextMatch?.local_date) return;
    const lat = nextMatch.venue_lat ?? 47.6062;
    const lng = nextMatch.venue_lng ?? -122.3321;
    fetch(`/api/weather?lat=${lat}&lng=${lng}&date=${nextMatch.local_date}`)
      .then((r) => r.json())
      .then((data: WeatherInfo) => setWeather(data))
      .catch(() => setWeather(null));
  }, [nextMatch]);

  const handleTogglePin = () => {
    const next = toggleWatchlistTeam(team.id);
    setPinned(next.includes(team.id));
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const visibleMatches = tab === "upcoming" ? upcoming : tab === "previous" ? previous : allMatches;

  const previewHome = previewMatch?.home_team_id ? standingsById.get(previewMatch.home_team_id) : null;
  const previewAway = previewMatch?.away_team_id ? standingsById.get(previewMatch.away_team_id) : null;

  return (
    <div className="space-y-6">
      {/* Action Controls Strip */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleTogglePin}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
            pinned
              ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20"
              : "bg-slate-900/90 text-slate-200 border-slate-700 hover:border-emerald-400/60 hover:text-emerald-300"
          }`}
        >
          <Heart className={`w-4 h-4 ${pinned ? "fill-slate-950" : ""}`} />
          {pinned ? "Pinned to My Family" : "Pin to My Family"}
        </button>

        <a
          href={`/api/calendar/${team.slug}`}
          download={`${team.slug}.ics`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-400/40 hover:bg-cyan-500/25 transition-all"
        >
          <Calendar className="w-4 h-4" />
          Add to Calendar (.ics)
        </a>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-slate-900/80 text-slate-300 border border-slate-700/80 hover:text-white hover:border-slate-600 transition-all cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
          {copied ? "Link Copied!" : "Share"}
        </button>

        {team.source_url && (
          <a
            href={team.source_url}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200"
          >
            Official Source <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Next Match Hero + What's at Stake */}
      {nextMatch && (
        <div className="glass-panel rounded-2xl p-5 border-emerald-500/25 relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
                Next Match
              </span>
              <span className="text-sm font-semibold text-white">
                {formatDate(nextMatch.local_date)}
                {nextMatch.local_time ? ` · ${nextMatch.local_time} PT` : ""}
              </span>
            </div>

            {weather?.available && (
              <div className="inline-flex flex-wrap items-center gap-2.5 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs text-slate-200">
                <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {weather.condition} · <strong>{weather.tempHighF}°/{weather.tempLowF}°F</strong>
                </span>
                <span className="text-cyan-300">{weather.rainChance}% rain</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-slate-400">
                  <Wind className="w-3 h-3" /> {weather.windMph} mph
                </span>
                {weather.aqi != null && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      weather.aqi <= 50
                        ? "bg-emerald-500/15 text-emerald-300"
                        : weather.aqi <= 100
                          ? "bg-amber-500/15 text-amber-200"
                          : "bg-rose-500/20 text-rose-200"
                    }`}
                  >
                    AQI {weather.aqi}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 py-2">
            {/* Home */}
            <div className="flex items-center gap-3">
              <ClubBadge
                name={nextMatch.home_team_name}
                logoUrl={nextMatch.home_club_logo}
                primaryColor={nextMatch.home_club_color}
                size="md"
              />
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Home</div>
                <div className={`font-bold text-base truncate ${nextMatch.home_team_id === team.id ? "text-emerald-300" : "text-white"}`}>
                  {nextMatch.home_team_name}
                </div>
                {nextMatch.home_record && (
                  <div className="text-xs text-slate-400 tabular-nums">
                    {nextMatch.home_rank ? `#${nextMatch.home_rank} · ` : ""}
                    {nextMatch.home_record}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <span className="font-display italic font-extrabold text-2xl text-slate-500">VS</span>
              <button
                type="button"
                onClick={() => setPreviewMatch(nextMatch)}
                className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-emerald-500/20 text-xs font-semibold text-emerald-300 border border-slate-700 hover:border-emerald-400/50 transition cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" /> Match Preview
              </button>
            </div>

            {/* Away */}
            <div className="flex items-center md:justify-end gap-3 md:text-right">
              <div className="min-w-0 order-2 md:order-1">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Away</div>
                <div className={`font-bold text-base truncate ${nextMatch.away_team_id === team.id ? "text-emerald-300" : "text-white"}`}>
                  {nextMatch.away_team_name}
                </div>
                {nextMatch.away_record && (
                  <div className="text-xs text-slate-400 tabular-nums">
                    {nextMatch.away_rank ? `#${nextMatch.away_rank} · ` : ""}
                    {nextMatch.away_record}
                  </div>
                )}
              </div>
              <div className="order-1 md:order-2">
                <ClubBadge
                  name={nextMatch.away_team_name}
                  logoUrl={nextMatch.away_club_logo}
                  primaryColor={nextMatch.away_club_color}
                  size="md"
                />
              </div>
            </div>
          </div>

          {/* Venue Google Maps + Share Bar */}
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              {(nextMatch.venue_name || nextMatch.field_name) && (
                <>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">
                      {nextMatch.venue_name}
                      {nextMatch.field_name ? ` · ${nextMatch.field_name}` : ""}
                    </span>
                  </div>
                  {(() => {
                    const vg = lookupVenueGuide(nextMatch.venue_name);
                    return vg ? (
                      <Link
                        href={`/venues/${vg.slug}`}
                        className="text-emerald-300 hover:underline font-semibold shrink-0"
                      >
                        Field Guide →
                      </Link>
                    ) : null;
                  })()}
                  {googleMapsUrl(nextMatch.venue_name, nextMatch.field_name, nextMatch.venue_address) && (
                    <a
                      href={googleMapsUrl(nextMatch.venue_name, nextMatch.field_name, nextMatch.venue_address)!}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </>
              )}
            </div>

            <MatchShareButtons
              match={nextMatch}
              focusTeamSlug={team.slug}
              weather={weather}
              stakesSummary={
                whatsAtStake.length > 0
                  ? whatsAtStake
                      .map((s) => `${s.outcome}: #${s.projectedRank} (${s.projectedPpm.toFixed(2)} PPM)`)
                      .join(" | ")
                  : null
              }
            />
          </div>

          {/* Expandable What's at Stake Simulator */}
          {whatsAtStake.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setStakesOpen((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-emerald-300 hover:text-emerald-200 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" /> What&rsquo;s at Stake — Projected Table Movement
                </span>
                {stakesOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {stakesOpen && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
                  {whatsAtStake.map((sc) => {
                    const tone =
                      sc.outcome === "Win"
                        ? "border-emerald-500/35 bg-emerald-950/30 text-emerald-300"
                        : sc.outcome === "Draw"
                          ? "border-amber-500/30 bg-amber-950/25 text-amber-300"
                          : "border-rose-500/30 bg-rose-950/25 text-rose-300";
                    const deltaLabel =
                      sc.rankDelta > 0
                        ? `▲ Up ${sc.rankDelta}`
                        : sc.rankDelta < 0
                          ? `▼ Down ${Math.abs(sc.rankDelta)}`
                          : "Hold spot";
                    return (
                      <div key={sc.outcome} className={`rounded-xl border p-3 ${tone}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm">{sc.outcome}</span>
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-black/30 tabular-nums">
                            #{sc.projectedRank} ({deltaLabel})
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs text-slate-300 tabular-nums">
                          {sc.projectedPoints} pts · <strong>{sc.projectedPpm.toFixed(2)}</strong> PPM
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Main 2-Column Layout: PPM Standings + Schedule/Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* PPM Standings */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display italic font-extrabold text-2xl text-white">
                DIVISION STANDINGS
              </h2>
              <p className="text-xs text-slate-400">
                Ranked by PPM (Points per Match) → Pts → GD/G so teams with fewer games aren&rsquo;t penalized.
              </p>
            </div>
            <LeaguePill slug={team.league_slug} label={team.league_short_name} />
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 whitespace-nowrap">
                  <th className="py-2 pr-2 text-left w-8">#</th>
                  <th className="py-2 pr-3 text-left">Team</th>
                  <th className="py-2 px-2 text-right">PPM</th>
                  <th className="py-2 px-2 text-right">PTS</th>
                  <th className="py-2 px-2 text-right">GP</th>
                  <th className="py-2 px-2 text-right">W-D-L</th>
                  <th className="py-2 px-2 text-right">GD</th>
                  <th className="py-2 pl-2 pr-2 text-right">Form</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 tabular-nums">
                {standings.map((row, idx) => {
                  const isMe = row.id === team.id;
                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        isMe
                          ? "bg-emerald-500/15 ring-1 ring-inset ring-emerald-500/40"
                          : "hover:bg-slate-800/40"
                      }`}
                    >
                      <td className="py-2.5 pr-2 font-bold text-slate-400">{row.rank ?? idx + 1}</td>
                      <td className="py-2.5 pr-3">
                        <Link href={`/teams/${row.slug}`} className="flex items-center gap-2.5 group">
                          <ClubBadge
                            name={row.club_name}
                            logoUrl={row.club_logo_url}
                            primaryColor={row.club_primary_color}
                            size="xs"
                          />
                          <span
                            className={`font-semibold truncate max-w-[200px] sm:max-w-[240px] ${
                              isMe ? "text-emerald-300" : "text-slate-100 group-hover:text-emerald-300"
                            }`}
                          >
                            {row.name}
                          </span>
                        </Link>
                      </td>
                      <td className="py-2.5 px-2 text-right font-bold text-emerald-300">
                        {row.ppm.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-semibold text-white">{row.points}</td>
                      <td className="py-2.5 px-2 text-right text-slate-300">{row.gp}</td>
                      <td className="py-2.5 px-2 text-right text-slate-300 whitespace-nowrap">
                        {row.wins}-{row.draws}-{row.losses}
                      </td>
                      <td
                        className={`py-2.5 px-2 text-right font-semibold ${
                          row.gd > 0 ? "text-emerald-400" : row.gd < 0 ? "text-rose-400" : "text-slate-400"
                        }`}
                      >
                        {row.gd > 0 ? `+${row.gd}` : row.gd}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <FormPills form={row.form} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Schedule & Results */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display italic font-extrabold text-2xl text-white">SCHEDULE &amp; RESULTS</h2>
            <div className="inline-flex rounded-xl bg-slate-950/90 p-1 border border-slate-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTab("upcoming")}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  tab === "upcoming" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                Upcoming ({upcoming.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("previous")}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  tab === "previous" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                Results ({previous.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("all")}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  tab === "all" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                All ({allMatches.length})
              </button>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {visibleMatches.length === 0 ? (
              <p className="text-sm text-slate-400 py-8 text-center">No matches in this view.</p>
            ) : (
              visibleMatches.map((m) => {
                const isHome = m.home_team_id === team.id;
                const oppName = isHome ? m.away_team_name : m.home_team_name;
                const oppLogo = isHome ? m.away_club_logo : m.home_club_logo;
                const oppColor = isHome ? m.away_club_color : m.home_club_color;
                const oppRecord = isHome ? m.away_record : m.home_record;
                const oppRank = isHome ? m.away_rank : m.home_rank;
                const myScore = isHome ? m.home_score : m.away_score;
                const oppScore = isHome ? m.away_score : m.home_score;

                let resultBadge: { text: string; cls: string } | null = null;
                if (m.status === "final" && myScore !== null && oppScore !== null) {
                  if (myScore > oppScore) {
                    resultBadge = { text: `W ${myScore}-${oppScore}`, cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
                  } else if (myScore < oppScore) {
                    resultBadge = { text: `L ${myScore}-${oppScore}`, cls: "bg-rose-500/20 text-rose-300 border-rose-500/40" };
                  } else {
                    resultBadge = { text: `D ${myScore}-${oppScore}`, cls: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
                  }
                }

                const mapHref = googleMapsUrl(m.venue_name, m.field_name, m.venue_address);

                return (
                  <div
                    key={m.id}
                    onClick={() => setPreviewMatch(m)}
                    className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-emerald-500/40 p-3 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                      <span className="font-medium text-slate-300">
                        {formatDate(m.local_date)}
                        {m.local_time ? ` · ${m.local_time}` : ""}
                      </span>
                      <span className="uppercase text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {isHome ? "Home" : "Away"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ClubBadge name={oppName} logoUrl={oppLogo} primaryColor={oppColor} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-white truncate">
                            {isHome ? "vs " : "@ "}
                            {oppName}
                          </div>
                          {oppRecord && (
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              {oppRank ? `#${oppRank} · ` : ""}
                              {oppRecord}
                            </div>
                          )}
                        </div>
                      </div>

                      {resultBadge ? (
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border tabular-nums shrink-0 ${resultBadge.cls}`}>
                          {resultBadge.text}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 shrink-0">
                          Preview
                        </span>
                      )}
                    </div>

                    {(m.venue_name || m.field_name) && (
                      <div className="mt-2 pt-2 border-t border-slate-800/70 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                          {m.venue_name}
                          {m.field_name ? ` · ${m.field_name}` : ""}
                        </span>
                        {mapHref && (
                          <a
                            href={mapHref}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-cyan-400 hover:underline shrink-0"
                          >
                            Map ↗
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Head-to-Head Match Preview Modal */}
      {previewMatch && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewMatch(null)}
        >
          <div
            className="glass-panel rounded-2xl max-w-lg w-full p-5 sm:p-6 border-emerald-500/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold">
                  Head-to-Head Match Preview
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {formatDate(previewMatch.local_date)}
                  {previewMatch.local_time ? ` · ${previewMatch.local_time} PT` : ""}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMatch(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 mb-5">
              <div className="flex flex-col items-center text-center gap-1.5">
                <ClubBadge
                  name={previewMatch.home_team_name}
                  logoUrl={previewMatch.home_club_logo}
                  primaryColor={previewMatch.home_club_color}
                  size="md"
                />
                <div className="font-bold text-sm text-white leading-tight">{previewMatch.home_team_name}</div>
                {previewHome && (
                  <div className="text-xs text-slate-400 tabular-nums">
                    #{previewHome.rank} · {previewHome.wins}-{previewHome.draws}-{previewHome.losses}
                  </div>
                )}
              </div>

              <div className="text-center">
                {previewMatch.status === "final" && previewMatch.home_score !== null ? (
                  <div className="font-display italic font-extrabold text-3xl text-white tabular-nums">
                    {previewMatch.home_score} – {previewMatch.away_score}
                  </div>
                ) : (
                  <div className="font-display italic font-extrabold text-2xl text-emerald-400">VS</div>
                )}
              </div>

              <div className="flex flex-col items-center text-center gap-1.5">
                <ClubBadge
                  name={previewMatch.away_team_name}
                  logoUrl={previewMatch.away_club_logo}
                  primaryColor={previewMatch.away_club_color}
                  size="md"
                />
                <div className="font-bold text-sm text-white leading-tight">{previewMatch.away_team_name}</div>
                {previewAway && (
                  <div className="text-xs text-slate-400 tabular-nums">
                    #{previewAway.rank} · {previewAway.wins}-{previewAway.draws}-{previewAway.losses}
                  </div>
                )}
              </div>
            </div>

            {previewHome && previewAway ? (
              <div className="space-y-3 border-t border-slate-800 pt-4 text-xs tabular-nums">
                {[
                  {
                    label: "Points / Match",
                    a: previewHome.ppm,
                    b: previewAway.ppm,
                    fmt: (v: number) => v.toFixed(2),
                  },
                  {
                    label: "Goals For / Game",
                    a: previewHome.gp > 0 ? previewHome.gf / previewHome.gp : 0,
                    b: previewAway.gp > 0 ? previewAway.gf / previewAway.gp : 0,
                    fmt: (v: number) => v.toFixed(2),
                  },
                  {
                    label: "Goals Against / Game",
                    a: previewHome.gp > 0 ? previewHome.ga / previewHome.gp : 0,
                    b: previewAway.gp > 0 ? previewAway.ga / previewAway.gp : 0,
                    fmt: (v: number) => v.toFixed(2),
                    lowerIsBetter: true,
                  },
                ].map((stat) => {
                  const maxVal = Math.max(stat.a, stat.b, 0.1);
                  const aPct = Math.round((stat.a / maxVal) * 100);
                  const bPct = Math.round((stat.b / maxVal) * 100);
                  return (
                    <div key={stat.label}>
                      <div className="flex justify-between mb-1 text-slate-300 font-semibold">
                        <span>{stat.fmt(stat.a)}</span>
                        <span className="text-slate-400 font-normal">{stat.label}</span>
                        <span>{stat.fmt(stat.b)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden flex justify-end">
                          <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${aPct}%` }} />
                        </div>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${bPct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between pt-2">
                  <FormPills form={previewHome.form} />
                  <span className="text-slate-400">Last 5 Form</span>
                  <FormPills form={previewAway.form} />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-3">
                Head-to-head division stats available when both clubs share the current division table.
              </p>
            )}

            {/* Common Opponents Scout */}
            {!loadingCommon && commonOpps.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-800 space-y-2">
                <div className="text-[10px] uppercase tracking-wider font-bold text-cyan-300">
                  Common Opponents This Season ({commonOpps.length})
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 text-[11px] tabular-nums">
                  {commonOpps.map((co) => (
                    <div
                      key={co.oppId}
                      className="grid grid-cols-[1fr_minmax(120px,auto)_1fr] items-center gap-2 rounded-lg bg-slate-900/75 border border-slate-800 px-2.5 py-1.5"
                    >
                      <div className="flex flex-wrap gap-1">
                        {co.homeResults.map((r, i) => (
                          <span
                            key={i}
                            className={`px-1.5 py-0.5 rounded font-bold ${
                              r.outcome === "W"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : r.outcome === "L"
                                  ? "bg-rose-500/20 text-rose-300"
                                  : "bg-amber-500/20 text-amber-200"
                            }`}
                          >
                            {r.outcome} {r.score}
                          </span>
                        ))}
                      </div>
                      <div className="text-center text-slate-300 font-semibold truncate">
                        {co.oppSlug ? (
                          <Link
                            href={`/teams/${co.oppSlug}`}
                            onClick={() => setPreviewMatch(null)}
                            className="hover:text-emerald-300"
                          >
                            {co.oppName}
                          </Link>
                        ) : (
                          co.oppName
                        )}
                      </div>
                      <div className="flex flex-wrap justify-end gap-1">
                        {co.awayResults.map((r, i) => (
                          <span
                            key={i}
                            className={`px-1.5 py-0.5 rounded font-bold ${
                              r.outcome === "W"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : r.outcome === "L"
                                  ? "bg-rose-500/20 text-rose-300"
                                  : "bg-amber-500/20 text-amber-200"
                            }`}
                          >
                            {r.outcome} {r.score}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(previewMatch.venue_name || previewMatch.field_name) && (
              <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span className="truncate">
                  {previewMatch.venue_name}
                  {previewMatch.field_name ? ` · ${previewMatch.field_name}` : ""}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  {(() => {
                    const vg = lookupVenueGuide(previewMatch.venue_name);
                    return vg ? (
                      <Link
                        href={`/venues/${vg.slug}`}
                        onClick={() => setPreviewMatch(null)}
                        className="text-emerald-300 hover:underline font-semibold"
                      >
                        Field Guide →
                      </Link>
                    ) : null;
                  })()}
                  {googleMapsUrl(previewMatch.venue_name, previewMatch.field_name, previewMatch.venue_address) && (
                    <a
                      href={googleMapsUrl(previewMatch.venue_name, previewMatch.field_name, previewMatch.venue_address)!}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 hover:underline font-semibold"
                    >
                      Directions ↗
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Share Blurb + Matchday Card Actions */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2">
                Share with Team Chat (TeamSnap / PlayMetrics / WhatsApp)
              </div>
              <MatchShareButtons match={previewMatch} focusTeamSlug={team.slug} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
