import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  Car,
  Coffee,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { getAllTournaments, getTournamentBySlug } from "@/lib/tournaments";
import { googleMapsUrl, lookupVenueGuide } from "@/lib/venues";
import { VenueWeatherWidget } from "@/components/VenueWeatherWidget";
import { PageShareBar } from "@/components/PageShareBar";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const t = getTournamentBySlug(slug);
  if (!t) return { title: "Tournament Not Found" };

  const dates = formatDateRange(t.start_date, t.end_date);
  const title = `${t.name} (${dates} · ${t.city}, ${t.state})`;
  const description = `${t.name} hosted by ${t.host_name} at ${t.venue_name} (${t.city}, ${t.state}) on ${dates}. ${t.age_groups} ${t.genders} (${t.level}, ${t.sanctioning}) — field guide, parking tips, weather & .ics calendar download.`;

  return {
    title,
    description,
    alternates: { canonical: `/tournaments/${t.slug}` },
    openGraph: {
      title: `${title} | PNW Soccer`,
      description,
      url: `https://pnwsoccer.ai/tournaments/${t.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${t.name} — PNW Soccer` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PNW Soccer`,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function TournamentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = getTournamentBySlug(slug);
  if (!t) notFound();

  const dates = formatDateRange(t.start_date, t.end_date);
  const isConfirmed = t.date_confidence === "confirmed";
  const venueGuide = t.is_starfire ? lookupVenueGuide("Starfire Sports Complex") : lookupVenueGuide(t.venue_name);
  const mapHref = googleMapsUrl(t.venue_name, null, venueGuide?.address || `${t.city}, ${t.state}`);

  const allTournaments = getAllTournaments();
  const related = allTournaments
    .filter((other) => other.slug !== t.slug && (other.region === t.region || (t.is_starfire === 1 && other.is_starfire === 1)))
    .slice(0, 6);

  const tournamentJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsEvent",
        name: t.name,
        sport: "Soccer",
        startDate: t.start_date,
        endDate: t.end_date,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        url: `https://pnwsoccer.ai/tournaments/${t.slug}`,
        image: ["https://pnwsoccer.ai/opengraph-image", "https://pnwsoccer.ai/icons/icon-512.png"],
        description: `${t.age_groups} ${t.genders} · ${t.level} (${t.sanctioning}). ${t.summary}`,
        location: {
          "@type": "Place",
          name: venueGuide ? venueGuide.name : t.venue_name,
          address: {
            "@type": "PostalAddress",
            ...(venueGuide?.address ? { streetAddress: venueGuide.address } : {}),
            addressLocality: t.city,
            addressRegion: t.state,
            addressCountry: "US",
          },
          ...(venueGuide
            ? { geo: { "@type": "GeoCoordinates", latitude: venueGuide.lat, longitude: venueGuide.lng } }
            : {}),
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
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Tournaments", item: "https://pnwsoccer.ai/tournaments" },
          { "@type": "ListItem", position: 3, name: t.name, item: `https://pnwsoccer.ai/tournaments/${t.slug}` },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tournamentJsonLd) }}
      />

      {/* Breadcrumb + Share */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <Link href="/tournaments" className="text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> All PNW Tournaments
          </Link>
          {venueGuide && (
            <>
              <span className="text-slate-700">·</span>
              <Link href={`/venues/${venueGuide.slug}`} className="text-amber-300 hover:underline">
                {venueGuide.shortName} Guide
              </Link>
            </>
          )}
          {t.host_club_slug && (
            <>
              <span className="text-slate-700">·</span>
              <Link href={`/clubs/${t.host_club_slug}`} className="text-emerald-400 hover:underline">
                {t.host_name} Hub
              </Link>
            </>
          )}
        </div>

        <PageShareBar path={`/tournaments/${t.slug}`} title={t.name} campaign="tournament" compact />
      </div>

      {/* Hero Card */}
      <section className="glass-panel pitch-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400" />
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-bold tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              {dates}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                isConfirmed
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                  : "bg-slate-900/90 text-amber-200 border-amber-500/30"
              }`}
            >
              {isConfirmed ? "Confirmed Dates" : "Estimated Annual Window"}
            </span>
            {t.is_starfire === 1 && (
              <Link
                href="/venues/starfire"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-400/35 hover:bg-amber-500/25 transition"
              >
                <Star className="w-3 h-3" /> Starfire Sports
              </Link>
            )}
          </div>

          <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            {t.name}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">{t.summary}</p>

          {/* Key Fact Pills */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
                <Users className="w-3 h-3 text-emerald-400" /> Divisions &amp; Ages
              </div>
              <div className="text-sm font-bold text-white mt-1">{t.age_groups}</div>
              <div className="text-xs text-slate-400">{t.genders}</div>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-cyan-400" /> Level &amp; Sanctioning
              </div>
              <div className="text-sm font-bold text-white mt-1">{t.level}</div>
              <div className="text-xs text-slate-400">{t.sanctioning}</div>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" /> Host Organization
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {t.host_club_slug ? (
                  <Link href={`/clubs/${t.host_club_slug}`} className="text-emerald-300 hover:underline">
                    {t.host_name}
                  </Link>
                ) : (
                  t.host_name
                )}
              </div>
              <div className="text-xs text-slate-400">{t.region}</div>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-400" /> Primary Complex
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {venueGuide ? (
                  <Link href={`/venues/${venueGuide.slug}`} className="text-amber-300 hover:underline">
                    {t.venue_name}
                  </Link>
                ) : (
                  t.venue_name
                )}
              </div>
              <div className="text-xs text-slate-400">
                {t.city}, {t.state}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {t.website_url && (
              <a
                href={t.website_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs sm:text-sm hover:bg-emerald-400 transition"
              >
                Official Tournament Site <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {t.schedule_url && t.schedule_url !== t.website_url && (
              <a
                href={t.schedule_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-bold text-xs sm:text-sm hover:bg-cyan-500/25 transition"
              >
                Schedules &amp; Brackets <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <a
              href={`/api/calendar/tournament/${t.slug}.ics`}
              download={`${t.slug}.ics`}
              rel="nofollow"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 font-semibold text-xs sm:text-sm transition"
            >
              <CalendarPlus className="w-4 h-4" /> Add to Calendar (.ics)
            </a>
            {mapHref && (
              <a
                href={mapHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-200 font-semibold text-xs sm:text-sm transition"
              >
                <MapPin className="w-4 h-4 text-amber-400" /> Google Maps ↗
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Venue Survival Guide Preview + Live Field Weather */}
      {venueGuide && (
        <div className="space-y-4">
          <VenueWeatherWidget
            title={`${venueGuide.shortName} Field Conditions`}
            subtitle={venueGuide.address}
            lat={venueGuide.lat}
            lng={venueGuide.lng}
          />

          <section className="glass-panel rounded-2xl p-5 space-y-4 border-amber-500/25">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
                  Know Before You Go · Venue Survival Guide
                </div>
                <h2 className="font-display italic font-extrabold text-2xl text-white mt-0.5">
                  {venueGuide.name} ({venueGuide.city})
                </h2>
              </div>
              <Link
                href={`/venues/${venueGuide.slug}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200"
              >
                Open Full Complex Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-cyan-400" /> Parking &amp; Arrival
                </div>
                <p>{venueGuide.parkingTip}</p>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Coffee className="w-4 h-4 text-amber-400" /> Food, Coffee &amp; Restrooms
                </div>
                <p>{venueGuide.foodAndRestrooms}</p>
              </div>
            </div>
          </section>
        </div>
      )}

      <SponsorSlot slot="club_banner" region={t.region} />

      {/* Related Tournaments & Guides */}
      {related.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white">
              MORE {t.region.toUpperCase()} &amp; PNW TOURNAMENTS
            </h2>
            <Link href="/tournaments" className="text-xs font-bold text-emerald-400 hover:underline">
              Full Calendar →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {related.map((other) => (
              <Link
                key={other.slug}
                href={`/tournaments/${other.slug}`}
                className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-emerald-500/45 p-4 transition flex flex-col justify-between gap-2 group"
              >
                <div>
                  <div className="text-xs font-bold text-cyan-300 tabular-nums">
                    {formatDateRange(other.start_date, other.end_date)}
                  </div>
                  <h3 className="font-bold text-white text-sm group-hover:text-emerald-300 transition mt-1">
                    {other.name}
                  </h3>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {other.venue_name} · {other.city}
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span>
                    {other.age_groups} · {other.genders}
                  </span>
                  <span className="text-emerald-400 font-semibold">Details →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
