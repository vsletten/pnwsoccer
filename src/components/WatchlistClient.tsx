"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Calendar, Heart, MapPin, Trash2, Compass, Share2, Check, Sparkles, X } from "lucide-react";
import type { EnrichedMatch } from "@/lib/queries";
import type { TeamWithClub } from "@/lib/standings";
import { googleMapsUrl } from "@/lib/venues";
import { ClubBadge } from "./ClubBadge";
import { LeaguePill } from "./LeaguePill";
import { getStoredWatchlist, mergeStoredWatchlist, setStoredWatchlist, toggleWatchlistTeam } from "./Navbar";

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

export function WatchlistClient() {
  const [teamIds, setTeamIds] = useState<number[]>([]);
  const [teams, setTeams] = useState<TeamWithClub[]>([]);
  const [matches, setMatches] = useState<EnrichedMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);
  const [pendingImportIds, setPendingImportIds] = useState<number[] | null>(null);

  useEffect(() => {
    // Check for ?teams=12,45,88 cross-device Family Sync Link on mount
    const params = new URLSearchParams(window.location.search);
    const sharedParam = params.get("teams");
    if (sharedParam) {
      const parsed = [
        ...new Set(
          sharedParam
            .split(",")
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => Number.isInteger(n) && n > 0)
        ),
      ].slice(0, 30);

      if (parsed.length > 0) {
        const existing = getStoredWatchlist();
        const sameSet =
          existing.length === parsed.length && parsed.every((id) => existing.includes(id));

        if (existing.length === 0) {
          setStoredWatchlist(parsed);
          setSyncBanner(
            `Loaded ${parsed.length} ${parsed.length === 1 ? "team" : "teams"} from your shared Family Sync Link and saved to this device.`
          );
          window.history.replaceState({}, "", "/my-teams");
        } else if (sameSet) {
          setSyncBanner("Your device is already synced with these family teams.");
          window.history.replaceState({}, "", "/my-teams");
        } else {
          setPendingImportIds(parsed);
        }
      }
    }

    const sync = () => {
      const ids = getStoredWatchlist();
      setTeamIds(ids);
      if (ids.length === 0) {
        setTeams([]);
        setMatches([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      fetch(`/api/watchlist?teams=${ids.join(",")}`)
        .then((r) => r.json())
        .then((data) => {
          setTeams(data.teams || []);
          setMatches(data.matches || []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    };

    sync();
    window.addEventListener("wa-watchlist-updated", sync);
    return () => window.removeEventListener("wa-watchlist-updated", sync);
  }, []);

  async function handleCopySyncLink() {
    if (teamIds.length === 0) return;
    const url = `${window.location.origin}/my-teams?teams=${teamIds.join(",")}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      window.prompt("Copy your Family Sync Link:", url);
    }
  }

  function handleMergeImport() {
    if (!pendingImportIds) return;
    const merged = mergeStoredWatchlist(pendingImportIds);
    setPendingImportIds(null);
    setSyncBanner(`Merged shared link — My Family now tracks ${merged.length} teams on this device.`);
    window.history.replaceState({}, "", "/my-teams");
  }

  function handleReplaceImport() {
    if (!pendingImportIds) return;
    const replaced = setStoredWatchlist(pendingImportIds);
    setPendingImportIds(null);
    setSyncBanner(`Replaced local list with ${replaced.length} teams from the shared Family Sync Link.`);
    window.history.replaceState({}, "", "/my-teams");
  }

  function handleDismissImport() {
    setPendingImportIds(null);
    window.history.replaceState({}, "", "/my-teams");
  }

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
        Loading your pinned family teams...
      </div>
    );
  }

  if (teamIds.length === 0 || teams.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-10 text-center max-w-2xl mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
          <Heart className="w-7 h-7 text-emerald-400" />
        </div>
        <h2 className="font-display italic font-extrabold text-3xl text-white">
          BUILD YOUR FAMILY MATCHDAY HUB
        </h2>
        <p className="text-sm text-slate-300 mt-2 max-w-md mx-auto">
          Got two or three kids playing across MLS NEXT, ECNL, and RCL? Tap{" "}
          <strong className="text-emerald-300">Pin to My Family</strong> on any team page to combine every schedule into
          one weekend itinerary and a single auto-updating <code className="text-cyan-300">.ics</code> calendar feed.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 transition"
        >
          <Compass className="w-4 h-4" /> Find Your Clubs
        </Link>
        <p className="text-xs text-slate-500 mt-4">
          Already pinned teams on another phone or computer? Open your shared Family Sync Link here to load them in one tap.
        </p>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = matches.filter((m) => m.status === "scheduled" && (!m.local_date || m.local_date >= today));
  const recent = matches.filter((m) => m.status === "final").slice(-16).reverse();
  const icsHref = `/api/calendar/watchlist?teams=${teamIds.join(",")}`;

  return (
    <div className="space-y-6">
      {/* Cross-device sync confirmation / conflict banner */}
      {syncBanner && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-4 py-3 flex items-center justify-between gap-3 text-sm text-emerald-200">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            {syncBanner}
          </span>
          <button
            type="button"
            onClick={() => setSyncBanner(null)}
            className="text-emerald-300/70 hover:text-white cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {pendingImportIds && (
        <div className="glass-panel rounded-2xl p-4 border-cyan-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-slate-200">
            <strong className="text-cyan-300">Shared Family Sync Link detected</strong> ({pendingImportIds.length}{" "}
            {pendingImportIds.length === 1 ? "team" : "teams"}). You already have {teamIds.length} pinned on this
            device — how would you like to sync?
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleMergeImport}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition cursor-pointer"
            >
              Merge Teams
            </button>
            <button
              type="button"
              onClick={handleReplaceImport}
              className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition cursor-pointer"
            >
              Replace List
            </button>
            <button
              type="button"
              onClick={handleDismissImport}
              className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Keep Mine
            </button>
          </div>
        </div>
      )}

      {/* Header + Combined ICS & Sync Link CTAs */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-emerald-500/30">
        <div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            MY FAMILY SCHEDULE ({teams.length} {teams.length === 1 ? "TEAM" : "TEAMS"})
          </h2>
          <p className="text-sm text-slate-400">
            Combined chronological schedule across every pinned league — sync to another phone or Apple/Google Calendar.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySyncLink}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
              copiedLink
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                : "bg-slate-900/90 border-slate-700 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300"
            }`}
            title="Copy a link to open these exact pinned teams on another phone or browser"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            {copiedLink ? "Sync Link Copied!" : "Copy Family Sync Link"}
          </button>
          <a
            href={icsHref}
            download="wa-soccer-family.ics"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm hover:bg-cyan-400 transition shadow-lg shadow-cyan-500/20"
          >
            <Calendar className="w-4 h-4" />
            Download Calendar (.ics)
          </a>
        </div>
      </div>

      {/* Pinned Teams Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {teams.map((t) => (
          <div key={t.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
            <Link href={`/teams/${t.slug}`} className="flex items-center gap-3 min-w-0">
              <ClubBadge name={t.club_name} logoUrl={t.club_logo_url} primaryColor={t.club_primary_color} size="sm" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <LeaguePill slug={t.league_slug} label={t.league_short_name} compact />
                  <span className="text-[11px] font-bold text-emerald-300 tabular-nums">
                    {t.rank ? `#${t.rank}` : ""} · {t.wins}-{t.draws}-{t.losses}
                  </span>
                </div>
                <div className="font-bold text-sm text-white truncate mt-1">{t.name}</div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => toggleWatchlistTeam(t.id)}
              className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              title="Remove from My Family"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Upcoming Combined Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-2xl p-5">
          <h3 className="font-display italic font-extrabold text-xl text-white mb-4">
            UPCOMING FAMILY MATCHES ({upcoming.length})
          </h3>
          <div className="space-y-2.5">
            {upcoming.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No upcoming fixtures scheduled right now.</p>
            ) : (
              upcoming.slice(0, 20).map((m) => {
                const mapHref = googleMapsUrl(m.venue_name, m.field_name, m.venue_address);
                return (
                  <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span className="font-semibold text-emerald-300">
                        {formatDate(m.local_date)}
                        {m.local_time ? ` · ${m.local_time}` : ""}
                      </span>
                      <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                    </div>
                    <div className="font-semibold text-sm text-white">
                      {m.home_team_name} <span className="text-slate-500">vs</span> {m.away_team_name}
                    </div>
                    {(m.venue_name || m.field_name) && (
                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                        <span className="truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          {m.venue_name}
                          {m.field_name ? ` · ${m.field_name}` : ""}
                        </span>
                        {mapHref && (
                          <a href={mapHref} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline shrink-0 ml-2">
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
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h3 className="font-display italic font-extrabold text-xl text-white mb-4">
            RECENT RESULTS ({recent.length})
          </h3>
          <div className="space-y-2.5">
            {recent.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No completed results yet.</p>
            ) : (
              recent.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span>{formatDate(m.local_date)}</span>
                    <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-white truncate">{m.home_team_name}</span>
                    <span className="font-display font-extrabold text-base text-emerald-300 tabular-nums shrink-0 px-2">
                      {m.home_score} – {m.away_score}
                    </span>
                    <span className="font-semibold text-white truncate text-right">{m.away_team_name}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
