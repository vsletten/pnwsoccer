"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Calendar,
  Heart,
  MapPin,
  Trash2,
  Compass,
  Share2,
  Check,
  Sparkles,
  X,
  Cloud,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import type { EnrichedMatch } from "@/lib/queries";
import type { TeamWithClub } from "@/lib/standings";
import { googleMapsUrl } from "@/lib/venues";
import { ClubBadge } from "./ClubBadge";
import { LeaguePill } from "./LeaguePill";
import { PwaInstallButton } from "./PwaManager";
import {
  getStoredWatchlist,
  mergeStoredWatchlist,
  setCloudSyncActive,
  setStoredWatchlist,
  toggleWatchlistTeam,
} from "./Navbar";

interface SessionUser {
  id: number;
  provider: "google" | "microsoft";
  email: string | null;
  displayName: string;
}

interface SessionPayload {
  user: SessionUser | null;
  providers: { google: boolean; microsoft: boolean };
  teamIds: number[];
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

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

export function WatchlistClient() {
  const [teamIds, setTeamIds] = useState<number[]>([]);
  const [teams, setTeams] = useState<TeamWithClub[]>([]);
  const [matches, setMatches] = useState<EnrichedMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingImportIds, setPendingImportIds] = useState<number[] | null>(null);
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("signed_in") === "1") {
      setSyncBanner("Signed in! Your pinned family teams now sync automatically across all your devices.");
      window.history.replaceState({}, "", "/my-teams");
    } else if (params.get("auth_error")) {
      const code = params.get("auth_error");
      const msg =
        code === "cancelled"
          ? "Sign-in was cancelled."
          : code === "provider_not_configured"
            ? "That sign-in provider isn't configured yet."
            : "Sign-in could not be completed. Please try again.";
      setAuthError(msg);
      window.history.replaceState({}, "", "/my-teams");
    }

    // Check for ?teams=12,45,88 cross-device Family Sync Link on mount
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
        const sameSet = existing.length === parsed.length && parsed.every((id) => existing.includes(id));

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

    // Load optional cloud auth session
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: SessionPayload | null) => {
        if (!data) return;
        setSession(data);
        if (data.user) {
          setCloudSyncActive(true);
          const localIds = getStoredWatchlist();
          const cloudIds = data.teamIds || [];
          const localHasNew = localIds.some((id) => !cloudIds.includes(id));
          if (localHasNew) {
            const merged = [...new Set([...cloudIds, ...localIds])];
            setStoredWatchlist(merged, { skipCloudPush: true });
            fetch("/api/user/watchlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ teamIds: localIds }),
            }).catch(() => {});
          } else if (cloudIds.length > 0 && cloudIds.join(",") !== localIds.join(",")) {
            setStoredWatchlist(cloudIds, { skipCloudPush: true });
          }
        }
      })
      .catch(() => {});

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

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCloudSyncActive(false);
      setSession((prev) => (prev ? { ...prev, user: null, teamIds: [] } : null));
      setSyncBanner("Signed out. Your pinned teams remain saved locally in this browser.");
    } finally {
      setSigningOut(false);
    }
  }

  const hasAnyOAuth = Boolean(session?.providers.google || session?.providers.microsoft);

  const cloudSyncCard = (
    <section className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-slate-700/70">
      {session?.user ? (
        <>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center font-display font-extrabold text-slate-950 text-base shrink-0">
              {initialsOf(session.user.displayName)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm text-white truncate">{session.user.displayName}</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                  <Cloud className="w-3 h-3" /> Cloud Sync Active
                </span>
              </div>
              <div className="text-xs text-slate-400 truncate mt-0.5">
                {session.user.email ? `${session.user.email} · ` : ""}
                Signed in with {session.user.provider === "google" ? "Google" : "Microsoft"} — teams sync across phones
                &amp; browsers automatically.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 text-xs font-semibold transition cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            {signingOut ? "Signing out..." : "Sign Out"}
          </button>
        </>
      ) : (
        <>
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0 mt-0.5">
              <Cloud className="w-4 h-4 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm text-white">Sync Across Phones &amp; Browsers (Optional)</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                  <ShieldCheck className="w-3 h-3" /> No passwords · No tracking
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                {hasAnyOAuth
                  ? "Sign in with Google or Microsoft to automatically back up and sync your pinned family teams across every device."
                  : "Instant Family Sync Links work right now with zero login — Google & Microsoft one-tap cloud sync will appear here once OAuth keys are enabled."}
              </p>
            </div>
          </div>
          {hasAnyOAuth && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {session?.providers.google && (
                <a
                  href="/api/auth/google?next=/my-teams"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition shadow"
                >
                  <GoogleIcon /> Continue with Google
                </a>
              )}
              {session?.providers.microsoft && (
                <a
                  href="/api/auth/microsoft?next=/my-teams"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-xs hover:border-slate-500 hover:bg-slate-800 transition"
                >
                  <MicrosoftIcon /> Continue with Microsoft
                </a>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {cloudSyncCard}
        <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
          Loading your pinned family teams...
        </div>
      </div>
    );
  }

  if (teamIds.length === 0 || teams.length === 0) {
    return (
      <div className="space-y-6">
        {syncBanner && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-4 py-3 flex items-center justify-between gap-3 text-sm text-emerald-200">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              {syncBanner}
            </span>
            <button type="button" onClick={() => setSyncBanner(null)} className="text-emerald-300/70 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {authError && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 flex items-center justify-between gap-3 text-sm text-rose-200">
            <span>{authError}</span>
            <button type="button" onClick={() => setAuthError(null)} className="text-rose-300/70 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {cloudSyncCard}
        <div className="glass-panel rounded-2xl p-10 text-center max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7 text-emerald-400" />
          </div>
          <h2 className="font-display italic font-extrabold text-3xl text-white">
            BUILD YOUR FAMILY MATCHDAY HUB
          </h2>
          <p className="text-sm text-slate-300 mt-2 max-w-md mx-auto">
            Got two or three kids playing across MLS NEXT, ECNL, and RCL? Tap{" "}
            <strong className="text-emerald-300">Pin to My Family</strong> on any team page to combine every schedule
            into one weekend itinerary and a single auto-updating <code className="text-cyan-300">.ics</code> calendar
            feed.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 transition"
          >
            <Compass className="w-4 h-4" /> Find Your Clubs
          </Link>
          <p className="text-xs text-slate-500 mt-4">
            Already pinned teams on another phone or computer? Open your shared Family Sync Link here to load them in
            one tap.
          </p>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = matches.filter((m) => m.status === "scheduled" && (!m.local_date || m.local_date >= today));
  const recent = matches.filter((m) => m.status === "final").slice(-16).reverse();
  const icsHref = `/api/calendar/watchlist?teams=${teamIds.join(",")}`;

  return (
    <div className="space-y-6">
      {/* Cross-device sync confirmation / error / conflict banners */}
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

      {authError && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 flex items-center justify-between gap-3 text-sm text-rose-200">
          <span>{authError}</span>
          <button
            type="button"
            onClick={() => setAuthError(null)}
            className="text-rose-300/70 hover:text-white cursor-pointer"
            aria-label="Dismiss error"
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

      {/* Optional Google / Microsoft Cloud Sync Bar */}
      {cloudSyncCard}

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
          <PwaInstallButton />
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
