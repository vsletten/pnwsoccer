"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  MapPin,
  Shield,
  CalendarDays,
  Compass,
  Heart,
  Clock,
  ArrowRight,
  CornerDownLeft,
  Loader2,
} from "lucide-react";
import type {
  SearchClubHit,
  SearchTeamHit,
  SearchTournamentHit,
  SearchVenueHit,
} from "@/app/api/search/route";
import type { TeamWithClub } from "@/lib/standings";
import { ClubBadge } from "./ClubBadge";
import { LeaguePill } from "./LeaguePill";
import { getStoredWatchlist } from "./Navbar";

interface SearchResponse {
  query: string;
  teams: SearchTeamHit[];
  clubs: SearchClubHit[];
  venues: SearchVenueHit[];
  tournaments: SearchTournamentHit[];
  pages: Array<{ href: string; title: string; subtitle: string }>;
}

interface FlatNavItem {
  key: string;
  href: string;
  searchLabel?: string;
}

const RECENT_KEY = "pnw-soccer-recent-searches-v1";
const SUGGESTION_CHIPS = ["Crossfire 2012", "Starfire", "Eastside FC", "Sounders", "Preston", "ECNL"];

function readRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((s) => typeof s === "string" && s.trim().length > 0).slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(q: string): string[] {
  const clean = q.trim();
  if (!clean) return readRecentSearches();
  const next = [clean, ...readRecentSearches().filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function openGlobalSearch() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("pnw-open-search"));
  }
}

export function GlobalSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [pinnedTeams, setPinnedTeams] = useState<TeamWithClub[]>([]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' (outside inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
        return;
      }
      if (!open && e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        const isEditable =
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          (e.target as HTMLElement | null)?.isContentEditable;
        if (!isEditable) {
          e.preventDefault();
          onOpenChange(true);
        }
      }
      if (open && e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      }
    };

    const onCustomOpen = () => onOpenChange(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pnw-open-search", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pnw-open-search", onCustomOpen);
    };
  }, [open, onOpenChange]);

  // On open: focus input, load recent searches & pinned family teams for 1-tap sideline access
  useEffect(() => {
    if (!open) return;
    setRecentSearches(readRecentSearches());
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 20);

    const ids = getStoredWatchlist();
    if (ids.length > 0) {
      fetch(`/api/watchlist?teams=${ids.slice(0, 8).join(",")}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data?.teams)) setPinnedTeams(data.teams);
        })
        .catch(() => {});
    } else {
      setPinnedTeams([]);
    }
  }, [open]);

  // Debounced search fetch with AbortController
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const delay = query.trim() ? 110 : 0;
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: SearchResponse | null) => {
          if (data) {
            setResults(data);
            setActiveIndex(0);
          }
          setLoading(false);
        })
        .catch((err) => {
          if (err?.name !== "AbortError") setLoading(false);
        });
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  // Build flat keyboard-navigable list matching rendered order
  const flatItems = useMemo<FlatNavItem[]>(() => {
    const items: FlatNavItem[] = [];
    const trimmed = query.trim();
    if (!trimmed && pinnedTeams.length > 0) {
      for (const t of pinnedTeams.slice(0, 5)) {
        items.push({ key: `pinned-${t.id}`, href: `/teams/${t.slug}` });
      }
    }
    if (results) {
      for (const t of results.teams) {
        items.push({ key: `team-${t.id}`, href: `/teams/${t.slug}`, searchLabel: trimmed || undefined });
      }
      for (const c of results.clubs) {
        items.push({ key: `club-${c.id}`, href: `/clubs/${c.slug}`, searchLabel: trimmed || undefined });
      }
      for (const v of results.venues) {
        items.push({ key: `venue-${v.slug}`, href: `/venues/${v.slug}`, searchLabel: trimmed || undefined });
      }
      for (const tr of results.tournaments) {
        items.push({
          key: `tourn-${tr.slug}`,
          href: `/tournaments`,
          searchLabel: trimmed || undefined,
        });
      }
      for (const p of results.pages) {
        items.push({ key: `page-${p.href}`, href: p.href, searchLabel: trimmed || undefined });
      }
    }
    return items;
  }, [query, pinnedTeams, results]);

  const indexMap = useMemo(() => {
    const map = new Map<string, number>();
    flatItems.forEach((item, idx) => map.set(item.key, idx));
    return map;
  }, [flatItems]);

  const navigateTo = useCallback(
    (href: string, recordQuery?: string) => {
      if (recordQuery && recordQuery.trim()) {
        setRecentSearches(saveRecentSearch(recordQuery));
      }
      onOpenChange(false);
      router.push(href);
    },
    [onOpenChange, router]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flatItems.length > 0) setActiveIndex((i) => (i + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flatItems.length > 0) setActiveIndex((i) => (i - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === "Enter") {
      const target = flatItems[activeIndex];
      if (target) {
        e.preventDefault();
        navigateTo(target.href, target.searchLabel);
      }
    }
  };

  if (!open) return null;

  const trimmed = query.trim();
  const hasAnyResults =
    (results?.teams.length ?? 0) +
      (results?.clubs.length ?? 0) +
      (results?.venues.length ?? 0) +
      (results?.tournaments.length ?? 0) +
      (results?.pages.length ?? 0) >
    0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-20"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global Search"
    >
      <div
        className="glass-panel rounded-2xl max-w-2xl w-full border-emerald-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800/90 bg-slate-950/70">
          {loading ? (
            <Loader2 className="w-5 h-5 text-emerald-400 animate-spin shrink-0" />
          ) : (
            <Search className="w-5 h-5 text-emerald-400 shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder='Jump to team, club, or venue (e.g. "Crossfire 2012", "Starfire", "Eastside ECNL")...'
            className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder:text-slate-500 focus:outline-none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-400 hover:text-white cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Scrollable Results Area */}
        <div className="overflow-y-auto p-3 sm:p-4 space-y-4">
          {/* Quick Suggestion Chips + Recent Searches when empty */}
          {!trimmed && (
            <div className="space-y-3">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-1.5 px-1">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRecentSearches([]);
                        try {
                          window.localStorage.removeItem(RECENT_KEY);
                        } catch {
                          // ignore
                        }
                      }}
                      className="text-[10px] text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((rs) => (
                      <button
                        key={rs}
                        type="button"
                        onClick={() => setQuery(rs)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-400/50 text-xs text-slate-200 hover:text-emerald-300 transition cursor-pointer"
                      >
                        {rs}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5 px-1">
                  Try Searching
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTION_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setQuery(chip)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 hover:border-emerald-400/60 text-xs font-medium text-emerald-200 hover:text-white transition cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Pinned My Family Teams (Instant Sideline Jump!) */}
          {!trimmed && pinnedTeams.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-300 mb-1.5 px-1 flex items-center gap-1">
                <Heart className="w-3 h-3 fill-emerald-400 text-emerald-400" /> Your Pinned Family Teams
              </div>
              <div className="space-y-1">
                {pinnedTeams.slice(0, 5).map((t) => {
                  const idx = indexMap.get(`pinned-${t.id}`) ?? -1;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                      onClick={() => navigateTo(`/teams/${t.slug}`)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                        active
                          ? "bg-emerald-500/20 border border-emerald-400/40"
                          : "bg-slate-900/70 border border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ClubBadge
                          name={t.club_name}
                          logoUrl={t.club_logo_url}
                          primaryColor={t.club_primary_color}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">{t.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {t.division_name} · {t.wins}-{t.draws}-{t.losses}
                            {t.rank ? ` (#${t.rank})` : ""}
                          </div>
                        </div>
                      </div>
                      <LeaguePill slug={t.league_slug} label={t.league_short_name} compact />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Matching Teams */}
          {results && results.teams.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-300 mb-1.5 px-1">
                Teams ({results.teams.length})
              </div>
              <div className="space-y-1">
                {results.teams.map((t) => {
                  const idx = indexMap.get(`team-${t.id}`) ?? -1;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                      onClick={() => navigateTo(`/teams/${t.slug}`, trimmed)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                        active
                          ? "bg-emerald-500/20 border border-emerald-400/40"
                          : "bg-slate-900/60 border border-slate-800/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ClubBadge
                          name={t.clubName}
                          logoUrl={t.clubLogo}
                          primaryColor={t.clubColor}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">{t.name}</div>
                          <div className="text-[11px] text-slate-400 truncate tabular-nums">
                            {t.divisionName} · {t.record}
                            {t.rank ? ` · #${t.rank}` : ""} · {t.ppm.toFixed(2)} PPM
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <LeaguePill slug={t.leagueSlug} label={t.leagueShortName} compact />
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Matching Clubs */}
          {results && results.clubs.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-cyan-300 mb-1.5 px-1 flex items-center gap-1">
                <Shield className="w-3 h-3" /> {trimmed ? `Clubs (${results.clubs.length})` : "Popular WA Clubs"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {results.clubs.map((c) => {
                  const idx = indexMap.get(`club-${c.id}`) ?? -1;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                      onClick={() => navigateTo(`/clubs/${c.slug}`, trimmed)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                        active
                          ? "bg-cyan-500/15 border border-cyan-400/40"
                          : "bg-slate-900/60 border border-slate-800/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ClubBadge name={c.name} logoUrl={c.logoUrl} primaryColor={c.primaryColor} size="xs" />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">{c.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {c.city || c.region} · {c.teamCount} {c.teamCount === 1 ? "team" : "teams"}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Matching Venues & Field Guides */}
          {results && results.venues.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-amber-300 mb-1.5 px-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {trimmed ? `Venues & Field Guides (${results.venues.length})` : "Featured PNW Complexes"}
              </div>
              <div className="space-y-1">
                {results.venues.map((v) => {
                  const idx = indexMap.get(`venue-${v.slug}`) ?? -1;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={v.slug}
                      type="button"
                      onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                      onClick={() => navigateTo(`/venues/${v.slug}`, trimmed)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                        active
                          ? "bg-amber-500/15 border border-amber-400/40"
                          : "bg-slate-900/60 border border-slate-800/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                          <MapPin className="w-3.5 h-3.5 text-amber-300" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">{v.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {v.city} · {v.surface}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-amber-300/90 shrink-0">Field Guide →</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Matching Tournaments */}
          {results && results.tournaments.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-violet-300 mb-1.5 px-1 flex items-center gap-1">
                <CalendarDays className="w-3 h-3" /> Tournaments ({results.tournaments.length})
              </div>
              <div className="space-y-1">
                {results.tournaments.map((tr) => {
                  const idx = indexMap.get(`tourn-${tr.slug}`) ?? -1;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={tr.slug}
                      type="button"
                      onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                      onClick={() => navigateTo("/tournaments", trimmed)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                        active
                          ? "bg-violet-500/15 border border-violet-400/40"
                          : "bg-slate-900/60 border border-slate-800/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{tr.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {tr.venueName} · {tr.city} · {tr.ageGroups}
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0">{tr.startDate}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Pages */}
          {results && results.pages.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5 px-1 flex items-center gap-1">
                <Compass className="w-3 h-3" /> Quick Jumps
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {results.pages.map((p) => {
                  const idx = indexMap.get(`page-${p.href}`) ?? -1;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={p.href}
                      type="button"
                      onMouseEnter={() => idx >= 0 && setActiveIndex(idx)}
                      onClick={() => navigateTo(p.href, trimmed)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                        active
                          ? "bg-slate-800 border border-emerald-400/40"
                          : "bg-slate-900/50 border border-slate-800/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-100 truncate">{p.title}</div>
                        <div className="text-[11px] text-slate-400 truncate">{p.subtitle}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty Search State */}
          {trimmed && !loading && !hasAnyResults && (
            <div className="py-8 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-200">
                No exact match for &ldquo;{trimmed}&rdquo;
              </div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Try a club name + birth year (like <span className="text-emerald-300">Crossfire 2012</span> or{" "}
                <span className="text-emerald-300">Eastside U15</span>), a league (<span className="text-cyan-300">ECNL</span>), or a field (<span className="text-amber-300">Starfire</span>).
              </p>
            </div>
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="px-4 py-2.5 border-t border-slate-800/80 bg-slate-950/80 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">↑↓</kbd> Navigate
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                <CornerDownLeft className="w-2.5 h-2.5 inline" />
              </kbd>{" "}
              Open
            </span>
            <span>Birth years like 2012 auto-match U15</span>
          </div>
          <span className="text-slate-600">PNW Soccer Instant Search</span>
        </div>
      </div>
    </div>
  );
}
