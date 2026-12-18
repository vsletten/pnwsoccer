import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Car,
  Coffee,
  ExternalLink,
  Info,
  Lightbulb,
  MapPin,
  Trophy,
} from "lucide-react";
import { getVenueHubData } from "@/lib/venues-queries";
import { getVenueLogistics, googleMapsUrl } from "@/lib/venues";
import { SOCCER_REGIONS } from "@/lib/regions";
import { VenueWeatherWidget } from "@/components/VenueWeatherWidget";
import { ClubBadge } from "@/components/ClubBadge";
import { LeaguePill } from "@/components/LeaguePill";
import { MatchShareButtons } from "@/components/MatchShareButtons";
import { PageShareBar } from "@/components/PageShareBar";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getVenueHubData(slug);
  if (!data) return { title: "Venue Not Found" };

  const { venue, totalTrackedMatches } = data;
  const title = `${venue.name} (${venue.city}) — Field Guide, Parking, Weather & Matches`;
  const description = `Parent & matchday guide to ${venue.name} in ${venue.city}: parking tips, ${venue.surface.toLowerCase()} field notes, live Open-Meteo weather & AQI, nearby food, and ${totalTrackedMatches} tracked 2026–27 youth soccer matches.`;

  return {
    title,
    description,
    alternates: { canonical: `/venues/${venue.slug}` },
    openGraph: {
      title: `${venue.name} Field Guide | PNW Soccer`,
      description,
      url: `https://pnwsoccer.ai/venues/${venue.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${venue.name} — PNW Soccer` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${venue.name} Field Guide | PNW Soccer`,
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

function formatDateRange(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00Z`);
  const e = new Date(`${endIso}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return startIso;
  const monShort = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
  if (startIso === endIso) return `${monShort.format(s)} ${s.getUTCDate()}, ${s.getUTCFullYear()}`;
  if (s.getUTCMonth() === e.getUTCMonth()) {
    return `${monShort.format(s)} ${s.getUTCDate()}–${e.getUTCDate()}, ${s.getUTCFullYear()}`;
  }
  return `${monShort.format(s)} ${s.getUTCDate()} – ${monShort.format(e)} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
}

export default async function VenueDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getVenueHubData(slug);
  if (!data) notFound();

  const { venue, upcomingMatches, recentResults, upcomingTournaments, totalTrackedMatches } = data;
  const mapHref = googleMapsUrl(venue.name, null, venue.address);
  const logistics = getVenueLogistics(venue);
  const regionHub = SOCCER_REGIONS.find((r) => r.matchRegions.includes(venue.region));

  const venueJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsActivityLocation",
        name: venue.name,
        url: `https://pnwsoccer.ai/venues/${venue.slug}`,
        sameAs: [venue.officialUrl],
        address: {
          "@type": "PostalAddress",
          streetAddress: venue.address,
          addressLocality: venue.city.replace(/,\s*WA$/, ""),
          addressRegion: venue.state,
          addressCountry: "US",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: venue.lat,
          longitude: venue.lng,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Venue Guides", item: "https://pnwsoccer.ai/venues" },
          { "@type": "ListItem", position: 3, name: venue.name, item: `https://pnwsoccer.ai/venues/${venue.slug}` },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(venueJsonLd) }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <Link
            href="/venues"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-emerald-300 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All PNW Soccer Venues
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
        <PageShareBar path={`/venues/${venue.slug}`} title={`${venue.name} Field Guide`} campaign="venue" compact />
      </div>

      {/* Hero */}
      <section className="glass-panel rounded-2xl p-5 sm:p-7 relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400" />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                {venue.surface}
              </span>
              {venue.litFields && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-200 border border-amber-400/30">
                  <Lightbulb className="w-3 h-3" /> Lit Fields
                </span>
              )}
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                {venue.region}
              </span>
            </div>

            <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white leading-[0.95]">
              {venue.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {venue.address}
              </span>
              <span className="text-slate-400">{venue.fieldCountLabel}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {mapHref && (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Open in Google Maps
                </a>
              )}
              <a
                href={venue.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900/90 text-slate-200 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200 transition"
              >
                Official Complex / Parks Site
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {venue.homeClubs.map((c) => (
                <Link
                  key={c.slug}
                  href={`/clubs/${c.slug}`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 transition"
                >
                  {c.name} Hub →
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3.5 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl text-cyan-300 tabular-nums">
                {upcomingMatches.length}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Upcoming</div>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3.5 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl text-white tabular-nums">
                {totalTrackedMatches}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">26–27 Games</div>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3.5 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl text-amber-300 tabular-nums">
                {upcomingTournaments.length}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Tournaments</div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Weather & Air Quality Widget */}
      <VenueWeatherWidget
        title={`${venue.shortName} Pitch Forecast`}
        subtitle={venue.city}
        lat={venue.lat}
        lng={venue.lng}
      />

      {/* Structured Matchday Logistics (Parking Fee, Overflow, Restrooms, Food) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="glass-panel rounded-2xl p-4 space-y-1.5 border-amber-500/20">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5" /> Parking Fee &amp; Payment
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{logistics.parkingFee}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Overflow &amp; Arrival
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{logistics.overflowParking}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" /> Restrooms &amp; Facilities
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{logistics.restrooms}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
            <Coffee className="w-3.5 h-3.5" /> Nearby Coffee &amp; Food
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{logistics.foodNearby}</p>
        </div>
      </section>

      {/* Practical Parent Field & Arrival Notes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Car className="w-4 h-4" /> Parking &amp; Traffic Notes
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{venue.parkingTip}</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <Info className="w-4 h-4" /> Fields &amp; Sideline Tips
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{venue.fieldTips}</p>
        </div>
      </section>

      <SponsorSlot slot="club_banner" region={venue.region} />

      {/* Upcoming Tournaments at this Venue (if any) */}
      {upcomingTournaments.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              UPCOMING TOURNAMENTS AT {venue.shortName.toUpperCase()}
            </h2>
            <Link href="/tournaments" className="text-xs font-semibold text-emerald-400 hover:underline">
              All PNW Tournaments →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingTournaments.map((t) => (
              <div
                key={t.slug}
                className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-cyan-300 font-bold">
                    <span>{formatDateRange(t.start_date, t.end_date)}</span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {t.age_groups}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-sm mt-1">
                    <Link href={`/tournaments/${t.slug}`} className="hover:text-emerald-300 transition">
                      {t.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{t.summary}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  {t.website_url ? (
                    <a
                      href={t.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-300 hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      Tournament Info <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-slate-500">{t.host_name}</span>
                  )}
                  <a
                    href={`/api/calendar/tournament/${t.slug}`}
                    download={`${t.slug}.ics`}
                    rel="nofollow"
                    className="inline-flex items-center gap-1 text-cyan-300 hover:underline font-semibold"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" /> .ics
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Matches + Recent Results at this Complex */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-cyan-400" />
              UPCOMING MATCHES ({upcomingMatches.length})
            </h2>
            <Link href="/matchday" className="text-xs font-semibold text-emerald-400 hover:underline">
              Full Weekend Hub →
            </Link>
          </div>
          {upcomingMatches.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No upcoming synced fixtures currently assigned to {venue.shortName}. Many leagues publish specific fields
              1–2 weeks before kickoff.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {upcomingMatches.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-cyan-300">
                      {formatShortDate(m.local_date)}
                      {m.local_time ? ` · ${m.local_time}` : ""}
                      {m.field_name ? ` · ${m.field_name}` : ""}
                    </span>
                    <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                  </div>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm">
                    <Link
                      href={m.home_team_slug ? `/teams/${m.home_team_slug}` : "#"}
                      className="flex items-center gap-2 min-w-0 hover:text-emerald-300 transition"
                    >
                      <ClubBadge name={m.home_team_name} logoUrl={m.home_club_logo} primaryColor={m.home_club_color} size="xs" />
                      <span className="font-semibold text-white truncate">{m.home_team_name}</span>
                    </Link>
                    <span className="text-xs font-bold text-slate-500">vs</span>
                    <Link
                      href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                      className="flex items-center justify-end gap-2 min-w-0 hover:text-emerald-300 transition text-right"
                    >
                      <span className="font-semibold text-white truncate">{m.away_team_name}</span>
                      <ClubBadge name={m.away_team_name} logoUrl={m.away_club_logo} primaryColor={m.away_club_color} size="xs" />
                    </Link>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/70">
                    <span className="text-[11px] text-slate-400 truncate">{m.division_name}</span>
                    <MatchShareButtons match={m} compact />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-emerald-400" />
              RECENT RESULTS ({recentResults.length})
            </h2>
          </div>
          {recentResults.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No completed matches recorded at this venue yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {recentResults.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      {formatShortDate(m.local_date)}
                      {m.field_name ? ` · ${m.field_name}` : ""}
                    </span>
                    <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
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
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/70">
                    <span className="text-[11px] text-slate-400 truncate">{m.division_name}</span>
                    <MatchShareButtons match={m} compact />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
