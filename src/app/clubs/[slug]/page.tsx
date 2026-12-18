import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Globe, Calendar, Trophy, Scale, ClipboardCheck } from "lucide-react";
import { getClubDetail } from "@/lib/queries";
import { ClubBadge } from "@/components/ClubBadge";
import { LeaguePill } from "@/components/LeaguePill";
import { ClubHubClient } from "@/components/ClubHubClient";
import { SponsorSlot } from "@/components/SponsorSlot";
import { PageShareBar } from "@/components/PageShareBar";
import { SOCCER_REGIONS } from "@/lib/regions";
import { googleMapsUrl } from "@/lib/venues";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getClubDetail(slug);
  if (!data) {
    return { title: "Club Not Found" };
  }
  const { club, teams, totals } = data;
  const leagues = [...new Set(teams.map((t) => t.league_short_name))].join(", ");
  const location = club.city ? `${club.city}, ${club.state}` : club.region;
  const title = `${club.name} — Schedules, Standings & Teams (2026–27)`;
  const description = `${club.name} (${location}) youth soccer hub: ${teams.length} active 2026–27 teams across ${leagues || "PNW leagues"}, combined ${totals.wins}-${totals.draws}-${totals.losses} record (${totals.ppm.toFixed(2)} PPM), schedules, field maps, and results.`;

  return {
    title,
    description,
    alternates: { canonical: `/clubs/${club.slug}` },
    ...(club.slug === "tbd" || !club.is_wa ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${club.name} — 2026–27 Club Hub | PNW Soccer`,
      description,
      url: `https://pnwsoccer.ai/clubs/${club.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${club.name} — PNW Soccer` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${club.name} — 2026–27 Club Hub | PNW Soccer`,
      description,
      images: ["/opengraph-image"],
    },
  };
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

export default async function ClubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = getClubDetail(slug);
  if (!data) notFound();

  const { club, teams, upcomingMatches, recentResults, totals } = data;
  const uniqueLeagues = [...new Set(teams.map((t) => t.league_slug))];
  const regionHub = SOCCER_REGIONS.find((r) => r.matchRegions.includes(club.region));

  const clubJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsOrganization",
        name: club.name,
        sport: "Soccer",
        url: `https://pnwsoccer.ai/clubs/${club.slug}`,
        ...(club.website ? { sameAs: [club.website] } : {}),
        address: {
          "@type": "PostalAddress",
          addressLocality: club.city || club.region,
          addressRegion: club.state || "WA",
          addressCountry: "US",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: club.name, item: `https://pnwsoccer.ai/clubs/${club.slug}` },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(clubJsonLd) }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-emerald-300 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Washington Club Directory
          </Link>
          {regionHub && (
            <>
              <span className="text-slate-700">·</span>
              <Link href={`/regions/${regionHub.slug}`} className="text-cyan-300 hover:underline">
                {regionHub.shortName} Soccer Hub
              </Link>
            </>
          )}
        </div>
        <PageShareBar path={`/clubs/${club.slug}`} title={`${club.name} Club Hub`} campaign="club" compact />
      </div>

      {/* Club Hero */}
      <section className="glass-panel rounded-2xl p-5 sm:p-7 relative overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{ background: `linear-gradient(90deg, ${club.primary_color}, #10b981, #38bdf8)` }}
        />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <ClubBadge name={club.name} logoUrl={club.logo_url} primaryColor={club.primary_color} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                {uniqueLeagues.map((ls) => (
                  <LeaguePill key={ls} slug={ls} />
                ))}
                {club.is_wa ? (
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                    Washington State
                  </span>
                ) : null}
              </div>
              <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white tracking-tight">
                {club.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  {club.city ? `${club.city} · ${club.region}` : club.region}
                </span>
                {club.website && (
                  <a
                    href={club.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" /> Official Club Site &amp; Coach Bios ↗
                  </a>
                )}
                {club.is_wa ? (
                  <>
                    <Link
                      href={`/tryouts/compare?clubs=${club.slug}`}
                      className="inline-flex items-center gap-1 text-emerald-300 hover:underline font-semibold"
                    >
                      <Scale className="w-3.5 h-3.5" /> Compare Club
                    </Link>
                    <Link
                      href="/tryouts"
                      className="inline-flex items-center gap-1 text-violet-300 hover:underline font-semibold"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" /> Tryout Hub
                    </Link>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {/* 6 KPI Cards */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 tabular-nums">
            {[
              { label: "Teams", val: teams.length, accent: "text-white" },
              { label: "Record", val: `${totals.wins}-${totals.draws}-${totals.losses}`, accent: "text-emerald-300" },
              { label: "Club PPM", val: totals.ppm.toFixed(2), accent: "text-cyan-300" },
              { label: "Win %", val: `${totals.winPct}%`, accent: "text-white" },
              { label: "Goals For", val: totals.gf, accent: "text-emerald-400" },
              { label: "Goal Diff", val: totals.gd > 0 ? `+${totals.gd}` : totals.gd, accent: totals.gd >= 0 ? "text-emerald-400" : "text-rose-400" },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl bg-slate-950/75 border border-slate-800 px-3 py-2.5 text-center">
                <div className={`font-display italic font-extrabold text-xl ${kpi.accent}`}>{kpi.val}</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Community Partner Slot (invisible until active sponsor exists) */}
      <SponsorSlot slot="club_banner" region={club.region} />

      {/* Filterable Teams Grid */}
      <ClubHubClient teams={teams} />

      {/* Upcoming & Recent Club Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-cyan-400" />
            NEXT CLUB MATCHDAY ({upcomingMatches.length})
          </h2>
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {upcomingMatches.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No upcoming matches on the calendar yet.</p>
            ) : (
              upcomingMatches.slice(0, 14).map((m) => {
                const mapHref = googleMapsUrl(m.venue_name, m.field_name, m.venue_address);
                return (
                  <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span className="font-semibold text-cyan-300">
                        {formatShortDate(m.local_date)}
                        {m.local_time ? ` · ${m.local_time}` : ""}
                      </span>
                      <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                    </div>
                    <div className="text-sm font-semibold text-white">
                      {m.home_team_name} <span className="text-slate-500">vs</span> {m.away_team_name}
                    </div>
                    {m.venue_name && (
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="truncate">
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
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-emerald-400" />
            LATEST CLUB RESULTS
          </h2>
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {recentResults.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No completed matches yet.</p>
            ) : (
              recentResults.slice(0, 14).map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span>{formatShortDate(m.local_date)}</span>
                    <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className={`truncate font-semibold ${m.home_club_id === club.id ? "text-emerald-300" : "text-white"}`}>
                      {m.home_team_name}
                    </span>
                    <span className="font-display italic font-extrabold text-base text-white tabular-nums shrink-0 px-2">
                      {m.home_score}–{m.away_score}
                    </span>
                    <span className={`truncate font-semibold text-right ${m.away_club_id === club.id ? "text-emerald-300" : "text-white"}`}>
                      {m.away_team_name}
                    </span>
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
