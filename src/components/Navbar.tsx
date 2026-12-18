"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  Compass,
  Flame,
  Heart,
  Layers,
  MapPin,
  Menu,
  MessageSquarePlus,
  Scale,
  Search,
  Shield,
  Sparkles,
  Star,
  Trophy,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FeedbackModal } from "./FeedbackModal";
import { GlobalSearch } from "./GlobalSearch";
import { PwaInstallButton } from "./PwaManager";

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

interface NavDropdownItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  tone: string;
  badge?: string;
}

interface NavGroup {
  id: "compete" | "fields" | "tryouts";
  label: string;
  primaryHref: string;
  icon: LucideIcon;
  align?: "left" | "right";
  activePrefixes: string[];
  items: NavDropdownItem[];
  footerTip?: {
    text: string;
    cta: string;
  };
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "compete",
    label: "Compete",
    primaryHref: "/matchday",
    icon: Flame,
    align: "left",
    activePrefixes: ["/matchday", "/leagues", "/clubs", "/teams"],
    items: [
      {
        href: "/matchday",
        label: "Matchday Hub",
        description: "This weekend’s fixtures, marquee clashes, upsets & field weather",
        icon: Flame,
        tone: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
      },
      {
        href: "/leagues",
        label: "Leagues & Standings",
        description: "MLS NEXT, ECNL, RCL & WPL division PPM tables",
        icon: Trophy,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
      },
      {
        href: "/#clubs",
        label: "Browse Clubs",
        description: "All WA clubs & unified cross-league team hubs",
        icon: Compass,
        tone: "text-amber-300 bg-amber-500/15 border-amber-500/30",
      },
      {
        href: "/regions",
        label: "Regional & City Hubs",
        description: "Eastside, Seattle, North/South Sound, Spokane & SW WA",
        icon: MapPin,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
      },
    ],
    footerTip: {
      text: "Open any team for Opponent Scout, What’s at Stake & .ics feeds",
      cta: "Find a team",
    },
  },
  {
    id: "fields",
    label: "Fields & Cups",
    primaryHref: "/venues",
    icon: MapPin,
    align: "left",
    activePrefixes: ["/venues", "/tournaments"],
    items: [
      {
        href: "/venues",
        label: "PNW Venue Guides",
        description: "Parking tips, field maps, turf info & live rain/smoke AQI",
        icon: MapPin,
        tone: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
        badge: "24",
      },
      {
        href: "/venues/starfire",
        label: "Starfire Sports Hub",
        description: "Tukwila’s 14-field flagship complex, cups & live conditions",
        icon: Star,
        tone: "text-amber-300 bg-amber-500/15 border-amber-500/30",
      },
      {
        href: "/tournaments",
        label: "Tournament Calendar",
        description: "2026–27 PNW cups, showcases & one-tap .ics downloads",
        icon: CalendarDays,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
      },
    ],
  },
  {
    id: "tryouts",
    label: "Tryouts & Pathways",
    primaryHref: "/tryouts",
    icon: ClipboardCheck,
    align: "right",
    activePrefixes: ["/tryouts", "/programs", "/guides"],
    items: [
      {
        href: "/tryouts",
        label: "Tryout Hub",
        description: "2026–27 dates, Aug 1–Jul 31 age calculator & .ics reminders",
        icon: Compass,
        tone: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
      },
      {
        href: "/tryouts/compare",
        label: "Compare Clubs",
        description: "Side-by-side 4-club matrix with ladders & commute distance",
        icon: Scale,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
      },
      {
        href: "/guides",
        label: "Parent Guides (101)",
        description: "ECNL vs MLS NEXT vs RCL, WA cost guide & State Cup qualifying",
        icon: ClipboardCheck,
        tone: "text-violet-300 bg-violet-500/15 border-violet-500/30",
      },
      {
        href: "/programs",
        label: "Elite Pathways",
        description: "WYS EPD (ODP), WPL Academy & National Showcase calendar",
        icon: Layers,
        tone: "text-amber-300 bg-amber-500/15 border-amber-500/30",
      },
    ],
  },
];

function isItemActive(pathname: string, href: string): boolean {
  if (href === "/#clubs") return pathname === "/" || pathname.startsWith("/clubs/");
  if (href === "/tryouts") return pathname === "/tryouts";
  if (href === "/venues") return pathname === "/venues";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [pinnedCount, setPinnedCount] = useState(0);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<NavGroup["id"] | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPinnedCount(getStoredWatchlist().length);
    const handler = () => setPinnedCount(getStoredWatchlist().length);
    const openSearchHandler = () => {
      setOpenMenu(null);
      setMobileMenuOpen(false);
      setSearchOpen(true);
    };

    window.addEventListener("wa-watchlist-updated", handler);
    window.addEventListener("storage", handler);
    window.addEventListener("pnw-open-search", openSearchHandler);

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
      window.removeEventListener("pnw-open-search", openSearchHandler);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close menus on Escape or outside click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpenMenu(null), 160);
  };

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const myTeamsActive = pathname.startsWith("/my-teams");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060d18]/90 backdrop-blur-xl print:hidden">
        <div ref={navRef} className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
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

          {/* Desktop Navigation (3 Grouped Dropdowns + My Teams) */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_GROUPS.map((group) => {
              const GroupIcon = group.icon;
              const isOpen = openMenu === group.id;
              const isGroupActive = group.activePrefixes.some((prefix) => pathname.startsWith(prefix));

              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => {
                    cancelClose();
                    setOpenMenu(group.id);
                  }}
                  onMouseLeave={scheduleClose}
                >
                  <div
                    className={`flex items-center rounded-lg border transition-colors ${
                      isGroupActive || isOpen
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : "text-slate-200 hover:text-white hover:bg-slate-800/60 border-transparent"
                    }`}
                  >
                    <Link
                      href={group.primaryHref}
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-1.5 pl-3 pr-1.5 py-2 text-[13px] font-medium whitespace-nowrap"
                    >
                      <GroupIcon className="w-4 h-4 shrink-0" />
                      <span>{group.label}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setOpenMenu((cur) => (cur === group.id ? null : group.id))}
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      aria-label={`Toggle ${group.label} menu`}
                      className="pr-2.5 pl-1 py-2 cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                          isOpen ? "rotate-180 text-emerald-300" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div
                    role="menu"
                    aria-hidden={!isOpen}
                    onMouseEnter={cancelClose}
                    onMouseLeave={scheduleClose}
                    className={`absolute top-full pt-2 w-[340px] z-50 transition-opacity duration-150 ${
                      group.align === "right" ? "right-0" : "left-0"
                    } ${
                      isOpen ? "opacity-100 visible pointer-events-auto" : "opacity-0 invisible pointer-events-none"
                    }`}
                  >
                      <div className="rounded-2xl bg-[#091426]/98 border border-slate-700/80 shadow-2xl shadow-black/70 backdrop-blur-xl p-2 space-y-1">
                        {group.items.map((item) => {
                          const ItemIcon = item.icon;
                          const active = isItemActive(pathname, item.href);
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              role="menuitem"
                              tabIndex={isOpen ? 0 : -1}
                              onClick={() => setOpenMenu(null)}
                              className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors group/item ${
                                active
                                  ? "bg-emerald-500/12 border border-emerald-500/30"
                                  : "hover:bg-slate-800/75 border border-transparent"
                              }`}
                            >
                              <div
                                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${item.tone}`}
                              >
                                <ItemIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`text-sm font-semibold ${
                                      active ? "text-emerald-300" : "text-white group-hover/item:text-emerald-300"
                                    } transition-colors`}
                                  >
                                    {item.label}
                                  </span>
                                  {item.badge && (
                                    <span className="px-1.5 py-0.2 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-400 leading-snug mt-0.5">{item.description}</p>
                              </div>
                            </Link>
                          );
                        })}

                        {group.footerTip && (
                          <div className="pt-1.5 mt-1 border-t border-slate-800/90 px-2.5 pb-1 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-400 leading-snug">{group.footerTip.text}</span>
                            <button
                              type="button"
                              tabIndex={isOpen ? 0 : -1}
                              onClick={() => {
                                setOpenMenu(null);
                                setSearchOpen(true);
                              }}
                              className="shrink-0 text-[11px] font-bold text-emerald-300 hover:text-emerald-200 whitespace-nowrap cursor-pointer"
                            >
                              {group.footerTip.cta} →
                            </button>
                          </div>
                        )}
                      </div>
                  </div>
                </div>
              );
            })}

            {/* Personal Anchor: My Teams */}
            <Link
              href="/my-teams"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                myTeamsActive
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "text-slate-200 hover:text-white hover:bg-slate-800/60 border border-transparent"
              }`}
            >
              <Heart className="w-4 h-4 shrink-0" />
              <span>My Teams</span>
              {pinnedCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-emerald-500 text-slate-950 tabular-nums">
                  {pinnedCount}
                </span>
              )}
            </Link>
          </nav>

          {/* Right Utility Actions (Search, Mobile My Teams, Feedback, Mobile Drawer Toggle) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search teams, clubs, and venues"
              title="Search teams, clubs & venues (⌘K or /)"
              className="flex items-center gap-2 px-2.5 lg:px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80 hover:border-emerald-400/60 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="hidden lg:inline text-slate-400 whitespace-nowrap">Search…</span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Mobile-only direct My Teams button */}
            <Link
              href="/my-teams"
              aria-label="My Teams"
              className={`md:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                myTeamsActive
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "bg-slate-900/80 text-slate-200 border border-slate-700/80 hover:text-white"
              }`}
            >
              <Heart className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>My Teams</span>
              {pinnedCount > 0 && (
                <span className="px-1.5 rounded-full text-[10px] font-bold bg-emerald-500 text-slate-950 tabular-nums">
                  {pinnedCount}
                </span>
              )}
            </Link>

            {/* Desktop Feedback button */}
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 hover:text-cyan-200 transition-colors cursor-pointer"
              title="Submit Beta Feedback"
              aria-label="Submit Beta Feedback"
            >
              <MessageSquarePlus className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline whitespace-nowrap">Feedback</span>
            </button>

            {/* Mobile Menu Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg bg-slate-900/90 border border-slate-700/80 text-slate-200 hover:text-white hover:border-emerald-400/60 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Grouped Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800/90 bg-[#071122]/98 backdrop-blur-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="px-4 py-4 space-y-5">
              {NAV_GROUPS.map((group) => (
                <div key={group.id} className="space-y-2">
                  <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {group.label}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const ItemIcon = item.icon;
                      const active = isItemActive(pathname, item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                            active
                              ? "bg-emerald-500/15 border border-emerald-500/30"
                              : "bg-slate-900/50 border border-slate-800/70 hover:border-slate-700"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${item.tone}`}
                          >
                            <ItemIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className={`text-sm font-semibold ${active ? "text-emerald-300" : "text-white"}`}>
                                {item.label}
                              </span>
                              {item.badge && (
                                <span className="px-1.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 leading-snug mt-0.5">{item.description}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Mobile Quick Utilities */}
              <div className="pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-2.5">
                <Link
                  href="/about#playbooks"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-300"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  How to Use by Role
                </Link>
                <div className="flex items-center gap-2">
                  <PwaInstallButton compact />
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setFeedbackOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 cursor-pointer"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    Feedback
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </>
  );
}
