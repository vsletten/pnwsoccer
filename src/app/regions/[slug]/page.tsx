import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Calendar, Compass, MapPin, Shield, Trophy } from "lucide-react";
import { getRegionBySlug, SOCCER_REGIONS } from "@/lib/regions";
import { getClubDirectory } from "@/lib/queries";
import { PNW_VENUES } from "@/lib/venues";
import { getAllTournaments } from "@/lib/tournaments";
import { ClubBadge } from "@/components/ClubBadge";
import { LeaguePill } from "@/components/LeaguePill";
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
  const region = getRegionBySlug(slug);
  if (!region) return { title: "Region Not Found" };

  return {
    title: region.seoTitle,
    description: region.seoDescription,
    alternates: { canonical: `/regions/${region.slug}` },
    openGraph: {
      title: `${region.seoTitle} | PNW Soccer`,
      description: region.seoDescription,
      url: `https://pnwsoccer.ai/regions/${region.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${region.headline} — PNW Soccer` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${region.seoTitle} | PNW Soccer`,
      description: region.seoDescription,
      images: ["/opengraph-image"],
    },
  };
}

export default async function RegionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) notFound();

  const clubs = getClubDirectory()
    .filter((c) => c.is_wa && region.matchRegions.includes(c.region))
    .sort((a, b) => a.name.localeCompare(b.name));
  const venues = PNW_VENUES.filter((v) => region.matchRegions.includes(v.region));
  const tournaments = getAllTournaments().filter((t) => region.matchRegions.includes(t.region));
  const totalTeams = clubs.reduce((s, c) => s + c.team_count, 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: region.headline,
        url: `https://pnwsoccer.ai/regions/${region.slug}`,
        description: region.seoDescription,
        about: {
          "@type": "AdministrativeArea",
          name: region.name,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: "Regions", item: "https://pnwsoccer.ai/regions" },
          { "@type": "ListItem", position: 3, name: region.shortName, item: `https://pnwsoccer.ai/regions/${region.slug}` },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Breadcrumb + Share */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <Link href="/regions" className="text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> All WA Regions
          </Link>
          <span className="text-slate-700">·</span>
          <Link href="/tryouts" className="text-emerald-400 hover:underline">
            Tryout Hub
          </Link>
          <span className="text-slate-700">·</span>
          <Link href="/guides/ecnl-vs-mls-next-vs-rcl" className="text-cyan-300 hover:underline">
            League Explainer Guide
          </Link>
        </div>

        <PageShareBar path={`/regions/${region.slug}`} title={region.headline} campaign={`region_${region.slug}`} compact />
      </div>

      {/* Hero */}
      <section className="glass-panel pitch-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400" />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" /> {region.citiesLabel}
            </div>
            <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white leading-[0.95]">
              {region.headline.toUpperCase()}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{region.intro}</p>
            <p className="text-xs sm:text-sm text-emerald-100/90 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-4 py-2.5">
              <strong className="text-emerald-300">Local Parent Tip:</strong> {region.parentNote}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 tabular-nums">
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-emerald-400">{clubs.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Clubs</div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">{totalTeams}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Teams</div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-amber-300">{venues.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Complexes</div>
            </div>
          </div>
        </div>
      </section>

      {/* Local Clubs */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            {region.shortName.toUpperCase()} COMPETITIVE SOCCER CLUBS
          </h2>
          <Link href="/tryouts/compare" className="text-xs font-bold text-cyan-300 hover:underline">
            Compare Clubs Side-by-Side →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {clubs.map((club) => (
            <Link
              key={club.id}
              href={`/clubs/${club.slug}`}
              className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-emerald-500/45 p-4 transition flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ClubBadge name={club.name} logoUrl={club.logo_url} primaryColor={club.primary_color} size="md" />
                <div className="min-w-0">
                  <h3 className="font-bold text-white text-base truncate group-hover:text-emerald-300 transition">
                    {club.name}
                  </h3>
                  <div className="text-xs text-slate-400 truncate">
                    {club.city ? `${club.city}, WA` : club.region}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <div className="flex flex-wrap items-center gap-1">
                  {club.league_slugs.map((ls) => (
                    <LeaguePill key={ls} slug={ls} compact />
                  ))}
                </div>
                <span className="text-slate-400 tabular-nums">
                  <strong className="text-white">{club.team_count}</strong> teams ·{" "}
                  <strong className="text-emerald-400">{club.avg_ppm.toFixed(2)}</strong> PPM
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Local Venues + Tournaments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-400" />
              LOCAL FIELD &amp; COMPLEX GUIDES
            </h2>
            <Link href="/venues" className="text-xs font-bold text-amber-300 hover:underline">
              All 24 Venues →
            </Link>
          </div>
          {venues.length === 0 ? (
            <p className="text-xs text-slate-400">
              Browse all 24 statewide field guides on the{" "}
              <Link href="/venues" className="text-amber-300 underline">
                PNW Venue Directory
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-2.5">
              {venues.map((v) => (
                <Link
                  key={v.slug}
                  href={`/venues/${v.slug}`}
                  className="block rounded-xl bg-slate-900/75 border border-slate-800 hover:border-amber-400/45 p-3.5 transition group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-sm group-hover:text-amber-300 transition">{v.name}</h3>
                    <span className="text-[11px] text-slate-400 shrink-0">{v.surface}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{v.address}</div>
                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{v.parkingTip}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-cyan-400" />
              REGIONAL TOURNAMENTS (2026–27)
            </h2>
            <Link href="/tournaments" className="text-xs font-bold text-cyan-300 hover:underline">
              Full Calendar →
            </Link>
          </div>
          {tournaments.length === 0 ? (
            <p className="text-xs text-slate-400">
              Check the{" "}
              <Link href="/tournaments" className="text-cyan-300 underline">
                full Washington tournament calendar
              </Link>{" "}
              for statewide events and Starfire classics.
            </p>
          ) : (
            <div className="space-y-2.5">
              {tournaments.slice(0, 8).map((t) => (
                <Link
                  key={t.slug}
                  href={`/tournaments/${t.slug}`}
                  className="block rounded-xl bg-slate-900/75 border border-slate-800 hover:border-cyan-400/45 p-3.5 transition group"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-cyan-300 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {formatDateRange(t.start_date, t.end_date)}
                    </span>
                    <span className="text-slate-400">{t.age_groups}</span>
                  </div>
                  <h3 className="font-bold text-white text-sm group-hover:text-cyan-300 transition mt-1">{t.name}</h3>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {t.venue_name} · {t.city}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <SponsorSlot slot="club_banner" region={region.shortName} />

      {/* Cross-links to Guides + Other WA Regions */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-xl text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            PARENT GUIDES &amp; OTHER WASHINGTON REGIONS
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <Link href="/guides/ecnl-vs-mls-next-vs-rcl" className="text-emerald-300 hover:underline">
              ECNL vs MLS NEXT vs RCL →
            </Link>
            <Link href="/guides/cost-guide" className="text-cyan-300 hover:underline">
              WA Soccer Cost Guide →
            </Link>
            <Link href="/guides/wa-state-cup" className="text-amber-300 hover:underline">
              WA State Cup Qualifying →
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {SOCCER_REGIONS.filter((r) => r.slug !== region.slug).map((other) => (
            <Link
              key={other.slug}
              href={`/regions/${other.slug}`}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/85 border border-slate-800 text-slate-300 hover:border-emerald-400/50 hover:text-emerald-300 transition"
            >
              {other.shortName} Youth Soccer →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
