import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Calendar, Activity, Trophy, Compass, Scale, ClipboardCheck, Flame } from "lucide-react";
import {
  getAllLeagues,
  getClubDirectory,
  getFeaturedUpcomingMatches,
  getRecentWaResults,
} from "@/lib/queries";
import { getAllTournaments } from "@/lib/tournaments";
import { SOCCER_REGIONS } from "@/lib/regions";
import { lookupVenueGuide } from "@/lib/venues";
import { ClubPicker } from "@/components/ClubPicker";
import { ClubBadge } from "@/components/ClubBadge";
import { LeaguePill } from "@/components/LeaguePill";
import { MatchShareButtons } from "@/components/MatchShareButtons";
import { RolePlaybook } from "@/components/RolePlaybook";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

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

export default function HomePage() {
  const leagues = getAllLeagues();
  const clubs = getClubDirectory();
  const upcoming = getFeaturedUpcomingMatches(6);
  const recent = getRecentWaResults(6);

  const waClubs = clubs.filter((c) => c.is_wa);
  const waClubsCount = waClubs.length;
  const waTeamsCount = waClubs.reduce((s, c) => s + c.team_count, 0);
  const totalMatches = leagues.reduce((s, l) => s + l.match_count, 0);

  const today = new Date().toISOString().slice(0, 10);
  const upcomingTournaments = getAllTournaments()
    .filter((t) => t.end_date >= today && t.date_confidence === "confirmed")
    .slice(0, 12);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://pnwsoccer.ai/#organization",
        name: "PNW Soccer",
        url: "https://pnwsoccer.ai",
        logo: "https://pnwsoccer.ai/icons/icon-512.png",
        areaServed: {
          "@type": "State",
          name: "Washington",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://pnwsoccer.ai/#website",
        name: "PNW Soccer",
        alternateName: "Pacific NW Youth Soccer Hub",
        url: "https://pnwsoccer.ai",
        publisher: { "@id": "https://pnwsoccer.ai/#organization" },
        description:
          "Unified Pacific Northwest & Washington youth soccer schedules, PPM standings, club hubs, Starfire Sports guide, tournaments, and elite pathways across MLS NEXT, ECNL, RCL, and WPL.",
        areaServed: {
          "@type": "State",
          name: "Washington",
        },
      },
      ...(upcomingTournaments.length > 0
        ? [
            {
              "@type": "ItemList",
              name: "Upcoming 2026–27 Pacific Northwest Youth Soccer Tournaments",
              itemListElement: upcomingTournaments.map((t, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                item: {
                  "@type": "SportsEvent",
                  name: t.name,
                  sport: "Soccer",
                  startDate: t.start_date,
                  endDate: t.end_date,
                  eventStatus: "https://schema.org/EventScheduled",
                  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
                  url: `https://pnwsoccer.ai/tournaments/${t.slug}`,
                  image: ["https://pnwsoccer.ai/opengraph-image"],
                  description: t.summary,
                  location: {
                    "@type": "Place",
                    name: t.venue_name,
                    address: {
                      "@type": "PostalAddress",
                      addressLocality: t.city,
                      addressRegion: t.state,
                      addressCountry: "US",
                    },
                  },
                  performer: {
                    "@type": "SportsOrganization",
                    name: t.host_name,
                    url: t.host_club_slug
                      ? `https://pnwsoccer.ai/clubs/${t.host_club_slug}`
                      : t.website_url || `https://pnwsoccer.ai/tournaments/${t.slug}`,
                  },
                  organizer: {
                    "@type": "Organization",
                    name: t.host_name,
                    url:
                      t.website_url ||
                      (t.host_club_slug
                        ? `https://pnwsoccer.ai/clubs/${t.host_club_slug}`
                        : `https://pnwsoccer.ai/tournaments/${t.slug}`),
                  },
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="pitch-grid">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Stadium Hero */}
      <section className="relative border-b border-slate-800/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live 2026–27 Season · Pacific Northwest
              </div>
              <h1 className="font-display italic font-extrabold text-4xl sm:text-6xl tracking-tight text-white leading-[0.95]">
                PACIFIC NW{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  YOUTH SOCCER HUB
                </span>
              </h1>
              <p className="text-slate-300 text-base sm:text-lg mt-4 max-w-2xl leading-relaxed">
                Every club, division, PPM standing, match preview, Google Maps field pin, PNW weather forecast, and
                auto-syncing <code className="text-cyan-300 text-sm">.ics</code> calendar across{" "}
                <strong className="text-white">MLS NEXT</strong>, <strong className="text-white">ECNL</strong>,{" "}
                <strong className="text-white">RCL</strong>, and <strong className="text-white">WPL</strong> — in one
                fast stadium tracker.
              </p>
            </div>

            {/* Live Statewide Counters */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
              <div className="glass-panel rounded-xl px-4 py-3 text-center">
                <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-emerald-400 tabular-nums">
                  {waClubsCount}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">WA Clubs</div>
              </div>
              <div className="glass-panel rounded-xl px-4 py-3 text-center">
                <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-white tabular-nums">
                  {waTeamsCount}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">WA Teams</div>
              </div>
              <div className="glass-panel rounded-xl px-4 py-3 text-center">
                <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-cyan-400 tabular-nums">
                  {totalMatches.toLocaleString()}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Matches</div>
              </div>
            </div>
          </div>

          {/* 4 Priority League Status Pills */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-7">
            {leagues.map((l) => (
              <Link
                key={l.slug}
                href={`/leagues?league=${l.slug}`}
                className="glass-panel rounded-xl p-3.5 hover:border-emerald-500/45 transition flex flex-col justify-between gap-2 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <LeaguePill slug={l.slug} label={l.short_name} />
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                      l.sync_status === "ok"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : l.sync_status === "gated"
                          ? "bg-violet-500/15 text-violet-300"
                          : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {l.sync_status === "ok" ? "Live Sync" : l.sync_status === "gated" ? "Event Hub" : l.sync_status}
                  </span>
                </div>
                <div className="text-xs text-slate-400 tabular-nums flex items-center justify-between">
                  <span>
                    <strong className="text-white">{l.team_count}</strong> teams ·{" "}
                    <strong className="text-white">{l.match_count.toLocaleString()}</strong> games
                  </span>
                  <span className="text-emerald-400 group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Role-Based Quick Start (collapsible & remembered) */}
        <RolePlaybook variant="homepage" />

        {/* Tryout Hub, Club Comparison & Parent Guide Feature Strip */}
        <section className="glass-panel rounded-2xl p-4 sm:p-5 border-emerald-500/30 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Compass className="w-3.5 h-3.5" /> Planning for Tryouts or Comparing WA Clubs?
              </div>
              <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                TRYOUT HUB, CLUB COMPARE &amp; PARENT DECISION GUIDE
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Check your player&rsquo;s Aug 1–Jul 31 age group, compare up to 4 WA clubs side-by-side with live
                multi-league ladders and commute distance, or build a preference-based question checklist.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/tryouts"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
              >
                <Compass className="w-4 h-4" />
                Tryout Hub
              </Link>
              <Link
                href="/tryouts/compare"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 transition"
              >
                <Scale className="w-4 h-4" />
                Compare Clubs
              </Link>
              <Link
                href="/tryouts/guide"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-violet-500/15 text-violet-200 border border-violet-400/35 hover:bg-violet-500/25 transition"
              >
                <ClipboardCheck className="w-4 h-4" />
                Parent Guide
              </Link>
            </div>
          </div>
        </section>

        {/* Club Picker */}
        <ClubPicker clubs={clubs} />

        {/* Live Matchday Spotlight: Upcoming + Latest Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-cyan-400" />
                UPCOMING WA FIXTURES
              </h2>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <Link href="/matchday" className="text-emerald-400 hover:underline inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Full Weekend Hub →
                </Link>
              </div>
            </div>
            <div className="space-y-2.5">
              {upcoming.map((m) => {
                const vg = lookupVenueGuide(m.venue_name);
                return (
                  <div
                    key={m.id}
                    className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-cyan-500/35 p-3.5 transition"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                      <span className="font-semibold text-cyan-300">
                        {formatShortDate(m.local_date)}
                        {m.local_time ? ` · ${m.local_time}` : ""}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400 truncate max-w-[140px]">{m.division_name}</span>
                        <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                      </div>
                    </div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm">
                      <Link
                        href={m.home_team_slug ? `/teams/${m.home_team_slug}` : "#"}
                        className="flex items-center gap-2 min-w-0 hover:text-emerald-300 transition"
                      >
                        <ClubBadge name={m.home_team_name} logoUrl={m.home_club_logo} primaryColor={m.home_club_color} size="xs" />
                        <span className="font-semibold text-white truncate">{m.home_team_name}</span>
                      </Link>
                      <span className="text-xs font-bold text-slate-500 px-1">vs</span>
                      <Link
                        href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                        className="flex items-center justify-end gap-2 min-w-0 hover:text-emerald-300 transition text-right"
                      >
                        <span className="font-semibold text-white truncate">{m.away_team_name}</span>
                        <ClubBadge name={m.away_team_name} logoUrl={m.away_club_logo} primaryColor={m.away_club_color} size="xs" />
                      </Link>
                    </div>
                    <div className="mt-2 pt-1.5 border-t border-slate-800/70 text-[11px] text-slate-400 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0 truncate">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        {vg ? (
                          <Link href={`/venues/${vg.slug}`} className="text-emerald-300 hover:underline font-semibold truncate">
                            {vg.shortName}
                            {m.field_name ? ` · ${m.field_name}` : ""}
                          </Link>
                        ) : (
                          <span className="truncate">
                            {m.venue_name || "Venue TBD"}
                            {m.field_name ? ` · ${m.field_name}` : ""}
                          </span>
                        )}
                      </div>
                      <MatchShareButtons match={m} compact />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-emerald-400" />
                LATEST WA RESULTS
              </h2>
              <Link href="/status" className="text-xs font-semibold text-slate-400 hover:text-white inline-flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" /> Sync Status
              </Link>
            </div>
            <div className="space-y-2.5">
              {recent.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-emerald-500/35 p-3.5 transition"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>{formatShortDate(m.local_date)}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 truncate max-w-[140px]">{m.division_name}</span>
                      <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                    </div>
                  </div>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm">
                    <Link
                      href={m.home_team_slug ? `/teams/${m.home_team_slug}` : "#"}
                      className="flex items-center gap-2 min-w-0 hover:text-emerald-300 transition"
                    >
                      <ClubBadge name={m.home_team_name} logoUrl={m.home_club_logo} primaryColor={m.home_club_color} size="xs" />
                      <span className="font-semibold text-white truncate">{m.home_team_name}</span>
                    </Link>
                    <span className="font-display italic font-extrabold text-lg text-emerald-300 tabular-nums px-2">
                      {m.home_score}–{m.away_score}
                    </span>
                    <Link
                      href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                      className="flex items-center justify-end gap-2 min-w-0 hover:text-emerald-300 transition text-right"
                    >
                      <span className="font-semibold text-white truncate">{m.away_team_name}</span>
                      <ClubBadge name={m.away_team_name} logoUrl={m.away_club_logo} primaryColor={m.away_club_color} size="xs" />
                    </Link>
                  </div>
                  <div className="mt-2 pt-1.5 border-t border-slate-800/70 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    {(() => {
                      const vg = lookupVenueGuide(m.venue_name);
                      return vg ? (
                        <Link href={`/venues/${vg.slug}`} className="text-emerald-300 hover:underline font-semibold truncate">
                          {vg.shortName}
                        </Link>
                      ) : (
                        <Link href="/venues" className="text-slate-400 hover:text-cyan-300 truncate">
                          {m.venue_name || "PNW Field Guide"}
                        </Link>
                      );
                    })()}
                    <MatchShareButtons match={m} compact />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Regional City Hubs & Parent Guides Strip */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display italic font-extrabold text-2xl text-white">
                EXPLORE BY CITY &amp; PARENT GUIDES
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Jump straight to your local Washington metro hub or plain-English league, cost, and State Cup guides.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <Link href="/guides" className="text-emerald-400 hover:underline">
                All Parent Guides →
              </Link>
              <span className="text-slate-700">·</span>
              <Link href="/regions" className="text-cyan-300 hover:underline">
                All WA Regions →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <Link
              href="/guides/ecnl-vs-mls-next-vs-rcl"
              className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-400/45 p-3.5 transition"
            >
              <div className="font-bold text-emerald-300">ECNL vs. MLS NEXT vs. RCL vs. WPL →</div>
              <p className="text-slate-400 mt-1">Travel load, high school soccer rules &amp; pathway tiers in WA.</p>
            </Link>
            <Link
              href="/guides/cost-guide"
              className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/45 p-3.5 transition"
            >
              <div className="font-bold text-cyan-300">Washington Youth Soccer Cost Guide →</div>
              <p className="text-slate-400 mt-1">True all-in budgets, uniform cycles &amp; financial aid timelines.</p>
            </Link>
            <Link
              href="/guides/wa-state-cup"
              className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 p-3.5 transition"
            >
              <div className="font-bold text-amber-300">WA State Cup &amp; Qualifying Guide →</div>
              <p className="text-slate-400 mt-1">WYS Championship, Presidents, Founders Cup &amp; Starfire finals.</p>
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {SOCCER_REGIONS.map((region) => (
              <Link
                key={region.slug}
                href={`/regions/${region.slug}`}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/85 border border-slate-800 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 transition"
              >
                {region.shortName} Youth Soccer
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
