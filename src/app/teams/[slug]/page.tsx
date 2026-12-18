import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTeamDetail } from "@/lib/queries";
import { ClubBadge } from "@/components/ClubBadge";
import { FormPills, LeaguePill } from "@/components/LeaguePill";
import { SponsorSlot } from "@/components/SponsorSlot";
import { PageShareBar } from "@/components/PageShareBar";
import { TeamTrackerClient } from "@/components/TeamTrackerClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getTeamDetail(slug);
  if (!detail) {
    return { title: "Team Not Found" };
  }
  const { team, division, allMatches } = detail;
  const rankStr = team.rank ? `#${team.rank} in ${division.name}` : division.name;
  const title = `${team.name} (${team.league_short_name}) — Schedule, Standings & Results`;
  const description = `2026–27 schedule, live PPM standings (${rankStr}, ${team.wins}-${team.draws}-${team.losses}, ${team.ppm.toFixed(2)} PPM), match previews, weather, field maps, and .ics calendar feed for ${team.name} (${team.club_name}).`;
  const isThinOrNonWa = !team.club_is_wa || team.club_slug === "tbd" || allMatches.length < 3;

  return {
    title,
    description,
    alternates: { canonical: `/teams/${team.slug}` },
    ...(isThinOrNonWa ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${team.name} — ${team.league_short_name} | PNW Soccer`,
      description,
      url: `https://pnwsoccer.ai/teams/${team.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${team.name} — PNW Soccer` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${team.name} — ${team.league_short_name} | PNW Soccer`,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = getTeamDetail(slug);
  if (!detail) notFound();

  const { team, division, standings, clubSiblings, allMatches, upcoming, previous, nextMatch, whatsAtStake, teamScout } = detail;

  // Sibling age groups in the same league & gender (for instant switcher pills like mlsnexttracker.com!)
  const sameTrackSiblings = clubSiblings.filter(
    (s) => s.league_id === team.league_id && s.gender === team.gender
  );

  const teamJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsTeam",
        name: team.name,
        sport: "Soccer",
        url: `https://pnwsoccer.ai/teams/${team.slug}`,
        memberOf: {
          "@type": "SportsOrganization",
          name: `${team.league_name} — ${division.name}`,
        },
        parentOrganization: {
          "@type": "SportsOrganization",
          name: team.club_name,
          url: `https://pnwsoccer.ai/clubs/${team.club_slug}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PNW Soccer", item: "https://pnwsoccer.ai/" },
          { "@type": "ListItem", position: 2, name: team.club_name, item: `https://pnwsoccer.ai/clubs/${team.club_slug}` },
          { "@type": "ListItem", position: 3, name: team.name, item: `https://pnwsoccer.ai/teams/${team.slug}` },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(teamJsonLd) }}
      />
      {/* Breadcrumb + Quick Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs font-semibold">
          <Link href="/" className="text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Clubs
          </Link>
          <span className="text-slate-600">/</span>
          <Link href={`/clubs/${team.club_slug}`} className="text-emerald-400 hover:text-emerald-300">
            {team.club_name} Hub
          </Link>
        </div>

        <PageShareBar path={`/teams/${team.slug}`} title={team.name} campaign="team" compact />

        {/* Same-club age group quick switcher */}
        {sameTrackSiblings.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/clubs/${team.club_slug}`}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              Overview
            </Link>
            {sameTrackSiblings.slice(0, 8).map((sib) => (
              <Link
                key={sib.id}
                href={`/teams/${sib.slug}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                  sib.id === team.id
                    ? "bg-emerald-500 text-slate-950 border-emerald-400"
                    : "bg-slate-900/80 text-slate-300 border-slate-800 hover:border-emerald-400/50 hover:text-emerald-300"
                }`}
              >
                {sib.age_group}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Team Hero Card */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 relative overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{ background: `linear-gradient(90deg, ${team.club_primary_color}, #10b981, #38bdf8)` }}
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <ClubBadge
              name={team.club_name}
              logoUrl={team.club_logo_url}
              primaryColor={team.club_primary_color}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <LeaguePill slug={team.league_slug} label={team.league_short_name} />
                <span className="text-xs font-semibold text-slate-300">{division.name}</span>
                <span className="text-xs text-slate-500">· {division.season}</span>
              </div>
              <h1 className="font-display italic font-extrabold text-3xl sm:text-4xl text-white tracking-tight truncate">
                {team.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-400">
                <span>
                  <Link href={`/clubs/${team.club_slug}`} className="text-slate-300 hover:text-emerald-300 font-semibold">
                    {team.club_name}
                  </Link>
                  {team.club_city ? ` · ${team.club_city}` : ""}
                </span>
                <FormPills form={team.form} />
              </div>
            </div>
          </div>

          {/* Key Team Metrics */}
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 tabular-nums shrink-0">
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 text-center">
              <div className="font-display italic font-extrabold text-2xl text-emerald-400">
                #{team.rank ?? "—"}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Rank</div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 text-center">
              <div className="font-display italic font-extrabold text-2xl text-white">
                {team.ppm.toFixed(2)}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">PPM</div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 text-center">
              <div className="font-display italic font-extrabold text-2xl text-cyan-300">
                {team.wins}-{team.draws}-{team.losses}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">W-D-L</div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 text-center">
              <div className={`font-display italic font-extrabold text-2xl ${team.gd >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {team.gd > 0 ? `+${team.gd}` : team.gd}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">GD</div>
            </div>
            <div className="hidden sm:block rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 text-center">
              <div className="font-display italic font-extrabold text-2xl text-white">
                {team.gf}:{team.ga}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">GF:GA</div>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Matchday Partner Strip (invisible until active sponsor exists) */}
      <SponsorSlot slot="match_strip" region={team.club_region} />

      {/* Interactive Tracker */}
      <TeamTrackerClient
        team={team}
        standings={standings}
        upcoming={upcoming}
        previous={previous}
        allMatches={allMatches}
        nextMatch={nextMatch}
        whatsAtStake={whatsAtStake}
        teamScout={teamScout}
      />
    </div>
  );
}
