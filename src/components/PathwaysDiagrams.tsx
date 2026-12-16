"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  ExternalLink,
  GitBranch,
  Info,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { ShowcaseEventDef } from "@/lib/programs";

type PathwayFilter = "all" | "boys" | "girls" | "supplemental";

interface NodeDetail {
  id: string;
  title: string;
  badge: string;
  description: string;
  href: string;
  cta: string;
}

const NODE_DETAILS: Record<string, NodeDetail> = {
  outcomes: {
    id: "outcomes",
    title: "College Recruiting, MLS Academies & USYNT Scouting",
    badge: "Top Outcomes",
    description:
      "National showcases, playoff brackets (including the 2027 ECNL Boys Playoffs in Seattle), and national ID camps give Washington players direct exposure to college coaches and U.S. Soccer scouts.",
    href: "#showcase-calendar",
    cta: "Jump to 2026–27 Showcases",
  },
  "mls-next": {
    id: "mls-next",
    title: "MLS NEXT (Pro Pathway & Academy Division)",
    badge: "Tier 1 · Boys U13–U19",
    description:
      "Boys national platform spanning Sounders FC Academy (Pro Pathway) and top WA Academy Division clubs competing in PNW play, MLS NEXT Fest, Flex, and Cup.",
    href: "/leagues?league=mls-next",
    cta: "Explore MLS NEXT Standings",
  },
  ecnl: {
    id: "ecnl",
    title: "ECNL & ECNL Regional League (Northwest)",
    badge: "Tier 1 · Boys & Girls U13–U19",
    description:
      "Premier college-recruiting national league across WA, OR, ID, and UT featuring Crossfire, Eastside FC, PacNW, Seattle United, WPFC, and Snohomish.",
    href: "/leagues?league=ecnl",
    cta: "Explore ECNL Standings",
  },
  rcl: {
    id: "rcl",
    title: "Regional Club League (RCL)",
    badge: "Tier 2 · WYS / USYS · U10–U19",
    description:
      "Washington Youth Soccer's statewide league across Divisions D1–D5 with 20+ member clubs — the core competitive ladder for both boys and girls across WA.",
    href: "/leagues?league=rcl",
    cta: "Explore RCL Standings",
  },
  wpl: {
    id: "wpl",
    title: "Washington Premier League (WPL)",
    badge: "Tier 2 · US Club Soccer · U9–U19",
    description:
      "Statewide US Club Soccer league featuring Super League, Classic, and Copa brackets with direct pathways to NPL, Surf Cup, and WPL Academy scouting.",
    href: "/leagues?league=wpl",
    cta: "Explore WPL Hub",
  },
  grassroots: {
    id: "grassroots",
    title: "Grassroots, Rec & Local Club Foundations (U6–U12)",
    badge: "Entry & Development",
    description:
      "Community rec programs, mod soccer, and junior academy pools where players build fundamentals before entering RCL, WPL, or national club tryouts.",
    href: "/tryouts",
    cta: "Open WA Tryout Hub",
  },
  epd: {
    id: "epd",
    title: "WYS EPD (USYS Olympic Development Program)",
    badge: "Supplemental · Calendar Birth Years",
    description:
      "Runs alongside your home club (~1x/mo Sep–May) on a Jan 1–Dec 31 birth-year matrix. August tryouts select WA state pools for January's ODP Far West Championships in Mesa, AZ.",
    href: "#wys-epd",
    cta: "Read WYS EPD Details",
  },
  "wpl-academy": {
    id: "wpl-academy",
    title: "WPL Academy & US Club Soccer PDP / id2",
    badge: "Supplemental · US Club Soccer",
    description:
      "Supplemental elite training and regional scouting track (via DOC recommendations & WPL/NPL play) funneling standout WA players into NW PDP events and fully-funded national id2 Player Camps.",
    href: "#wpl-academy",
    cta: "Read WPL Academy Details",
  },
};

const FILTER_NOTES: Record<PathwayFilter, string> = {
  all: "Click any node to inspect how Washington's weekly club leagues and parallel state selection programs connect.",
  boys: "Boys can climb through RCL/WPL into MLS NEXT or ECNL/RL NW — and add WYS EPD or WPL Academy without leaving their club.",
  girls:
    "Girls Tier 1 national club play in WA centers on ECNL / ECNL RL NW alongside RCL & WPL, with full access to both WYS EPD and WPL Academy.",
  supplemental:
    "Neither WYS EPD nor WPL Academy replaces your home club — both run on top of RCL, WPL, ECNL, or MLS NEXT schedules.",
};

export function PathwayMapSection() {
  const [filter, setFilter] = useState<PathwayFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isHighlighted = (nodeId: string): boolean => {
    if (filter === "all") return true;
    if (filter === "boys") return true;
    if (filter === "girls") return nodeId !== "mls-next";
    if (filter === "supplemental") return nodeId === "epd" || nodeId === "wpl-academy" || nodeId === "outcomes";
    return true;
  };

  const nodeOpacity = (nodeId: string) => (isHighlighted(nodeId) ? 1 : 0.28);
  const activeDetail = selectedId ? NODE_DETAILS[selectedId] : null;

  return (
    <section className="space-y-5">
      {/* Diagram 1: Pathway Architecture */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-4 border-cyan-500/25">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <GitBranch className="w-3.5 h-3.5" /> Interactive Pathway Map
            </div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
              WASHINGTON CLUB PYRAMID + PARALLEL SELECTION TRACKS
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{FILTER_NOTES[filter]}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All Pathways" },
                { id: "boys", label: "Boys Track" },
                { id: "girls", label: "Girls Track" },
                { id: "supplemental", label: "Supplemental ID" },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-cyan-500/20 text-cyan-200 border-cyan-400/50"
                      : "bg-slate-900/75 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive SVG Wrapper */}
        <div className="overflow-x-auto -mx-2 px-2 pb-1">
          <svg
            viewBox="0 0 960 476"
            className="w-full min-w-[760px] h-auto select-none"
            role="img"
            aria-label="Diagram showing Washington youth soccer weekly club pyramid (Grassroots, RCL, WPL, MLS NEXT, ECNL) alongside parallel supplemental selection programs (WYS EPD and WPL Academy)"
          >
            <defs>
              <linearGradient id="bgClubZone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f2537" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#0b1526" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="bgIdZone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e1538" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#0b1526" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="outcomesGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.22" />
              </linearGradient>
              <marker id="arrowCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#38bdf8" />
              </marker>
              <marker id="arrowEmerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#34d399" />
              </marker>
              <marker id="arrowViolet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#a78bfa" />
              </marker>
            </defs>

            {/* Zone 1 Background: Weekly Club League Pyramid */}
            <rect
              x="12"
              y="10"
              width="552"
              height="456"
              rx="18"
              fill="url(#bgClubZone)"
              stroke="rgba(56,189,248,0.22)"
              strokeWidth="1.2"
            />
            <text x="30" y="34" fill="#7dd3fc" fontSize="11" fontWeight="800" letterSpacing="1.2">
              WEEKLY CLUB LEAGUE PYRAMID
            </text>
            <text x="546" y="34" textAnchor="end" fill="#94a3b8" fontSize="10.5" fontWeight="600">
              Primary Home Club · Aug 1–Jul 31 Matrix
            </text>

            {/* Zone 2 Background: Parallel Supplemental Tracks */}
            <rect
              x="612"
              y="10"
              width="336"
              height="456"
              rx="18"
              fill="url(#bgIdZone)"
              stroke="rgba(167,139,250,0.28)"
              strokeWidth="1.2"
            />
            <text x="630" y="34" fill="#c4b5fd" fontSize="11" fontWeight="800" letterSpacing="1.2">
              PARALLEL SELECTION &amp; ID TRACKS
            </text>
            <text x="930" y="34" textAnchor="end" fill="#94a3b8" fontSize="10.5" fontWeight="600">
              Stay With Your Club
            </text>

            {/* Dashed Bridge Connectors between Club Pyramid and Supplemental Tracks */}
            <g opacity={filter === "supplemental" ? 1 : 0.78}>
              {/* Bridge to WYS EPD */}
              <path
                d="M 548 176 C 584 176, 586 150, 626 150"
                fill="none"
                stroke="#34d399"
                strokeWidth="2"
                strokeDasharray="5 4"
                markerEnd="url(#arrowEmerald)"
              />
              <path
                d="M 548 294 C 586 294, 586 164, 626 164"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.75"
                strokeDasharray="5 4"
                opacity="0.85"
                markerEnd="url(#arrowEmerald)"
              />
              {/* Bridge to WPL Academy */}
              <path
                d="M 548 318 C 586 318, 586 336, 626 336"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="2"
                strokeDasharray="5 4"
                markerEnd="url(#arrowViolet)"
              />
              {/* Label pill on bridge */}
              <rect
                x="566"
                y="222"
                width="44"
                height="34"
                rx="8"
                fill="#060d18"
                stroke="rgba(148,163,184,0.38)"
                strokeWidth="1"
              />
              <text x="588" y="237" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="800">
                RUNS
              </text>
              <text x="588" y="249" textAnchor="middle" fill="#34d399" fontSize="8.5" fontWeight="800">
                ON TOP
              </text>
            </g>

            {/* Club Pyramid Vertical Arrows */}
            <g opacity={filter === "supplemental" ? 0.25 : 0.88}>
              {/* Grassroots -> RCL & WPL */}
              <line x1="154" y1="388" x2="154" y2="349" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrowCyan)" />
              <line x1="422" y1="388" x2="422" y2="349" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrowCyan)" />

              {/* RCL -> MLS NEXT & ECNL */}
              <line
                x1="154"
                y1="262"
                x2="154"
                y2="223"
                stroke="#34d399"
                strokeWidth="1.8"
                opacity={filter === "girls" ? 0.25 : 1}
                markerEnd="url(#arrowEmerald)"
              />
              <path
                d="M 220 262 C 250 241, 310 241, 355 223"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.6"
                strokeDasharray="3 3"
                markerEnd="url(#arrowEmerald)"
              />

              {/* WPL -> ECNL & MLS NEXT */}
              <line x1="422" y1="262" x2="422" y2="223" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#arrowEmerald)" />
              <path
                d="M 355 262 C 315 241, 260 241, 215 223"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.6"
                strokeDasharray="3 3"
                opacity={filter === "girls" ? 0.25 : 1}
                markerEnd="url(#arrowEmerald)"
              />

              {/* Tier 1 -> Outcomes */}
              <line
                x1="154"
                y1="136"
                x2="154"
                y2="105"
                stroke="#34d399"
                strokeWidth="1.8"
                opacity={filter === "girls" ? 0.25 : 1}
                markerEnd="url(#arrowEmerald)"
              />
              <line x1="422" y1="136" x2="422" y2="105" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#arrowEmerald)" />
            </g>

            {/* TOP OUTCOMES BOX */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("outcomes")}
              onClick={() => setSelectedId("outcomes")}
            >
              <rect
                x="28"
                y="50"
                width="520"
                height="52"
                rx="12"
                fill="url(#outcomesGrad)"
                stroke={selectedId === "outcomes" ? "#34d399" : "rgba(52,211,153,0.45)"}
                strokeWidth={selectedId === "outcomes" ? "2.2" : "1.3"}
              />
              <text x="288" y="72" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800" letterSpacing="0.6">
                COLLEGE RECRUITING · MLS ACADEMIES · USYNT SCOUTING
              </text>
              <text x="288" y="90" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
                MLS NEXT Fest &amp; Cup · ECNL National Playoffs (2027 Boys in Seattle) · National ID Pools
              </text>
            </g>

            {/* TIER 1: MLS NEXT */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("mls-next")}
              onClick={() => setSelectedId("mls-next")}
            >
              <rect
                x="28"
                y="136"
                width="252"
                height="84"
                rx="12"
                fill="#0d1b2f"
                stroke={selectedId === "mls-next" ? "#34d399" : "rgba(16,185,129,0.45)"}
                strokeWidth={selectedId === "mls-next" ? "2.2" : "1.3"}
              />
              <rect x="28" y="136" width="252" height="4" rx="2" fill="#10b981" />
              <text x="42" y="158" fill="#34d399" fontSize="10" fontWeight="800" letterSpacing="0.8">
                TIER 1 · BOYS U13–U19
              </text>
              <text x="42" y="178" fill="#ffffff" fontSize="15" fontWeight="800">
                MLS NEXT
              </text>
              <text x="42" y="196" fill="#cbd5e1" fontSize="11">
                Pro Pathway (Sounders FC)
              </text>
              <text x="42" y="211" fill="#94a3b8" fontSize="10.5">
                &amp; Academy Div (WA Clubs)
              </text>
            </g>

            {/* TIER 1: ECNL & ECNL RL */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("ecnl")}
              onClick={() => setSelectedId("ecnl")}
            >
              <rect
                x="296"
                y="136"
                width="252"
                height="84"
                rx="12"
                fill="#0d1b2f"
                stroke={selectedId === "ecnl" ? "#34d399" : "rgba(16,185,129,0.45)"}
                strokeWidth={selectedId === "ecnl" ? "2.2" : "1.3"}
              />
              <rect x="296" y="136" width="252" height="4" rx="2" fill="#10b981" />
              <text x="310" y="158" fill="#34d399" fontSize="10" fontWeight="800" letterSpacing="0.8">
                TIER 1 · BOYS &amp; GIRLS U13–U19
              </text>
              <text x="310" y="178" fill="#ffffff" fontSize="15" fontWeight="800">
                ECNL &amp; ECNL RL NW
              </text>
              <text x="310" y="196" fill="#cbd5e1" fontSize="11">
                WA / OR / ID / UT Conference
              </text>
              <text x="310" y="211" fill="#94a3b8" fontSize="10.5">
                Crossfire, Eastside, PacNW, SU, WPFC
              </text>
            </g>

            {/* TIER 2: RCL */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("rcl")}
              onClick={() => setSelectedId("rcl")}
            >
              <rect
                x="28"
                y="262"
                width="252"
                height="84"
                rx="12"
                fill="#0d1b2f"
                stroke={selectedId === "rcl" ? "#38bdf8" : "rgba(56,189,248,0.4)"}
                strokeWidth={selectedId === "rcl" ? "2.2" : "1.3"}
              />
              <rect x="28" y="262" width="252" height="4" rx="2" fill="#38bdf8" />
              <text x="42" y="284" fill="#38bdf8" fontSize="10" fontWeight="800" letterSpacing="0.8">
                TIER 2 · WYS / USYS · U10–U19
              </text>
              <text x="42" y="304" fill="#ffffff" fontSize="15" fontWeight="800">
                Regional Club League (RCL)
              </text>
              <text x="42" y="322" fill="#cbd5e1" fontSize="11">
                Boys &amp; Girls · Divisions D1–D5
              </text>
              <text x="42" y="337" fill="#94a3b8" fontSize="10.5">
                20+ Washington Youth Soccer Clubs
              </text>
            </g>

            {/* TIER 2: WPL */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("wpl")}
              onClick={() => setSelectedId("wpl")}
            >
              <rect
                x="296"
                y="262"
                width="252"
                height="84"
                rx="12"
                fill="#0d1b2f"
                stroke={selectedId === "wpl" ? "#38bdf8" : "rgba(56,189,248,0.4)"}
                strokeWidth={selectedId === "wpl" ? "2.2" : "1.3"}
              />
              <rect x="296" y="262" width="252" height="4" rx="2" fill="#38bdf8" />
              <text x="310" y="284" fill="#38bdf8" fontSize="10" fontWeight="800" letterSpacing="0.8">
                TIER 2 · US CLUB · U9–U19
              </text>
              <text x="310" y="304" fill="#ffffff" fontSize="15" fontWeight="800">
                WA Premier League (WPL)
              </text>
              <text x="310" y="322" fill="#cbd5e1" fontSize="11">
                Super League, Classic &amp; Copa
              </text>
              <text x="310" y="337" fill="#94a3b8" fontSize="10.5">
                Direct NPL &amp; Surf Cup Pathways
              </text>
            </g>

            {/* BASE: GRASSROOTS & REC */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("grassroots")}
              onClick={() => setSelectedId("grassroots")}
            >
              <rect
                x="28"
                y="388"
                width="520"
                height="62"
                rx="12"
                fill="#0b1628"
                stroke={selectedId === "grassroots" ? "#94a3b8" : "rgba(148,163,184,0.28)"}
                strokeWidth={selectedId === "grassroots" ? "2" : "1.2"}
              />
              <text x="288" y="414" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="800" letterSpacing="0.5">
                GRASSROOTS, REC &amp; LOCAL CLUB FOUNDATIONS (U6–U12)
              </text>
              <text x="288" y="434" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                Community Rec · Mod Soccer · Junior Academy Pools · Spring Competitive Tryouts
              </text>
            </g>

            {/* PARALLEL TRACK A: WYS EPD (USYS ODP) */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("epd")}
              onClick={() => setSelectedId("epd")}
            >
              <rect
                x="628"
                y="50"
                width="304"
                height="196"
                rx="14"
                fill="#0b1d24"
                stroke={selectedId === "epd" ? "#34d399" : "rgba(16,185,129,0.45)"}
                strokeWidth={selectedId === "epd" ? "2.2" : "1.3"}
              />
              <rect x="628" y="50" width="304" height="4" rx="2" fill="#10b981" />
              <text x="642" y="72" fill="#34d399" fontSize="10.5" fontWeight="800" letterSpacing="0.8">
                WYS EPD (USYS ODP) · BIRTH-YEAR MATRIX
              </text>

              {/* Step 1 */}
              <rect x="642" y="84" width="276" height="40" rx="8" fill="#0f2930" stroke="rgba(52,211,153,0.28)" />
              <text x="654" y="101" fill="#ffffff" fontSize="11.5" fontWeight="700">
                1. Aug Open Tryouts → Monthly WA Pools
              </text>
              <text x="654" y="116" fill="#94a3b8" fontSize="10">
                ~1x/mo Sep–May · 2009–2016 Birth Years
              </text>

              <line x1="780" y1="124" x2="780" y2="136" stroke="#34d399" strokeWidth="1.5" markerEnd="url(#arrowEmerald)" />

              {/* Step 2 */}
              <rect x="642" y="138" width="276" height="40" rx="8" fill="#0f2930" stroke="rgba(52,211,153,0.28)" />
              <text x="654" y="155" fill="#ffffff" fontSize="11.5" fontWeight="700">
                2. ODP Far West Championships (Jan)
              </text>
              <text x="654" y="170" fill="#94a3b8" fontSize="10">
                Mesa, AZ · WA vs. Cal South, OR, UT, AZ, NV
              </text>

              <line x1="780" y1="178" x2="780" y2="190" stroke="#34d399" strokeWidth="1.5" markerEnd="url(#arrowEmerald)" />

              {/* Step 3 */}
              <rect x="642" y="192" width="276" height="42" rx="8" fill="#123438" stroke="rgba(52,211,153,0.45)" />
              <text x="654" y="210" fill="#6ee7b7" fontSize="11.5" fontWeight="700">
                3. USYS West Region &amp; National ODP
              </text>
              <text x="654" y="225" fill="#cbd5e1" fontSize="10">
                Regional ID Camps + Spring Friendship Cups
              </text>
            </g>

            {/* PARALLEL TRACK B: WPL ACADEMY (US CLUB PDP / id2) */}
            <g
              className="cursor-pointer transition-opacity"
              opacity={nodeOpacity("wpl-academy")}
              onClick={() => setSelectedId("wpl-academy")}
            >
              <rect
                x="628"
                y="262"
                width="304"
                height="188"
                rx="14"
                fill="#17132c"
                stroke={selectedId === "wpl-academy" ? "#a78bfa" : "rgba(139,92,246,0.45)"}
                strokeWidth={selectedId === "wpl-academy" ? "2.2" : "1.3"}
              />
              <rect x="628" y="262" width="304" height="4" rx="2" fill="#8b5cf6" />
              <text x="642" y="284" fill="#c4b5fd" fontSize="10.5" fontWeight="800" letterSpacing="0.8">
                WPL ACADEMY · US CLUB PDP &amp; id2
              </text>

              {/* Step 1 */}
              <rect x="642" y="296" width="276" height="38" rx="8" fill="#21193d" stroke="rgba(167,139,250,0.28)" />
              <text x="654" y="313" fill="#ffffff" fontSize="11.5" fontWeight="700">
                1. DOC Recs &amp; WPL / NPL Scouting
              </text>
              <text x="654" y="327" fill="#94a3b8" fontSize="10">
                U12–U19 Pools · Seasonal Supplemental ID
              </text>

              <line x1="780" y1="334" x2="780" y2="346" stroke="#a78bfa" strokeWidth="1.5" markerEnd="url(#arrowViolet)" />

              {/* Step 2 */}
              <rect x="642" y="348" width="276" height="38" rx="8" fill="#21193d" stroke="rgba(167,139,250,0.28)" />
              <text x="654" y="365" fill="#ffffff" fontSize="11.5" fontWeight="700">
                2. Northwest PDP &amp; id2 ID Sessions
              </text>
              <text x="654" y="379" fill="#94a3b8" fontSize="10">
                Puget Sound Spring Evaluations · Target Years
              </text>

              <line x1="780" y1="386" x2="780" y2="398" stroke="#a78bfa" strokeWidth="1.5" markerEnd="url(#arrowViolet)" />

              {/* Step 3 */}
              <rect x="642" y="400" width="276" height="38" rx="8" fill="#2b1e4f" stroke="rgba(167,139,250,0.45)" />
              <text x="654" y="417" fill="#ddd6fe" fontSize="11.5" fontWeight="700">
                3. National id2 Player Camps
              </text>
              <text x="654" y="431" fill="#cbd5e1" fontSize="10">
                Fully-Funded · U.S. National &amp; Pro Scouts
              </text>
            </g>
          </svg>
        </div>

        {/* Interactive Inspector Footer */}
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {activeDetail ? (
            <>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-white">{activeDetail.title}</span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    {activeDetail.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{activeDetail.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={activeDetail.href}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 text-xs font-bold transition"
                >
                  {activeDetail.cta} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="text-[11px] text-slate-400 hover:text-white px-2 py-1 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 w-full text-xs text-slate-400">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                  Tier 1 National / WYS EPD
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" />
                  Tier 2 Statewide (RCL &amp; WPL)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-violet-400 inline-block" />
                  WPL Academy / id2
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 border-t-2 border-dashed border-emerald-400 inline-block" />
                  Supplemental (keep home club)
                </span>
              </div>
              <span className="text-[11px] text-cyan-300/90 font-medium">Tip: click any box above for details</span>
            </div>
          )}
        </div>
      </div>

      {/* Diagram 2: Age-Cutoff Matrix Comparison */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3 border-amber-500/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Info className="w-3.5 h-3.5" /> 2026–27 Age-Cutoff Visual Guide
            </div>
            <h3 className="font-display italic font-extrabold text-xl sm:text-2xl text-white mt-0.5">
              CLUB SCHOOL-YEAR CUTOFF VS. WYS EPD BIRTH-YEAR POOLS
            </h3>
          </div>
          <Link
            href="/tryouts"
            className="text-xs font-semibold text-amber-300 hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
          >
            Check exact age group in Tryout Hub <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <svg
            viewBox="0 0 920 212"
            className="w-full min-w-[680px] h-auto select-none"
            role="img"
            aria-label="Visual comparison of Club Soccer Aug 1 to Jul 31 school-year age cutoffs versus WYS EPD Jan 1 to Dec 31 calendar birth-year pools"
          >
            {/* Month column grid */}
            {["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].map((m, idx) => {
              const x = 188 + idx * 60;
              return (
                <g key={m}>
                  <line
                    x1={x}
                    y1="26"
                    x2={x}
                    y2="174"
                    stroke={idx === 7 ? "rgba(251,191,36,0.65)" : "rgba(148,163,184,0.12)"}
                    strokeWidth={idx === 7 ? "2" : "1"}
                    strokeDasharray={idx === 7 ? "5 4" : undefined}
                  />
                  <text
                    x={x + 30}
                    y="18"
                    textAnchor="middle"
                    fill={idx >= 7 ? "#fcd34d" : "#94a3b8"}
                    fontSize="10.5"
                    fontWeight="700"
                    letterSpacing="0.6"
                  >
                    {m}
                  </text>
                </g>
              );
            })}
            <line x1="908" y1="26" x2="908" y2="174" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />

            {/* Aug 1 Cutoff Tag */}
            <rect x="568" y="26" width="80" height="18" rx="5" fill="#451a03" stroke="#f59e0b" strokeWidth="1" />
            <text x="608" y="38.5" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontWeight="800">
              AUG 1 CUTOFF
            </text>

            {/* Row 1 Label: Club Leagues */}
            <text x="12" y="70" fill="#ffffff" fontSize="12" fontWeight="800">
              CLUB LEAGUES
            </text>
            <text x="12" y="86" fill="#94a3b8" fontSize="10">
              MLS NEXT · ECNL · RCL · WPL
            </text>
            <text x="12" y="100" fill="#38bdf8" fontSize="9.5" fontWeight="700">
              Aug 1 – Jul 31 (School Year)
            </text>

            {/* Row 1 Bars */}
            <rect
              x="188"
              y="54"
              width="420"
              height="48"
              rx="10"
              fill="rgba(56,189,248,0.18)"
              stroke="rgba(56,189,248,0.55)"
              strokeWidth="1.3"
            />
            <text x="398" y="75" textAnchor="middle" fill="#e0f2fe" fontSize="11.5" fontWeight="700">
              Older School-Year Band (e.g., Jan–Jul Birthdays)
            </text>
            <text x="398" y="92" textAnchor="middle" fill="#7dd3fc" fontSize="10">
              Grouped with prior Aug–Dec birthdays in club play
            </text>

            <rect
              x="612"
              y="54"
              width="296"
              height="48"
              rx="10"
              fill="rgba(245,158,11,0.18)"
              stroke="rgba(251,191,36,0.6)"
              strokeWidth="1.3"
            />
            <text x="760" y="75" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="700">
              Next School-Year Band
            </text>
            <text x="760" y="92" textAnchor="middle" fill="#fcd34d" fontSize="10">
              Aug–Dec shifts down 1 club age group
            </text>

            {/* Row 2 Label: WYS EPD */}
            <text x="12" y="138" fill="#ffffff" fontSize="12" fontWeight="800">
              WYS EPD (ODP)
            </text>
            <text x="12" y="154" fill="#94a3b8" fontSize="10">
              State Selection Pools
            </text>
            <text x="12" y="168" fill="#34d399" fontSize="9.5" fontWeight="700">
              Jan 1 – Dec 31 (Birth Year)
            </text>

            {/* Row 2 Continuous Bar */}
            <rect
              x="188"
              y="120"
              width="720"
              height="48"
              rx="10"
              fill="rgba(16,185,129,0.18)"
              stroke="rgba(52,211,153,0.55)"
              strokeWidth="1.3"
            />
            <text x="548" y="141" textAnchor="middle" fill="#d1fae5" fontSize="12" fontWeight="700">
              Single Calendar Birth-Year Pool (e.g., all 2013-born players train &amp; compete together)
            </text>
            <text x="548" y="158" textAnchor="middle" fill="#6ee7b7" fontSize="10">
              2009–2015 State Pools + 2016 Development Cycle · Jan 1 through Dec 31
            </text>

            {/* Bottom Summary Callouts */}
            <rect x="188" y="180" width="416" height="26" rx="7" fill="rgba(15,23,42,0.85)" stroke="rgba(56,189,248,0.28)" />
            <text x="396" y="197" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
              Jan–Jul birthdays: Club cohort &amp; EPD birth-year pool mostly line up
            </text>

            <rect x="612" y="180" width="296" height="26" rx="7" fill="rgba(69,26,3,0.55)" stroke="rgba(251,191,36,0.4)" />
            <text x="760" y="197" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="600">
              Aug–Dec birthdays: Register by birth year for EPD
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}

interface SeasonCycleDiagramProps {
  events: ShowcaseEventDef[];
}

const TRACKS: Array<{
  id: ShowcaseEventDef["program"];
  label: string;
  sublabel: string;
  color: string;
  fill: string;
  bandStartMonth: number; // offset from Aug 2026 (0 = Aug '26, 12 = Aug '27)
  bandEndMonth: number;
  bandText: string;
}> = [
  {
    id: "epd",
    label: "WYS EPD / ODP",
    sublabel: "State Selection",
    color: "#34d399",
    fill: "rgba(16,185,129,0.16)",
    bandStartMonth: 1,
    bandEndMonth: 9.8,
    bandText: "Monthly WA Pool Training (~1x/mo) & I-5 Scrimmages",
  },
  {
    id: "wpl-academy",
    label: "WPL Academy",
    sublabel: "US Club PDP / id2",
    color: "#a78bfa",
    fill: "rgba(139,92,246,0.16)",
    bandStartMonth: 1.5,
    bandEndMonth: 10.5,
    bandText: "Seasonal Supplemental Cycles & WPL / NPL Scouting",
  },
  {
    id: "mls-next",
    label: "MLS NEXT",
    sublabel: "Boys National",
    color: "#38bdf8",
    fill: "rgba(56,189,248,0.15)",
    bandStartMonth: 1,
    bandEndMonth: 10.5,
    bandText: "PNW League Season → Fest → Flex → Cup",
  },
  {
    id: "ecnl",
    label: "ECNL / RL NW",
    sublabel: "Boys & Girls",
    color: "#fbbf24",
    fill: "rgba(251,191,36,0.15)",
    bandStartMonth: 1,
    bandEndMonth: 11.1,
    bandText: "Northwest Conference → Vegas → National Playoffs",
  },
];

const MONTHS_2026_27 = [
  { label: "Aug '26", year: 2026, month: 8 },
  { label: "Sep", year: 2026, month: 9 },
  { label: "Oct", year: 2026, month: 10 },
  { label: "Nov", year: 2026, month: 11 },
  { label: "Dec", year: 2026, month: 12 },
  { label: "Jan '27", year: 2027, month: 1 },
  { label: "Feb", year: 2027, month: 2 },
  { label: "Mar", year: 2027, month: 3 },
  { label: "Apr", year: 2027, month: 4 },
  { label: "May", year: 2027, month: 5 },
  { label: "Jun", year: 2027, month: 6 },
  { label: "Jul", year: 2027, month: 7 },
  { label: "Aug '27", year: 2027, month: 8 },
];

const TIMELINE_START_MS = Date.UTC(2026, 7, 1); // Aug 1, 2026
const TIMELINE_END_MS = Date.UTC(2027, 8, 1); // Sep 1, 2027 (end of Aug '27)
const PLOT_LEFT = 152;
const PLOT_RIGHT = 940;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;

function dateToX(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const ms = Date.UTC(y, (m || 1) - 1, d || 1);
  const frac = Math.max(0, Math.min(1, (ms - TIMELINE_START_MS) / (TIMELINE_END_MS - TIMELINE_START_MS)));
  return PLOT_LEFT + frac * PLOT_WIDTH;
}

function monthIndexToX(idx: number): number {
  return PLOT_LEFT + (idx / MONTHS_2026_27.length) * PLOT_WIDTH;
}

function shortMilestoneLabel(ev: ShowcaseEventDef): string {
  switch (ev.slug) {
    case "mls-next-fest-2026":
      return "MLS NEXT Fest";
    case "wys-epd-december-training-2026":
      return "Winter Pool";
    case "usys-odp-far-west-championships-2027":
      return "ODP Far West";
    case "ecnl-boys-las-vegas-2027":
      return "ECNL Vegas";
    case "generation-adidas-cup-2027":
      return "GA Cup";
    case "wpl-academy-pdp-id2-spring-2027":
      return "NW PDP / id2";
    case "wys-epd-spring-showcases-2027":
      return "Spring Cups";
    case "mls-next-flex-2027":
      return "MLS Flex";
    case "mls-next-cup-2027":
      return "MLS Cup";
    case "ecnl-boys-national-playoffs-seattle-2027":
      return "Boys Playoffs (WA!)";
    case "ecnl-girls-national-playoffs-2027":
      return "Girls Playoffs";
    case "wys-epd-tryouts-2027":
      return "EPD Tryouts";
    default:
      return ev.name;
  }
}

function formatShortRange(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00Z`);
  const e = new Date(`${endIso}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return startIso;
  const mon = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
  if (startIso === endIso) return `${mon.format(s)} ${s.getUTCDate()}, ${s.getUTCFullYear()}`;
  if (s.getUTCMonth() === e.getUTCMonth()) {
    return `${mon.format(s)} ${s.getUTCDate()}–${e.getUTCDate()}, ${s.getUTCFullYear()}`;
  }
  return `${mon.format(s)} ${s.getUTCDate()} – ${mon.format(e)} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
}

export function SeasonCycleDiagram({ events }: SeasonCycleDiagramProps) {
  const defaultEvent = useMemo(
    () => events.find((e) => e.slug === "ecnl-boys-national-playoffs-seattle-2027") || events[0] || null,
    [events]
  );
  const [selectedSlug, setSelectedSlug] = useState<string | null>(defaultEvent?.slug ?? null);

  const selectedEvent = useMemo(
    () => events.find((e) => e.slug === selectedSlug) || defaultEvent,
    [events, selectedSlug, defaultEvent]
  );

  // Separate overlapping milestones on the same track (specifically ECNL Boys & Girls Playoffs on Jun 25–Jul 2)
  const positionedEvents = useMemo(() => {
    const byTrack = new Map<string, ShowcaseEventDef[]>();
    for (const ev of events) {
      const list = byTrack.get(ev.program) || [];
      list.push(ev);
      byTrack.set(ev.program, list);
    }

    const result: Array<{
      ev: ShowcaseEventDef;
      trackIndex: number;
      x1: number;
      x2: number;
      cx: number;
      labelAbove: boolean;
      yOffset: number;
    }> = [];

    TRACKS.forEach((track, trackIndex) => {
      const list = (byTrack.get(track.id) || []).slice().sort((a, b) => a.startDate.localeCompare(b.startDate));
      list.forEach((ev, idx) => {
        const x1 = dateToX(ev.startDate);
        const x2 = Math.max(x1 + 10, dateToX(ev.endDate));
        const cx = (x1 + x2) / 2;
        const prev = idx > 0 ? list[idx - 1] : null;
        const next = idx < list.length - 1 ? list[idx + 1] : null;
        const sameWindowAsPrev = prev ? Math.abs(dateToX(prev.startDate) - x1) < 20 : false;
        const sameWindowAsNext = next ? Math.abs(dateToX(next.startDate) - x1) < 20 : false;
        const labelAbove = sameWindowAsPrev ? false : sameWindowAsNext ? true : idx % 2 === 0;
        const yOffset = sameWindowAsPrev ? 9 : sameWindowAsNext ? -7 : 0;
        result.push({
          ev,
          trackIndex,
          x1,
          x2,
          cx,
          labelAbove,
          yOffset,
        });
      });
    });

    return result;
  }, [events]);

  const rowHeight = 76;
  const headerY = 30;
  const svgHeight = headerY + TRACKS.length * rowHeight + 24;

  return (
    <section id="showcase-calendar" className="glass-panel rounded-2xl p-4 sm:p-6 space-y-4 border-emerald-500/25">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <Calendar className="w-3.5 h-3.5" /> 12-Month Rhythm Diagram
          </div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
            2026–27 ELITE SEASON TIMELINE (AUG → AUG)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            See how monthly EPD pools, WPL Academy ID windows, and national club showcases overlap across the year. Click any milestone to inspect.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-400 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-400/40 inline-block" />
            Hosted in WA
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
            Travel Event
          </span>
        </div>
      </div>

      <div className="overflow-x-auto -mx-2 px-2 pb-1">
        <svg
          viewBox={`0 0 960 ${svgHeight}`}
          className="w-full min-w-[780px] h-auto select-none"
          role="img"
          aria-label="2026-27 annual swimlane timeline comparing WYS EPD, WPL Academy, MLS NEXT, and ECNL milestones from August 2026 to August 2027"
        >
          {/* Vertical Month Gridlines & Labels */}
          {MONTHS_2026_27.map((m, idx) => {
            const x = monthIndexToX(idx);
            const colW = PLOT_WIDTH / MONTHS_2026_27.length;
            return (
              <g key={m.label}>
                {idx % 2 === 1 && (
                  <rect
                    x={x}
                    y={headerY}
                    width={colW}
                    height={TRACKS.length * rowHeight}
                    fill="rgba(148,163,184,0.035)"
                  />
                )}
                <line
                  x1={x}
                  y1={headerY}
                  x2={x}
                  y2={headerY + TRACKS.length * rowHeight}
                  stroke={m.month === 1 ? "rgba(56,189,248,0.28)" : "rgba(148,163,184,0.11)"}
                  strokeDasharray={m.month === 1 ? "4 4" : undefined}
                />
                <text
                  x={x + colW / 2}
                  y={20}
                  textAnchor="middle"
                  fill={m.month === 1 || idx === 0 || idx === 12 ? "#e2e8f0" : "#94a3b8"}
                  fontSize="10"
                  fontWeight={m.month === 1 || idx === 0 || idx === 12 ? "800" : "600"}
                >
                  {m.label}
                </text>
              </g>
            );
          })}
          <line
            x1={PLOT_RIGHT}
            y1={headerY}
            x2={PLOT_RIGHT}
            y2={headerY + TRACKS.length * rowHeight}
            stroke="rgba(148,163,184,0.11)"
          />

          {/* Swimlane Rows */}
          {TRACKS.map((track, idx) => {
            const rowTop = headerY + idx * rowHeight;
            const rowMid = rowTop + rowHeight / 2;
            const bandX1 = monthIndexToX(track.bandStartMonth);
            const bandX2 = monthIndexToX(track.bandEndMonth);
            return (
              <g key={track.id}>
                <line
                  x1="10"
                  y1={rowTop + rowHeight}
                  x2="948"
                  y2={rowTop + rowHeight}
                  stroke="rgba(148,163,184,0.12)"
                />
                {/* Left Track Label */}
                <rect x="10" y={rowMid - 18} width="4" height="36" rx="2" fill={track.color} />
                <text x="22" y={rowMid - 2} fill="#ffffff" fontSize="12" fontWeight="800">
                  {track.label}
                </text>
                <text x="22" y={rowMid + 13} fill="#94a3b8" fontSize="10">
                  {track.sublabel}
                </text>

                {/* Season Ongoing Band */}
                <rect
                  x={bandX1}
                  y={rowMid - 7}
                  width={bandX2 - bandX1}
                  height="14"
                  rx="7"
                  fill={track.fill}
                  stroke={track.color}
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
              </g>
            );
          })}

          {/* Milestone Pins */}
          {positionedEvents.map(({ ev, trackIndex, x1, x2, cx, labelAbove, yOffset }) => {
            const track = TRACKS[trackIndex];
            const rowMid = headerY + trackIndex * rowHeight + rowHeight / 2 + yOffset;
            const isSelected = selectedEvent?.slug === ev.slug;
            const label = shortMilestoneLabel(ev);
            const clampedTextX = Math.max(PLOT_LEFT + 34, Math.min(PLOT_RIGHT - 42, cx));
            const textY = labelAbove ? rowMid - 14 : rowMid + 22;

            return (
              <g
                key={ev.slug}
                className="cursor-pointer"
                onClick={() => setSelectedSlug(ev.slug)}
              >
                {/* Duration Pill */}
                <rect
                  x={x1}
                  y={rowMid - 6}
                  width={Math.max(12, x2 - x1)}
                  height="12"
                  rx="6"
                  fill={ev.inWashington ? "#10b981" : track.color}
                  stroke={isSelected ? "#ffffff" : "#060d18"}
                  strokeWidth={isSelected ? "2" : "1.5"}
                />
                {/* Glow ring for WA hosted or selected */}
                {(ev.inWashington || isSelected) && (
                  <rect
                    x={x1 - 3}
                    y={rowMid - 9}
                    width={Math.max(12, x2 - x1) + 6}
                    height="18"
                    rx="9"
                    fill="none"
                    stroke={isSelected ? "#ffffff" : "#34d399"}
                    strokeWidth={isSelected ? "1.5" : "1.2"}
                    strokeOpacity={isSelected ? "0.85" : "0.65"}
                  />
                )}
                {/* Label */}
                <text
                  x={clampedTextX}
                  y={textY}
                  textAnchor="middle"
                  fill={isSelected ? "#ffffff" : ev.inWashington ? "#6ee7b7" : "#cbd5e1"}
                  fontSize="9.8"
                  fontWeight={isSelected || ev.inWashington ? "800" : "600"}
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Milestone Detail Strip */}
      {selectedEvent && (
        <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-cyan-300 tabular-nums">
                {formatShortRange(selectedEvent.startDate, selectedEvent.endDate)}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-200">
                {selectedEvent.programLabel}
              </span>
              {selectedEvent.inWashington && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                  <Sparkles className="w-2.5 h-2.5" /> Hosted in WA
                </span>
              )}
            </div>
            <div className="font-bold text-sm sm:text-base text-white">{selectedEvent.name}</div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-500" />
                {selectedEvent.venue} · {selectedEvent.city}, {selectedEvent.state}
              </span>
              <span>·</span>
              <span className="text-slate-300">{selectedEvent.ages}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed pt-0.5">{selectedEvent.summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={selectedEvent.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 text-xs font-bold transition"
            >
              Official Hub <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`/api/calendar/program/${selectedEvent.slug}.ics`}
              download={`${selectedEvent.slug}.ics`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs font-semibold transition"
            >
              <CalendarPlus className="w-3.5 h-3.5" /> .ics
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
