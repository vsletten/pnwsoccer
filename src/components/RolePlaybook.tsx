"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Compass,
  Flame,
  Heart,
  Layers,
  MapPin,
  Scale,
  Search,
  Share2,
  Smartphone,
  Sparkles,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PwaInstallButton } from "./PwaManager";

type RoleId = "parent" | "manager" | "coach" | "player";

interface RoleAction {
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
  href?: string;
  ctaLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  actionType?: "search" | "pwa";
}

interface RoleConfig {
  id: RoleId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  accentActive: string;
  tagline: string;
  actions: RoleAction[];
}

const ROLE_CONFIGS: RoleConfig[] = [
  {
    id: "parent",
    label: "Parent",
    shortLabel: "Parent",
    icon: Heart,
    accentActive: "bg-emerald-500 text-slate-950 shadow-emerald-500/20",
    tagline: "Manage busy multi-kid weekends, sideline logistics, and spring tryout decisions in one place.",
    actions: [
      {
        title: "One Merged Schedule + .ics Feed",
        description:
          "Pin every kid’s team across MLS NEXT, ECNL, RCL & WPL into one chronological weekend view and calendar feed.",
        icon: Calendar,
        tone: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
        href: "/my-teams",
        ctaLabel: "Open My Teams",
      },
      {
        title: "Parking, Maps, Rain & Smoke AQI",
        description:
          "Check 24 PNW complex guides (Starfire, Marymoor, 60 Acres & more) for parking tips and live air quality before you drive.",
        icon: MapPin,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
        href: "/venues",
        ctaLabel: "Browse 24 Venues",
      },
      {
        title: "Compare Clubs & Tryout Checklist",
        description:
          "Compare up to 4 WA clubs side-by-side by league ladder and commute distance, or build a custom question checklist.",
        icon: Scale,
        tone: "text-violet-300 bg-violet-500/15 border-violet-500/30",
        href: "/tryouts/compare",
        ctaLabel: "Compare Clubs",
        secondaryHref: "/tryouts/guide",
        secondaryLabel: "Parent Guide",
      },
    ],
  },
  {
    id: "manager",
    label: "Team Manager",
    shortLabel: "Manager",
    icon: ClipboardList,
    accentActive: "bg-cyan-400 text-slate-950 shadow-cyan-500/20",
    tagline: "Save hours on weekly parent comms, field directions, and tournament planning.",
    actions: [
      {
        title: "TeamSnap Blurbs & 1200×630 Match Cards",
        description:
          "Copy formatted kickoff blurbs or download crisp PNG match cards from Matchday or any team page straight into team chats.",
        icon: Share2,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
        href: "/matchday",
        ctaLabel: "Open Matchday Hub",
      },
      {
        title: "Shareable Field & Parking Links",
        description:
          "Send visiting and home families direct links to Starfire or any PNW complex with parking tips, turf notes, and Google Maps pins.",
        icon: MapPin,
        tone: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
        href: "/venues",
        ctaLabel: "Field Guides",
        secondaryHref: "/venues/starfire",
        secondaryLabel: "Starfire Hub",
      },
      {
        title: "Team .ics Calendars & Cup Deadlines",
        description:
          "Distribute an auto-updating .ics calendar link from your team page and track 2026–27 PNW tournament dates.",
        icon: Compass,
        tone: "text-amber-300 bg-amber-500/15 border-amber-500/30",
        href: "/tournaments",
        ctaLabel: "Tournaments",
        actionType: "search",
        secondaryLabel: "Find Team .ics",
      },
    ],
  },
  {
    id: "coach",
    label: "Coach",
    shortLabel: "Coach",
    icon: Target,
    accentActive: "bg-amber-400 text-slate-950 shadow-amber-500/20",
    tagline: "Prep for Saturday’s opponent with live splits, schedule strength, and division pulse.",
    actions: [
      {
        title: "Opponent Scout (Splits, SoS & Common Foes)",
        description:
          "Open any team page to inspect Home/Away splits, remaining Strength of Schedule, and shared opponent results.",
        icon: Search,
        tone: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
        actionType: "search",
        ctaLabel: "Search Any Team (⌘K)",
      },
      {
        title: "PPM Standings & “What’s at Stake”",
        description:
          "Scan live PPM tables across MLS NEXT, ECNL, RCL & WPL and simulate exact Win/Draw/Loss rank movements.",
        icon: Trophy,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
        href: "/leagues",
        ctaLabel: "Explore Leagues",
      },
      {
        title: "Weekend Marquee Clashes & Upsets",
        description:
          "Spot top-of-the-table matchups, recent upsets, hot win streaks, and Puget Sound field weather in one scan.",
        icon: Flame,
        tone: "text-amber-300 bg-amber-500/15 border-amber-500/30",
        href: "/matchday",
        ctaLabel: "This Weekend",
      },
    ],
  },
  {
    id: "player",
    label: "Player / Athlete",
    shortLabel: "Player",
    icon: Zap,
    accentActive: "bg-violet-400 text-slate-950 shadow-violet-500/20",
    tagline: "Track your matchups, scout upcoming opponents, and keep schedules offline on your phone.",
    actions: [
      {
        title: "Follow Your Team & Head-to-Head",
        description:
          "Jump straight to your squad to see Last-5 form, head-to-head previews, and pin your team to My Teams.",
        icon: Users,
        tone: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
        actionType: "search",
        ctaLabel: "Find Your Team (⌘K)",
      },
      {
        title: "One-Tap Sideline App (Works Offline)",
        description:
          "Add PNW Soccer to your phone home screen — zero App Store download, with offline caching for low-signal fields.",
        icon: Smartphone,
        tone: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
        actionType: "pwa",
        secondaryHref: "/my-teams",
        secondaryLabel: "My Teams Hub",
      },
      {
        title: "WYS EPD, WPL Academy & Showcases",
        description:
          "Explore Washington’s supplemental state ID programs, birth-year rules, and the 2026–27 national showcase calendar.",
        icon: Layers,
        tone: "text-violet-300 bg-violet-500/15 border-violet-500/30",
        href: "/programs",
        ctaLabel: "Explore Pathways",
      },
    ],
  },
];

const COLLAPSED_KEY = "pnw-role-playbook-collapsed-v1";
const TAB_KEY = "pnw-role-playbook-tab-v1";

function openGlobalSearch() {
  window.dispatchEvent(new CustomEvent("pnw-open-search"));
}

export function RolePlaybook({ variant = "homepage" }: { variant?: "homepage" | "full" }) {
  const [role, setRole] = useState<RoleId>("parent");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const savedTab = window.localStorage.getItem(TAB_KEY) as RoleId | null;
      if (savedTab && ROLE_CONFIGS.some((r) => r.id === savedTab)) {
        setRole(savedTab);
      }
      if (variant === "homepage") {
        const savedCollapsed = window.localStorage.getItem(COLLAPSED_KEY);
        if (savedCollapsed === "1") setCollapsed(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [variant]);

  const handleSelectRole = (next: RoleId) => {
    setRole(next);
    try {
      window.localStorage.setItem(TAB_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleToggleCollapsed = (next: boolean) => {
    setCollapsed(next);
    try {
      window.localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
  };

  const activeRole = ROLE_CONFIGS.find((r) => r.id === role) ?? ROLE_CONFIGS[0];

  if (variant === "homepage" && collapsed) {
    return (
      <section className="glass-panel rounded-xl px-4 py-2.5 border-slate-800/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            <strong className="text-white">How to use PNW Soccer:</strong> Quick workflows for Parents, Team Managers,
            Coaches &amp; Players
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleToggleCollapsed(false)}
          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:text-emerald-200 transition cursor-pointer"
        >
          Show Playbooks
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </section>
    );
  }

  return (
    <section
      id="playbooks"
      className="glass-panel rounded-2xl p-4 sm:p-5 border-slate-700/70 scroll-mt-20 space-y-4"
    >
      {/* Header Row + Role Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <Sparkles className="w-3.5 h-3.5" />
            {variant === "full" ? "How to Use PNW Soccer · By Role" : "Quick Start · Choose Your Role"}
          </div>
          <p className="text-xs sm:text-sm text-slate-300">{activeRole.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Choose your soccer role"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-900/90 p-1 border border-slate-800"
          >
            {ROLE_CONFIGS.map((r) => {
              const Icon = r.icon;
              const isSelected = r.id === role;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectRole(r.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isSelected ? `${r.accentActive} shadow` : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{r.label}</span>
                  <span className="sm:hidden">{r.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {variant === "homepage" && (
            <button
              type="button"
              onClick={() => handleToggleCollapsed(true)}
              aria-label="Hide role quick start"
              title="Minimize quick start bar"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-400 hover:text-white hover:bg-slate-800/70 transition cursor-pointer"
            >
              <span>Hide</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3 Role Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {activeRole.actions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <div
              key={`${activeRole.id}-${action.title}`}
              className="rounded-xl bg-slate-900/75 border border-slate-800/90 hover:border-slate-700 p-4 flex flex-col justify-between gap-3 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${action.tone}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Step {idx + 1}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white leading-snug">{action.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{action.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                {action.actionType === "pwa" ? (
                  <>
                    <PwaInstallButton compact />
                    {action.secondaryHref && action.secondaryLabel && (
                      <Link
                        href={action.secondaryHref}
                        className="font-semibold text-slate-400 hover:text-white transition"
                      >
                        {action.secondaryLabel} →
                      </Link>
                    )}
                  </>
                ) : action.actionType === "search" && !action.href ? (
                  <button
                    type="button"
                    onClick={openGlobalSearch}
                    className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:text-emerald-200 transition cursor-pointer"
                  >
                    {action.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <>
                    {action.href && action.ctaLabel && (
                      <Link
                        href={action.href}
                        className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:text-emerald-200 transition"
                      >
                        {action.ctaLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    {action.secondaryHref && action.secondaryLabel && (
                      <Link
                        href={action.secondaryHref}
                        className="font-semibold text-cyan-300 hover:text-cyan-200 transition"
                      >
                        {action.secondaryLabel} →
                      </Link>
                    )}
                    {action.actionType === "search" && action.secondaryLabel && (
                      <button
                        type="button"
                        onClick={openGlobalSearch}
                        className="font-semibold text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
                      >
                        {action.secondaryLabel} →
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
