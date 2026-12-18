import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Car,
  ExternalLink,
  MapPin,
  Star,
  Trophy,
  Info,
} from "lucide-react";
import { getStarfireHubData } from "@/lib/tournaments";
import { StarfireWeatherWidget } from "@/components/StarfireWeatherWidget";
import { ClubBadge } from "@/components/ClubBadge";
import { LeaguePill } from "@/components/LeaguePill";
import { PageShareBar } from "@/components/PageShareBar";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Starfire Sports Complex Hub (Tukwila, WA)",
  description:
    "Starfire Sports youth soccer tournament calendar, live Tukwila matchday weather, field & parking tips, and every tracked MLS NEXT, ECNL, and RCL match played at Starfire.",
  alternates: { canonical: "/venues/starfire" },
};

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

export default function StarfireVenuePage() {
  const { upcomingTournaments, upcomingMatches, recentResults, totalTrackedMatches } = getStarfireHubData();

  const starfireJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "StadiumOrArena",
        name: "Starfire Sports Complex",
        url: "https://pnwsoccer.ai/venues/starfire",
        sameAs: ["https://www.starfiresports.com/"],
        address: {
          "@type": "PostalAddress",
          streetAddress: "14800 Starfire Way",
          addressLocality: "Tukwila",
          addressRegion: "WA",
          postalCode: "98188",
          addressCountry: "US",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 47.4694,
          longitude: -122.2489,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Venue Guides", item: "https://pnwsoccer.ai/venues" },
          { "@type": "ListItem", position: 3, name: "Starfire Sports Complex", item: "https://pnwsoccer.ai/venues/starfire" },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(starfireJsonLd) }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <Link href="/venues" className="text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> All PNW Soccer Venues
          </Link>
          <span className="text-slate-700">·</span>
          <Link href="/tournaments" className="text-slate-400 hover:text-cyan-300 inline-flex items-center gap-1">
            PNW Tournaments
          </Link>
          <span className="text-slate-700">·</span>
          <Link href="/regions/seattle" className="text-emerald-400 hover:underline">
            Seattle &amp; South King Hub
          </Link>
        </div>
        <PageShareBar path="/venues/starfire" title="Starfire Sports Complex Hub (Tukwila, WA)" campaign="venue_starfire" compact />
      </div>

      {/* Starfire Hero */}
      <section className="glass-panel rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Star className="w-3.5 h-3.5" />
              Premier PNW Soccer Complex · Tukwila, WA
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              STARFIRE SPORTS COMPLEX
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              The longtime hub of Puget Sound soccer and former Seattle Sounders FC training facility — 12 outdoor
              fields (including the 4,500-seat stadium pitch) plus 2 climate-controlled indoor turf arenas along the
              Green River in Tukwila.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Starfire+Sports+14800+Starfire+Way+Tukwila+WA+98188"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition"
              >
                <MapPin className="w-3.5 h-3.5" /> Directions (14800 Starfire Way) ↗
              </a>
              <a
                href="https://www.starfiresports.com/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 font-semibold transition"
              >
                Official Starfire Site <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 tabular-nums">
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl text-amber-300">
                {upcomingTournaments.length}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Tournaments</div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl text-cyan-300">{upcomingMatches.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Next Games</div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl text-emerald-400">{totalTrackedMatches}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">26–27 Matches</div>
            </div>
          </div>
        </div>
      </section>

      {/* Matchday Survival Tips + Live Tukwila Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <StarfireWeatherWidget />
        </div>
        <section className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="font-display italic font-extrabold text-xl text-white flex items-center gap-2">
            <Info className="w-5 h-5 text-emerald-400" />
            MATCHDAY KNOW-BEFORE-YOU-GO
          </h2>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <Car className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Weekend Parking:</strong> Paid parking is usually enforced Fri–Sun during
                tournaments and busy ECNL/RCL weekends. Allow an extra 15–20 min on tournament mornings.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Field Layout:</strong> Fields 1–4 &amp; Stadium sit near the main indoor
                campus; Fields 6–12 stretch east toward Fort Dent Park (bring a folding chair &amp; rain shell).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Schedules:</strong> Starfire typically publishes final tournament
                brackets &amp; field assignments 8–9 days before kickoff.
              </span>
            </li>
          </ul>
        </section>
      </div>

      {/* Optional Tukwila/South King Sponsor Strip (invisible until active sponsor exists) */}
      <SponsorSlot slot="match_strip" region="South King County" />

      {/* Upcoming Starfire Tournaments */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            UPCOMING TOURNAMENTS AT STARFIRE ({upcomingTournaments.length})
          </h2>
          <Link href="/tournaments" className="text-xs font-semibold text-emerald-400 hover:underline">
            View All PNW Tournaments →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {upcomingTournaments.map((t) => (
            <div
              key={t.slug}
              className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/40 p-4 flex flex-col justify-between gap-3 transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-cyan-300 tabular-nums">{formatDateRange(t.start_date, t.end_date)}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      t.date_confidence === "confirmed"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-slate-800 text-amber-200/90"
                    }`}
                  >
                    {t.date_confidence === "confirmed" ? "Confirmed" : "Annual Window"}
                  </span>
                </div>
                <h3 className="font-bold text-white text-base mt-1.5">
                  <Link href={`/tournaments/${t.slug}`} className="hover:text-amber-300 transition">
                    {t.name}
                  </Link>
                </h3>
                <div className="text-xs text-slate-400 mt-1">
                  {t.host_name} · {t.age_groups} ({t.genders}) · {t.level}
                </div>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{t.summary}</p>
              </div>

              <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  {t.website_url && (
                    <a
                      href={t.website_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-semibold"
                    >
                      Event Info <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <a
                  href={`/api/calendar/tournament/${t.slug}.ics`}
                  download={`${t.slug}.ics`}
                  rel="nofollow"
                  className="inline-flex items-center gap-1 text-cyan-400 hover:underline font-semibold"
                >
                  <CalendarPlus className="w-3.5 h-3.5" /> Add .ics
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live League Action at Starfire (pulled from SQLite matches!) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-cyan-400" />
            UPCOMING LEAGUE MATCHES AT STARFIRE ({upcomingMatches.length})
          </h2>
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {upcomingMatches.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">
                No upcoming league games assigned to Starfire yet — check back closer to weekend kickoff.
              </p>
            ) : (
              upcomingMatches.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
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
                      <ClubBadge
                        name={m.home_team_name}
                        logoUrl={m.home_club_logo}
                        primaryColor={m.home_club_color}
                        size="xs"
                      />
                      <span className="font-semibold text-white truncate">{m.home_team_name}</span>
                    </Link>
                    <span className="text-xs font-bold text-slate-500">vs</span>
                    <Link
                      href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                      className="flex items-center justify-end gap-2 min-w-0 hover:text-emerald-300 transition text-right"
                    >
                      <span className="font-semibold text-white truncate">{m.away_team_name}</span>
                      <ClubBadge
                        name={m.away_team_name}
                        logoUrl={m.away_club_logo}
                        primaryColor={m.away_club_color}
                        size="xs"
                      />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-emerald-400" />
            RECENT STARFIRE LEAGUE RESULTS
          </h2>
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {recentResults.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No recent results recorded at Starfire yet.</p>
            ) : (
              recentResults.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span>
                      {formatShortDate(m.local_date)}
                      {m.field_name ? ` · ${m.field_name}` : ""}
                    </span>
                    <LeaguePill slug={m.league_slug} label={m.league_short_name} compact />
                  </div>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm">
                    <Link
                      href={m.home_team_slug ? `/teams/${m.home_team_slug}` : "#"}
                      className="font-semibold text-white hover:text-emerald-300 truncate"
                    >
                      {m.home_team_name}
                    </Link>
                    <span className="font-display italic font-extrabold text-base text-emerald-300 tabular-nums px-2">
                      {m.home_score}–{m.away_score}
                    </span>
                    <Link
                      href={m.away_team_slug ? `/teams/${m.away_team_slug}` : "#"}
                      className="font-semibold text-white hover:text-emerald-300 truncate text-right"
                    >
                      {m.away_team_name}
                    </Link>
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
