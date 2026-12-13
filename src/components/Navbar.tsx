"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Shield, Trophy, Heart, Compass, MessageSquarePlus, CalendarDays, Layers, ClipboardCheck, Flame, MapPin, Search } from "lucide-react";
import { FeedbackModal } from "./FeedbackModal";
import { GlobalSearch } from "./GlobalSearch";

const WATCHLIST_KEY = "wa-soccer-watchlist-v1";
let cloudSyncActive = false;

export function setCloudSyncActive(active: boolean) {
  cloudSyncActive = active;
}

export function getStoredWatchlist(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((n) => typeof n === "number" && Number.isFinite(n)) : [];
  } catch {
    return [];
  }
}

export function setStoredWatchlist(ids: number[], opts: { skipCloudPush?: boolean } = {}): number[] {
  const clean = [...new Set(ids.filter((n) => Number.isInteger(n) && n > 0))];
  window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(clean));
  window.dispatchEvent(new CustomEvent("wa-watchlist-updated", { detail: clean }));
  if (cloudSyncActive && !opts.skipCloudPush) {
    fetch("/api/user/watchlist", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamIds: clean }),
      keepalive: true,
    }).catch(() => {});
  }
  return clean;
}

export function mergeStoredWatchlist(ids: number[]): number[] {
  const current = getStoredWatchlist();
  return setStoredWatchlist([...current, ...ids]);
}

export function toggleWatchlistTeam(teamId: number): number[] {
  const current = getStoredWatchlist();
  const next = current.includes(teamId) ? current.filter((id) => id !== teamId) : [...current, teamId];
  return setStoredWatchlist(next);
}

export function Navbar() {
  const pathname = usePathname();
  const [pinnedCount, setPinnedCount] = useState(0);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setPinnedCount(getStoredWatchlist().length);
    const handler = () => setPinnedCount(getStoredWatchlist().length);
    window.addEventListener("wa-watchlist-updated", handler);
    window.addEventListener("storage", handler);

    // Hydrate cross-device cloud watchlist if user is signed in
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) {
          setCloudSyncActive(false);
          return;
        }
        setCloudSyncActive(true);
        const cloudIds: number[] = Array.isArray(data.teamIds) ? data.teamIds : [];
        const localIds = getStoredWatchlist();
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
      })
      .catch(() => {});

    return () => {
      window.removeEventListener("wa-watchlist-updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const links = [
    { href: "/", label: "Clubs", icon: Compass },
    { href: "/matchday", label: "Matchday", icon: Flame },
    { href: "/leagues", label: "Leagues", icon: Trophy },
    { href: "/tryouts", label: "Tryouts", icon: ClipboardCheck },
    { href: "/venues", label: "Venues", icon: MapPin },
    { href: "/tournaments", label: "Tournaments", icon: CalendarDays },
    { href: "/programs", label: "Pathways", icon: Layers },
    { href: "/my-teams", label: "My Family", icon: Heart, badge: pinnedCount },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060d18]/85 backdrop-blur-xl print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 p-[1.5px] shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full rounded-[10px] bg-[#071120] flex items-center justify-center">
              <Shield className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div className="leading-none">
            <div className="font-display italic font-extrabold text-xl tracking-wide text-white">
              PNW <span className="text-emerald-400">SOCCER</span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mt-0.5 hidden 2xl:block">
              pnwsoccer.ai · MLS NEXT · ECNL · RCL · WPL
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search teams, clubs, and venues"
            title="Search teams, clubs & venues (⌘K or /)"
            className="mr-0.5 sm:mr-1 flex items-center gap-2 px-2.5 xl:px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80 hover:border-emerald-400/60 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="hidden xl:inline text-slate-400 whitespace-nowrap">Search…</span>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-400">
              ⌘K
            </kbd>
          </button>
          {links.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                title={item.label}
                className={`relative flex items-center gap-1.5 px-2 xl:px-2.5 py-2 rounded-lg text-xs lg:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline whitespace-nowrap">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-emerald-500 text-slate-950 tabular-nums">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="ml-1 flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs lg:text-[13px] font-semibold whitespace-nowrap shrink-0 bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 hover:text-cyan-200 transition-colors cursor-pointer"
            title="Submit Beta Feedback"
          >
            <MessageSquarePlus className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline whitespace-nowrap">Feedback</span>
          </button>
        </nav>
      </div>
      </header>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </>
  );
}
