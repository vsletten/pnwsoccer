"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarPlus,
  Check,
  ClipboardCheck,
  DollarSign,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  Plus,
  Scale,
  Share2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  nearestVenueDistance,
  PNW_COMMUTE_AREAS,
  teamMatchesAgeFilter,
  type FeeModelType,
  type TryoutClubEntry,
} from "@/lib/tryouts-shared";
import { googleMapsUrl } from "@/lib/venues";
import { ClubBadge } from "./ClubBadge";
import { LeaguePill } from "./LeaguePill";

interface ClubCompareClientProps {
  clubs: TryoutClubEntry[];
  initialSlugs: string[];
  initialAge: string;
  initialGender: "all" | "Boys" | "Girls";
  initialArea: string;
}

const AGE_OPTIONS = ["all", "U12", "U13", "U14", "U15", "U16", "U17", "U18/19"];

const PRESETS = [
  {
    label: "Eastside & Seattle",
    slugs: ["crossfire-premier", "eastside-fc", "seattle-united"],
    area: "bellevue",
  },
  {
    label: "South King & South Sound",
    slugs: ["pacnw-sc", "washington-premier-fc", "valor-soccer", "highline-premier-fc"],
    area: "renton-tukwila",
  },
  {
    label: "North Sound",
    slugs: ["washington-rush", "snohomish-united", "sound-fc", "northwest-united"],
    area: "everett-mill-creek",
  },
  {
    label: "MLS NEXT Boys (Puget Sound)",
    slugs: ["seattle-sounders-fc", "washington-rush", "seattle-celtic", "atletico-fc"],
    area: "central-seattle",
    gender: "Boys" as const,
  },
  {
    label: "Eastern & Central WA",
    slugs: ["spokane-sounders", "three-rivers-sc", "sozo-fc", "washington-east-surf"],
    area: "spokane",
  },
];

const FEE_MODEL_BADGE: Record<FeeModelType, string> = {
  all_inclusive: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  academy_funded: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  club_plus_team: "bg-amber-500/15 text-amber-200 border-amber-400/35",
  tiered: "bg-violet-500/15 text-violet-300 border-violet-400/35",
  check_club: "bg-slate-800 text-slate-300 border-slate-700",
};

export function ClubCompareClient({
  clubs,
  initialSlugs,
  initialAge,
  initialGender,
  initialArea,
}: ClubCompareClientProps) {
  const clubMap = useMemo(() => {
    const m = new Map<string, TryoutClubEntry>();
    for (const c of clubs) m.set(c.clubSlug, c);
    return m;
  }, [clubs]);

  const defaultSlugs = useMemo(() => {
    const valid = initialSlugs.filter((s) => clubMap.has(s)).slice(0, 4);
    if (valid.length > 0) return valid;
    return ["crossfire-premier", "eastside-fc", "seattle-united"].filter((s) => clubMap.has(s));
  }, [initialSlugs, clubMap]);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(defaultSlugs);
  const [ageFilter, setAgeFilter] = useState<string>(AGE_OPTIONS.includes(initialAge) ? initialAge : "all");
  const [genderFilter, setGenderFilter] = useState<"all" | "Boys" | "Girls">(initialGender);
  const [areaId, setAreaId] = useState<string>(initialArea || "none");
  const [addSlug, setAddSlug] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Sync URL cleanly for easy sharing with spouse/family
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedSlugs.length > 0) params.set("clubs", selectedSlugs.join(","));
    if (ageFilter !== "all") params.set("age", ageFilter);
    if (genderFilter !== "all") params.set("gender", genderFilter);
    if (areaId !== "none") params.set("area", areaId);
    const qs = params.toString();
    const target = qs ? `/tryouts/compare?${qs}` : "/tryouts/compare";
    window.history.replaceState({}, "", target);
  }, [selectedSlugs, ageFilter, genderFilter, areaId]);

  const selectedClubs = useMemo(
    () => selectedSlugs.map((s) => clubMap.get(s)).filter((c): c is TryoutClubEntry => Boolean(c)),
    [selectedSlugs, clubMap]
  );

  const availableToAdd = useMemo(
    () => clubs.filter((c) => !selectedSlugs.includes(c.clubSlug)),
    [clubs, selectedSlugs]
  );

  const selectedArea = useMemo(
    () => PNW_COMMUTE_AREAS.find((a) => a.id === areaId) || null,
    [areaId]
  );

  function handleAddClub(slug: string) {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= 4) return;
    setSelectedSlugs((prev) => [...prev, slug]);
    setAddSlug("");
  }

  function handleRemoveClub(slug: string) {
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
  }

  async function handleCopyShareUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  }

  const colClass =
    selectedClubs.length <= 2
      ? "grid-cols-1 md:grid-cols-2"
      : selectedClubs.length === 3
        ? "grid-cols-1 md:grid-cols-3"
        : "grid-cols-1 md:grid-cols-2 xl:grid-cols-4";

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">Quick Presets:</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setSelectedSlugs(preset.slugs.filter((s) => clubMap.has(s)));
                  if (preset.area) setAreaId(preset.area);
                  if (preset.gender) setGenderFilter(preset.gender);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900/80 text-slate-300 border border-slate-800 hover:border-emerald-400/50 hover:text-emerald-300 transition cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 transition cursor-pointer"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedUrl ? "Comparison Link Copied!" : "Copy Shareable Comparison Link"}
          </button>
        </div>

        {/* Picker + Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3 border-t border-slate-800/80">
          {/* Add Club */}
          <div className="flex items-center gap-1.5">
            <select
              value={addSlug}
              onChange={(e) => handleAddClub(e.target.value)}
              disabled={selectedSlugs.length >= 4}
              aria-label="Add club to compare"
              className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-400 disabled:opacity-50"
            >
              <option value="">
                {selectedSlugs.length >= 4 ? "Max 4 clubs selected" : `+ Add club (${selectedSlugs.length}/4)...`}
              </option>
              {availableToAdd.map((c) => (
                <option key={c.clubSlug} value={c.clubSlug}>
                  {c.clubName} ({c.region})
                </option>
              ))}
            </select>
          </div>

          {/* Age Filter */}
          <select
            value={ageFilter}
            onChange={(e) => setAgeFilter(e.target.value)}
            aria-label="Filter comparison by age group"
            className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-400"
          >
            <option value="all">All Tracked Ages (U12–U19)</option>
            {AGE_OPTIONS.filter((a) => a !== "all").map((age) => (
              <option key={age} value={age}>
                {age} Bracket Ladder
              </option>
            ))}
          </select>

          {/* Gender Filter */}
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value as "all" | "Boys" | "Girls")}
            aria-label="Filter comparison by gender"
            className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-400"
          >
            <option value="all">Boys &amp; Girls Teams</option>
            <option value="Boys">Boys Only</option>
            <option value="Girls">Girls Only</option>
          </select>

          {/* Commute Area */}
          <div className="relative h-10">
            <Navigation className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              aria-label="Your neighborhood for commute comparison"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-900/90 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400 truncate"
            >
              <option value="none">Commute: Pick Your Area</option>
              {PNW_COMMUTE_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  From {area.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Chips */}
        {selectedClubs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedClubs.map((c) => (
              <span
                key={c.clubSlug}
                className="inline-flex items-center gap-2 pl-2.5 pr-1.5 py-1 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-semibold"
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.primaryColor }} />
                {c.clubName}
                <button
                  type="button"
                  onClick={() => handleRemoveClub(c.clubSlug)}
                  className="p-0.5 text-slate-400 hover:text-rose-300 cursor-pointer"
                  aria-label={`Remove ${c.clubName}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {selectedClubs.length < 4 && (
              <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                <Plus className="w-3 h-3" /> Add up to {4 - selectedClubs.length} more
              </span>
            )}
          </div>
        )}
      </section>

      {/* Neutrality Note on Comparing Multi-League Records */}
      <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-100/90">
        <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <div>
          <strong className="text-amber-200">How to read live team depth neutrally:</strong> More teams in an age group
          often means a deeper internal ladder (1st/2nd/3rd teams), while smaller clubs may focus on one tight roster.
          Win-loss records across different tiers (e.g., ECNL vs. RCL D3) are not directly apples-to-apples — always
          weigh coaching fit, commute, and playing time alongside division level.
        </div>
      </div>

      {/* Empty State */}
      {selectedClubs.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
          <Scale className="w-8 h-8 text-emerald-400 mx-auto" />
          <div className="text-lg font-bold text-white">Select 2 to 4 Washington clubs to compare</div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Pick a regional preset above or use the dropdown to add clubs side-by-side.
          </p>
        </div>
      ) : (
        /* Side-by-Side Comparison Columns */
        <div className={`grid ${colClass} gap-4`}>
          {selectedClubs.map((club) => {
            const p = club.profile;
            const matchingTeams = club.liveTeams.filter(
              (t) =>
                teamMatchesAgeFilter(t.age_group, ageFilter) &&
                (genderFilter === "all" || t.gender === genderFilter)
            );
            const dist = selectedArea ? nearestVenueDistance(selectedArea, p.primaryVenues) : null;

            // Group matching teams by league for clean ladder display
            const uniqueMatchingLeagues = [...new Set(matchingTeams.map((t) => t.league_short_name))];

            return (
              <div
                key={club.clubSlug}
                className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between relative"
              >
                <div
                  className="h-1.5 w-full"
                  style={{ background: `linear-gradient(90deg, ${club.primaryColor}, #10b981, #38bdf8)` }}
                />

                <div className="p-4 sm:p-5 space-y-5 flex-1">
                  {/* Column Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <ClubBadge
                        name={club.clubName}
                        logoUrl={club.logoUrl}
                        primaryColor={club.primaryColor}
                        size="md"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/clubs/${club.clubSlug}`}
                          className="font-display italic font-extrabold text-xl text-white hover:text-emerald-300 transition leading-tight block"
                        >
                          {club.clubName}
                        </Link>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {club.city ? `${club.city} · ${club.region}` : club.region}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveClub(club.clubSlug)}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-slate-800/80 cursor-pointer"
                      aria-label={`Remove ${club.clubName}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Section 1: Platforms & Overall Footprint */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-800/80">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Leagues &amp; Platforms
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {club.liveLeagueSlugs.map((ls) => (
                        <LeaguePill key={ls} slug={ls} compact />
                      ))}
                      {p.additionalPlatforms
                        .filter(
                          (ap) => !club.liveLeagues.some((ll) => ll.toLowerCase() === ap.toLowerCase())
                        )
                        .map((ap) => (
                          <span
                            key={ap}
                            className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700"
                          >
                            {ap}
                          </span>
                        ))}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      Total tracked teams (U12–U19): <strong className="text-white">{club.liveTeamCount}</strong>
                    </div>
                  </div>

                  {/* Section 2: Live Pathway Depth for Selected Age/Gender */}
                  <div className="space-y-2 pt-3 border-t border-slate-800/80">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                        Live {ageFilter === "all" ? "All-Age" : ageFilter}{" "}
                        {genderFilter === "all" ? "" : genderFilter} Ladder
                      </span>
                      <span className="text-xs font-extrabold text-white tabular-nums">
                        {matchingTeams.length} {matchingTeams.length === 1 ? "team" : "teams"}
                      </span>
                    </div>

                    {matchingTeams.length === 0 ? (
                      <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-2.5 text-[11px] text-slate-400">
                        No live synced teams in this exact bracket — check the club&rsquo;s site for WPL, GA, or
                        select-tier rosters.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {uniqueMatchingLeagues.length > 0 && (
                          <div className="text-[11px] text-slate-400">
                            Tiers represented:{" "}
                            <span className="text-slate-200 font-semibold">{uniqueMatchingLeagues.join(" · ")}</span>
                          </div>
                        )}
                        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                          {matchingTeams.slice(0, 10).map((t) => (
                            <Link
                              key={t.id}
                              href={`/teams/${t.slug}`}
                              className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-emerald-400/45 px-2.5 py-1.5 text-[11px] transition"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-white truncate">
                                  <span className="text-emerald-300 mr-1">[{t.league_short_name}]</span>
                                  {t.division_name}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {t.age_group} {t.gender}
                                  {t.rank ? ` · #${t.rank}` : ""}
                                </div>
                              </div>
                              <div className="shrink-0 text-right tabular-nums">
                                <div className="text-slate-200 font-bold">
                                  {t.wins}-{t.draws}-{t.losses}
                                </div>
                                <div className="text-[10px] text-cyan-300">{t.ppm.toFixed(2)} PPM</div>
                              </div>
                            </Link>
                          ))}
                          {matchingTeams.length > 10 && (
                            <Link
                              href={`/clubs/${club.clubSlug}`}
                              className="block text-center text-[11px] font-semibold text-emerald-400 hover:underline pt-1"
                            >
                              View all {matchingTeams.length} matching teams →
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Section 3: Primary Training Fields & Commute */}
                  <div className="space-y-2 pt-3 border-t border-slate-800/80">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-cyan-400" /> Training Fields &amp; Commute
                    </div>

                    {dist && selectedArea && (
                      <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/30 px-3 py-2 text-xs">
                        <div className="font-bold text-cyan-200 tabular-nums">
                          ~{Math.round(dist.miles)} miles (straight-line)
                        </div>
                        <div className="text-[11px] text-cyan-100/80">
                          Nearest: {dist.venueName} from {selectedArea.label.split("/")[0].trim()}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      {p.primaryVenues.map((v) => {
                        const mapHref = googleMapsUrl(v.name, null, v.city);
                        return (
                          <div key={v.name} className="text-xs flex items-center justify-between gap-2">
                            <span className="text-slate-200 truncate">{v.name}</span>
                            {mapHref && (
                              <a
                                href={mapHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-cyan-400 hover:underline shrink-0"
                              >
                                Map ↗
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section 4: Tryout Logistics */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-800/80 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        Tryout Window &amp; Reg
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          p.dateConfidence === "confirmed"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {p.dateConfidence === "confirmed" ? "Confirmed" : "Typical"}
                      </span>
                    </div>
                    <div className="text-white font-semibold">{p.tryoutWindowLabel}</div>
                    <div className="text-[11px] text-slate-300">
                      Tryout fee: <span className="text-white">{p.tryoutFee}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Platform: {p.registrationPlatform}
                      {p.hasWinterHsWindow ? " · Has Winter HS window" : ""}
                    </div>
                  </div>

                  {/* Section 5: Fee Model & Aid */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-800/80 text-xs">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                        <DollarSign className="w-3 h-3 text-emerald-400" /> Fee Structure
                      </span>
                      {p.financialAidAvailable && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                          Aid Available
                        </span>
                      )}
                    </div>
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${FEE_MODEL_BADGE[p.feeModel]}`}
                      >
                        {p.feeModelLabel}
                      </span>
                    </div>
                    <div className="text-slate-100 font-medium text-[11px]">
                      {p.publishedFeeRange ? p.publishedFeeRange : "Published annually on official club site"}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{p.feeNotes}</p>
                  </div>
                </div>

                {/* Official Links Footer */}
                <div className="p-4 bg-slate-950/60 border-t border-slate-800/80 space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <a
                      href={p.officialTryoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/25 transition"
                    >
                      Tryouts
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={p.officialCoachesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-semibold bg-slate-900 text-slate-200 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200 transition"
                    >
                      <Users className="w-3 h-3 text-cyan-400" />
                      Coach Bios
                    </a>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <Link
                      href={`/clubs/${club.clubSlug}`}
                      className="text-emerald-400 hover:underline font-semibold"
                    >
                      Full Club Hub →
                    </Link>
                    <a
                      href={`/api/calendar/tryout/${club.clubSlug}`}
                      download={`${club.clubSlug}-tryouts.ics`}
                      rel="nofollow"
                      className="inline-flex items-center gap-1 text-cyan-300 hover:underline font-semibold"
                    >
                      <CalendarPlus className="w-3 h-3" /> .ics Reminder
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bridge to Preference-Based Parent Guide */}
      <section className="glass-panel rounded-2xl p-5 border-violet-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
            <Sparkles className="w-3.5 h-3.5" /> Next Step Before Paying a Commitment Deposit
          </div>
          <h3 className="font-display italic font-extrabold text-2xl text-white">
            BUILD YOUR CUSTOM TRYOUT QUESTION CHECKLIST
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Tell the Parent Decision Guide what matters most for your player (playing time, college recruiting, multi-sport
            balance, budget predictability, or high school soccer) to generate a printable question sheet for these clubs.
          </p>
        </div>
        <Link
          href="/tryouts/guide"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-violet-500/20 text-violet-200 border border-violet-400/45 hover:bg-violet-500/30 transition"
        >
          <ClipboardCheck className="w-4 h-4" />
          Open Decision Guide →
        </Link>
      </section>
    </div>
  );
}
