"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calculator,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  ExternalLink,
  MapPin,
  Navigation,
  PlusCircle,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  calculateSchoolYearAgeGroup,
  nearestVenueDistance,
  PNW_COMMUTE_AREAS,
  teamMatchesAgeFilter,
  type FeeModelType,
  type TryoutClubEntry,
} from "@/lib/tryouts-shared";
import { googleMapsUrl } from "@/lib/venues";
import { ClubBadge } from "./ClubBadge";
import { LeaguePill } from "./LeaguePill";

interface TryoutsHubClientProps {
  clubs: TryoutClubEntry[];
}

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

const BIRTH_YEARS = [2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010, 2009];
const AGE_FILTER_OPTIONS = ["all", "U12", "U13", "U14", "U15", "U16", "U17", "U18/19"];

const FEE_MODEL_BADGE: Record<FeeModelType, string> = {
  all_inclusive: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  academy_funded: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  club_plus_team: "bg-amber-500/15 text-amber-200 border-amber-400/35",
  tiered: "bg-violet-500/15 text-violet-300 border-violet-400/35",
  check_club: "bg-slate-800 text-slate-300 border-slate-700",
};

export function TryoutsHubClient({ clubs }: TryoutsHubClientProps) {
  // Age-group calculator state (100% local, zero PII sent to server)
  const [calcSeasonEnd, setCalcSeasonEnd] = useState<2027 | 2028>(2028);
  const [birthMonth, setBirthMonth] = useState<number>(5);
  const [birthYear, setBirthYear] = useState<number>(2014);
  const [calcExpanded, setCalcExpanded] = useState<boolean>(true);

  // Directory filters
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState<"all" | "Boys" | "Girls">("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [feeModelFilter, setFeeModelFilter] = useState<"all" | FeeModelType>("all");
  const [winterHsOnly, setWinterHsOnly] = useState(false);
  const [commuteAreaId, setCommuteAreaId] = useState("none");

  // Compare selection tray (up to 4 clubs)
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  // Submit/update club tryout info modal
  const [submitOpen, setSubmitOpen] = useState(false);
  const [subClubName, setSubClubName] = useState("");
  const [subClubSlug, setSubClubSlug] = useState("");
  const [subDates, setSubDates] = useState("");
  const [subLocation, setSubLocation] = useState("");
  const [subFee, setSubFee] = useState("");
  const [subTryoutUrl, setSubTryoutUrl] = useState("");
  const [subCoachesUrl, setSubCoachesUrl] = useState("");
  const [subEmail, setSubEmail] = useState("");
  const [subNotes, setSubNotes] = useState("");
  const [companyHp, setCompanyHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitDone, setSubmitDone] = useState(false);

  const ageCalc = useMemo(
    () => calculateSchoolYearAgeGroup(birthMonth, birthYear, calcSeasonEnd),
    [birthMonth, birthYear, calcSeasonEnd]
  );

  const selectedArea = useMemo(
    () => PNW_COMMUTE_AREAS.find((a) => a.id === commuteAreaId) || null,
    [commuteAreaId]
  );

  const regions = useMemo(() => [...new Set(clubs.map((c) => c.region))].sort(), [clubs]);

  const filteredClubs = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = clubs
      .map((club) => {
        const bracketTeams = club.liveTeams.filter((t) => {
          const ageOk = teamMatchesAgeFilter(t.age_group, ageFilter);
          const genderOk = genderFilter === "all" || t.gender === genderFilter;
          return ageOk && genderOk;
        });

        const dist = selectedArea ? nearestVenueDistance(selectedArea, club.profile.primaryVenues) : null;

        return { club, bracketTeams, dist };
      })
      .filter(({ club, bracketTeams }) => {
        if (regionFilter !== "all" && club.region !== regionFilter) return false;
        if (feeModelFilter !== "all" && club.profile.feeModel !== feeModelFilter) return false;
        if (winterHsOnly && !club.profile.hasWinterHsWindow) return false;

        if (ageFilter !== "all" || genderFilter !== "all") {
          if (bracketTeams.length === 0) return false;
        }

        if (platformFilter !== "all") {
          const allPlatforms = [
            ...club.liveLeagues,
            ...club.profile.additionalPlatforms,
          ].map((p) => p.toLowerCase());
          const target = platformFilter.toLowerCase();
          const hasMatch = allPlatforms.some((p) => p.includes(target));
          if (!hasMatch) return false;
        }

        if (q) {
          const venuesText = club.profile.primaryVenues.map((v) => `${v.name} ${v.city}`).join(" ");
          const hay = [
            club.clubName,
            club.shortName,
            club.city,
            club.region,
            venuesText,
            club.liveLeagues.join(" "),
            club.profile.additionalPlatforms.join(" "),
            club.profile.tryoutNotes,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }

        return true;
      });

    if (selectedArea) {
      list.sort((a, b) => (a.dist?.miles ?? 9999) - (b.dist?.miles ?? 9999));
    } else if (ageFilter !== "all" || genderFilter !== "all") {
      list.sort(
        (a, b) =>
          b.bracketTeams.length - a.bracketTeams.length ||
          b.club.liveTeamCount - a.club.liveTeamCount ||
          a.club.clubName.localeCompare(b.club.clubName)
      );
    }

    return list;
  }, [clubs, query, regionFilter, ageFilter, genderFilter, platformFilter, feeModelFilter, winterHsOnly, selectedArea]);

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  }

  function openUpdateModalForClub(club?: TryoutClubEntry) {
    setSubClubName(club ? club.clubName : "");
    setSubClubSlug(club ? club.clubSlug : "");
    setSubDates(club ? club.profile.tryoutWindowLabel : "");
    setSubLocation(club ? club.profile.primaryVenues.map((v) => v.name).join(", ") : "");
    setSubFee(club?.profile.publishedFeeRange || "");
    setSubTryoutUrl(club ? club.profile.officialTryoutUrl : "");
    setSubCoachesUrl(club ? club.profile.officialCoachesUrl : "");
    setSubEmail("");
    setSubNotes("");
    setSubmitError(null);
    setSubmitDone(false);
    setSubmitOpen(true);
  }

  async function handleSubmitUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/tryouts/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clubName: subClubName,
          clubSlug: subClubSlug,
          tryoutDates: subDates,
          tryoutLocation: subLocation,
          feeSummary: subFee,
          tryoutUrl: subTryoutUrl,
          coachesUrl: subCoachesUrl,
          contactEmail: subEmail,
          notes: subNotes,
          company_hp: companyHp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit right now.");
      } else {
        setSubmitDone(true);
      }
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const compareHref = useMemo(() => {
    const params = new URLSearchParams();
    if (compareSlugs.length > 0) params.set("clubs", compareSlugs.join(","));
    if (ageFilter !== "all") params.set("age", ageFilter);
    if (genderFilter !== "all") params.set("gender", genderFilter);
    if (commuteAreaId !== "none") params.set("area", commuteAreaId);
    const qs = params.toString();
    return qs ? `/tryouts/compare?${qs}` : "/tryouts/compare";
  }, [compareSlugs, ageFilter, genderFilter, commuteAreaId]);

  return (
    <div className="space-y-6 pb-20">
      {/* 2027-28 School-Year Age-Group Calculator */}
      <section className="glass-panel rounded-2xl p-5 border-cyan-500/30 relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-emerald-400 to-violet-400" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Calculator className="w-3.5 h-3.5" />
              Aug 1 – Jul 31 School-Year Cutoff Calculator
            </div>
            <h2 className="font-display italic font-extrabold text-xl sm:text-2xl text-white mt-0.5">
              WHICH TRYOUT AGE GROUP IS MY PLAYER?
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-900/90 border border-slate-800 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setCalcSeasonEnd(2028)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                  calcSeasonEnd === 2028 ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400 hover:text-white"
                }`}
              >
                2027–28 Tryouts
              </button>
              <button
                type="button"
                onClick={() => setCalcSeasonEnd(2027)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                  calcSeasonEnd === 2027 ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400 hover:text-white"
                }`}
              >
                2026–27 Current
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCalcExpanded((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white border border-slate-800 cursor-pointer"
            >
              {calcExpanded ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {calcExpanded && (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-4 items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="text-xs text-slate-300 font-semibold flex flex-col gap-1">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">Birth Month</span>
                <select
                  value={birthMonth}
                  onChange={(e) => setBirthMonth(Number(e.target.value))}
                  className="bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs text-slate-300 font-semibold flex flex-col gap-1">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">Birth Year</span>
                <select
                  value={birthYear}
                  onChange={(e) => setBirthYear(Number(e.target.value))}
                  className="bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  {BIRTH_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    {ageCalc.seasonLabel} Club Bracket
                  </div>
                  <div className="font-display italic font-extrabold text-2xl sm:text-3xl text-emerald-400 leading-none mt-0.5">
                    {ageCalc.uAge >= 7 && ageCalc.uAge <= 19 ? ageCalc.uLabel : `U${ageCalc.uAge}`}
                  </div>
                </div>
                <div className="text-xs text-slate-300 space-y-0.5">
                  <div>
                    <span className="text-slate-400">Cutoff window:</span>{" "}
                    <strong className="text-white">{ageCalc.cutoffWindow}</strong> ({ageCalc.typicalGrade})
                  </div>
                  <div>
                    <span className="text-slate-400">Match format:</span>{" "}
                    <strong className="text-cyan-300">{ageCalc.formatLabel}</strong> ·{" "}
                    <span className="text-slate-400">WYS EPD (calendar year):</span>{" "}
                    <strong className="text-amber-300">{ageCalc.epdBirthYearPool}</strong>
                  </div>
                </div>
              </div>

              {ageCalc.dbAgeGroups.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setAgeFilter(ageCalc.uLabel)}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
                >
                  Filter Clubs to {ageCalc.uLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <div className="text-[11px] text-slate-400 max-w-[230px]">
                  Live league standings start at U12; all WA clubs below also run U8–U11 academy &amp; premier tryouts.
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Filter & Commute Control Strip */}
      <section className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 items-center">
          {/* Search */}
          <div className="relative h-10">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search club, city, or field..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          {/* Your Area / Commute */}
          <div className="relative h-10">
            <Navigation className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={commuteAreaId}
              onChange={(e) => setCommuteAreaId(e.target.value)}
              aria-label="Your area for commute distance"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400 truncate"
            >
              <option value="none">Sort: Club Size (or Pick Area)</option>
              {PNW_COMMUTE_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  Near {area.label}
                </option>
              ))}
            </select>
          </div>

          {/* Region */}
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            aria-label="Filter by region"
            className="w-full h-10 px-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
          >
            <option value="all">All WA Regions ({clubs.length} clubs)</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {/* Platform / League */}
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter by league or platform"
            className="w-full h-10 px-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
          >
            <option value="all">All Leagues &amp; Platforms</option>
            <option value="MLS NEXT">MLS NEXT (Boys)</option>
            <option value="ECNL">ECNL / ECNL RL</option>
            <option value="Girls Academy">Girls Academy (GA)</option>
            <option value="RCL">Regional Club League (RCL)</option>
            <option value="WPL">WPL / PSPL</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            {/* Age bracket pills */}
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">Age:</span>
              {AGE_FILTER_OPTIONS.map((age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => setAgeFilter(age)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    ageFilter === age
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/50"
                      : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {age === "all" ? "All" : age}
                </button>
              ))}
            </div>

            {/* Gender pills */}
            <div className="flex items-center gap-1">
              {(["all", "Boys", "Girls"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderFilter(g)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    genderFilter === g
                      ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/50"
                      : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {g === "all" ? "Boys & Girls" : g}
                </button>
              ))}
            </div>

            {/* Fee model dropdown */}
            <select
              value={feeModelFilter}
              onChange={(e) => setFeeModelFilter(e.target.value as "all" | FeeModelType)}
              aria-label="Filter by fee model"
              className="px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
            >
              <option value="all">All Fee Models</option>
              <option value="all_inclusive">All-Inclusive Dues</option>
              <option value="club_plus_team">Club + Team Fees</option>
              <option value="tiered">Tiered by Pathway</option>
              <option value="academy_funded">Academy-Funded ($0)</option>
            </select>

            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={winterHsOnly}
                onChange={(e) => setWinterHsOnly(e.target.checked)}
                className="accent-emerald-400"
              />
              Winter HS Tryouts
            </label>
          </div>

          <button
            type="button"
            onClick={() => openUpdateModalForClub()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 transition cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Submit / Update Tryout Dates
          </button>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div>
          Showing <strong className="text-white">{filteredClubs.length}</strong> of {clubs.length} Washington clubs
          {selectedArea && (
            <span>
              {" "}
              · sorted by proximity to <strong className="text-cyan-300">{selectedArea.label}</strong> (straight-line miles)
            </span>
          )}
          {(ageFilter !== "all" || genderFilter !== "all") && (
            <span>
              {" "}
              · filtered to{" "}
              <strong className="text-emerald-300">
                {ageFilter === "all" ? "All Ages" : ageFilter} {genderFilter === "all" ? "Boys & Girls" : genderFilter}
              </strong>
            </span>
          )}
        </div>
        {(query ||
          regionFilter !== "all" ||
          ageFilter !== "all" ||
          genderFilter !== "all" ||
          platformFilter !== "all" ||
          feeModelFilter !== "all" ||
          winterHsOnly ||
          commuteAreaId !== "none") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRegionFilter("all");
              setAgeFilter("all");
              setGenderFilter("all");
              setPlatformFilter("all");
              setFeeModelFilter("all");
              setWinterHsOnly(false);
              setCommuteAreaId("none");
            }}
            className="text-emerald-400 hover:underline font-semibold cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Club Tryout Cards Grid */}
      {filteredClubs.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center space-y-3">
          <div className="text-base font-bold text-white">No clubs match that exact filter combination.</div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try clearing the age/gender bracket filter or widening your region — some clubs field select/WPL teams that
            are tracked under their official site rather than live RCL/ECNL/MLS NEXT feeds.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredClubs.map(({ club, bracketTeams, dist }) => {
            const p = club.profile;
            const isCompared = compareSlugs.includes(club.clubSlug);
            const compareFull = !isCompared && compareSlugs.length >= 4;
            const showingBracket = ageFilter !== "all" || genderFilter !== "all";

            return (
              <article
                key={club.clubSlug}
                className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden transition ${
                  isCompared ? "border-emerald-400/60 ring-1 ring-emerald-400/25" : "hover:border-slate-700"
                }`}
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ background: `linear-gradient(90deg, ${club.primaryColor}, #10b981, #38bdf8)` }}
                />

                <div className="space-y-3.5">
                  {/* Club Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <ClubBadge
                        name={club.clubName}
                        logoUrl={club.logoUrl}
                        primaryColor={club.primaryColor}
                        size="md"
                      />
                      <div className="min-w-0">
                        <h3 className="flex flex-wrap items-center gap-1.5 font-display italic font-extrabold text-xl sm:text-2xl text-white leading-tight">
                          <Link
                            href={`/clubs/${club.clubSlug}`}
                            className="hover:text-emerald-300 transition"
                          >
                            {club.clubName}
                          </Link>
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                            {club.city ? `${club.city} · ${club.region}` : club.region}
                          </span>
                          {dist && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 font-semibold text-[11px]">
                              <Navigation className="w-2.5 h-2.5" />~{Math.round(dist.miles)} mi to {dist.venueName}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={compareFull}
                      onClick={() => toggleCompare(club.clubSlug)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isCompared
                          ? "bg-emerald-500 text-slate-950 border-emerald-400"
                          : "bg-slate-900/90 text-slate-200 border-slate-700 hover:border-emerald-400/60 hover:text-emerald-300"
                      }`}
                      title={compareFull ? "Compare up to 4 clubs at once" : "Add to side-by-side comparison"}
                    >
                      {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
                      {isCompared ? "Comparing" : "Compare"}
                    </button>
                  </div>

                  {/* Leagues & Platforms Strip */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {club.liveLeagueSlugs.map((ls) => (
                      <LeaguePill key={ls} slug={ls} compact />
                    ))}
                    {p.additionalPlatforms
                      .filter(
                        (ap) =>
                          !club.liveLeagues.some((ll) => ll.toLowerCase() === ap.toLowerCase())
                      )
                      .map((ap) => (
                        <span
                          key={ap}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-800/90 text-slate-300 border border-slate-700"
                        >
                          {ap}
                        </span>
                      ))}
                    <span className="text-[11px] text-slate-400 ml-auto tabular-nums">
                      <strong className="text-white">{club.liveTeamCount}</strong> tracked teams
                    </span>
                  </div>

                  {/* Live Bracket Depth Highlight when Age/Gender is filtered */}
                  {showingBracket && (
                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center justify-between">
                        <span>
                          2026–27 Tracked Ladder ({ageFilter === "all" ? "All Ages" : ageFilter}{" "}
                          {genderFilter === "all" ? "Boys & Girls" : genderFilter})
                        </span>
                        <span className="tabular-nums">{bracketTeams.length} teams</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {bracketTeams.slice(0, 6).map((t) => (
                          <Link
                            key={t.id}
                            href={`/teams/${t.slug}`}
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-950/75 border border-slate-800 hover:border-emerald-400/50 text-[11px] text-slate-200 transition"
                          >
                            <span className="font-bold text-emerald-300">{t.league_short_name}</span>
                            <span className="truncate max-w-[180px]">{t.division_name}</span>
                            {t.gp > 0 && (
                              <span className="text-slate-400 tabular-nums">
                                ({t.wins}-{t.draws}-{t.losses})
                              </span>
                            )}
                          </Link>
                        ))}
                        {bracketTeams.length > 6 && (
                          <Link
                            href={`/clubs/${club.clubSlug}`}
                            className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-semibold text-emerald-300 hover:underline"
                          >
                            +{bracketTeams.length - 6} more →
                          </Link>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tryout Logistics Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-cyan-400" /> Tryout Window
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            p.dateConfidence === "confirmed"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {p.dateConfidence === "confirmed" ? "Confirmed" : "Typical Window"}
                        </span>
                      </div>
                      <div className="text-slate-100 font-semibold">{p.tryoutWindowLabel}</div>
                      <div className="text-[11px] text-slate-400">
                        Tryout fee: <span className="text-slate-200">{p.tryoutFee}</span> · {p.registrationPlatform}
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                          <DollarSign className="w-3 h-3 text-emerald-400" /> Fee Structure
                        </span>
                        {p.financialAidAvailable && (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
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
                      <div className="text-[11px] text-slate-200 font-medium">
                        {p.publishedFeeRange ? p.publishedFeeRange : "Published annually on club portal"}
                      </div>
                    </div>
                  </div>

                  {/* Primary Training & Tryout Venues */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Primary Training / Tryout Complexes
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {p.primaryVenues.map((v) => {
                        const mapHref = googleMapsUrl(v.name, null, v.city);
                        return mapHref ? (
                          <a
                            key={v.name}
                            href={mapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/75 border border-slate-800 hover:border-cyan-400/45 text-xs text-slate-200 hover:text-cyan-200 transition"
                          >
                            <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                            <span>{v.name}</span>
                            <span className="text-slate-500">({v.city.replace(/, WA$/, "")})</span>
                          </a>
                        ) : null;
                      })}
                    </div>
                  </div>

                  {/* Neutral Factual Fee & Overview Notes */}
                  <p className="text-xs text-slate-300 leading-relaxed">{p.feeNotes}</p>
                </div>

                {/* Official Direct Links Footer (Zero Editorializing) */}
                <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={p.officialTryoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/25 transition"
                    >
                      Official Tryouts
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={p.officialCoachesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/90 text-slate-200 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200 transition"
                      title="View coaching staff bios directly on the club's official website"
                    >
                      <Users className="w-3.5 h-3.5 text-cyan-400" />
                      Coach Bios (Club Site)
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                    </a>
                    <Link
                      href={`/clubs/${club.clubSlug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition"
                    >
                      Live Teams →
                    </Link>
                    <a
                      href={`/api/calendar/tryout/${club.clubSlug}`}
                      download={`${club.clubSlug}-tryouts.ics`}
                      rel="nofollow"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-400/25 hover:bg-cyan-500/20 transition ml-auto"
                      title="Download .ics tryout window reminder"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      .ics
                    </a>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>Verified {p.lastVerifiedAt} · Verify exact schedules on club site</span>
                    <button
                      type="button"
                      onClick={() => openUpdateModalForClub(club)}
                      className="text-slate-400 hover:text-cyan-300 underline cursor-pointer"
                    >
                      Suggest update
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Parent Guide Callout Banner */}
      <section className="glass-panel rounded-2xl p-5 border-violet-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
            <Sparkles className="w-3.5 h-3.5" /> Not sure how to weigh two club offers?
          </div>
          <h3 className="font-display italic font-extrabold text-2xl text-white">
            USE THE PREFERENCE-BASED PARENT DECISION GUIDE
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Pick your family&rsquo;s top priorities (playing time, college recruiting, commute, budget clarity, or high
            school soccer) to build a custom, printable checklist of what to look for and what to ask at tryouts.
          </p>
        </div>
        <Link
          href="/tryouts/guide"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-violet-500/20 text-violet-200 border border-violet-400/45 hover:bg-violet-500/30 transition"
        >
          <ClipboardCheck className="w-4 h-4" />
          Open Parent Guide →
        </Link>
      </section>

      {/* Sticky Bottom Compare Tray */}
      {compareSlugs.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl">
          <div className="rounded-2xl bg-[#071120]/95 backdrop-blur-xl border border-emerald-400/45 shadow-2xl shadow-emerald-950/60 p-3 sm:px-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Scale className="w-4 h-4" />
                Compare ({compareSlugs.length}/4):
              </span>
              {compareSlugs.map((slug) => {
                const c = clubs.find((x) => x.clubSlug === slug);
                if (!c) return null;
                return (
                  <span
                    key={slug}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-xs text-white font-semibold"
                  >
                    {c.shortName}
                    <button
                      type="button"
                      onClick={() => toggleCompare(slug)}
                      className="text-slate-400 hover:text-rose-300 cursor-pointer"
                      aria-label={`Remove ${c.clubName}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setCompareSlugs([])}
                className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Clear
              </button>
              <Link
                href={compareHref}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
              >
                Compare Side-by-Side
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Submit / Update Club Tryout Info Modal */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Submit or update club tryout details"
        >
          <div className="glass-panel rounded-2xl max-w-lg w-full p-5 sm:p-6 border-cyan-500/35 space-y-4 my-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <ShieldCheck className="w-3.5 h-3.5" /> Club Directors · Managers · Parents
                </div>
                <h3 className="font-display italic font-extrabold text-2xl text-white mt-0.5">
                  SUBMIT OR UPDATE TRYOUT INFO
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Share confirmed tryout dates, field locations, fee sheet URLs, or official coaching bio links. We
                  verify official club sources before publishing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitDone ? (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-4 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <div className="font-bold text-white text-sm">Thank you! Update received.</div>
                <p className="text-xs text-slate-300">
                  We&rsquo;ll verify the official club link and update the Tryout Hub listing shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitOpen(false)}
                  className="mt-2 px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitUpdate} className="space-y-3 text-xs">
                {/* Honeypot */}
                <input
                  type="text"
                  value={companyHp}
                  onChange={(e) => setCompanyHp(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Club Name *</label>
                  <input
                    type="text"
                    required
                    value={subClubName}
                    onChange={(e) => setSubClubName(e.target.value)}
                    placeholder="e.g. Eastside FC"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Confirmed Tryout Dates</label>
                    <input
                      type="text"
                      value={subDates}
                      onChange={(e) => setSubDates(e.target.value)}
                      placeholder="e.g. Apr 27–May 6, 2027"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Field / Complex Location(s)</label>
                    <input
                      type="text"
                      value={subLocation}
                      onChange={(e) => setSubLocation(e.target.value)}
                      placeholder="e.g. Preston Athletic Fields"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Published Fee / Tryout Cost Summary</label>
                  <input
                    type="text"
                    value={subFee}
                    onChange={(e) => setSubFee(e.target.value)}
                    placeholder="e.g. $25 tryout fee; $2,950 all-inclusive RCL tuition"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Official Tryouts Page URL</label>
                    <input
                      type="url"
                      value={subTryoutUrl}
                      onChange={(e) => setSubTryoutUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Official Coaching Staff URL</label>
                    <input
                      type="url"
                      value={subCoachesUrl}
                      onChange={(e) => setSubCoachesUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Contact Email (optional)</label>
                  <input
                    type="email"
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="director@club.org"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Additional Notes</label>
                  <textarea
                    rows={3}
                    value={subNotes}
                    onChange={(e) => setSubNotes(e.target.value)}
                    placeholder="Financial aid links, uniform cycle, HS winter tryout dates, etc."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {submitError && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3 py-2 text-rose-200">
                    {submitError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmitOpen(false)}
                    className="px-3.5 py-2 rounded-xl text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Submitting..." : "Submit Update"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
