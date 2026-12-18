"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Calendar,
  ExternalLink,
  MapPin,
  Search,
  Sparkles,
  Trophy,
  PlusCircle,
  X,
  CheckCircle2,
  Star,
  CalendarPlus,
} from "lucide-react";
import type { TournamentRow } from "@/lib/tournaments";
import { googleMapsUrl } from "@/lib/venues";

interface TournamentsClientProps {
  tournaments: TournamentRow[];
}

function formatDateRange(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00Z`);
  const e = new Date(`${endIso}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return startIso;

  const sameMonth = s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear();
  const sameDay = startIso === endIso;
  const monShort = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

  if (sameDay) {
    return `${monShort.format(s)} ${s.getUTCDate()}, ${s.getUTCFullYear()}`;
  }
  if (sameMonth) {
    return `${monShort.format(s)} ${s.getUTCDate()}–${e.getUTCDate()}, ${s.getUTCFullYear()}`;
  }
  return `${monShort.format(s)} ${s.getUTCDate()} – ${monShort.format(e)} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
}

function monthKey(iso: string): string {
  return iso.slice(0, 7); // YYYY-MM
}

function monthLabel(ym: string): string {
  const d = new Date(`${ym}-15T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return ym;
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(d);
}

export function TournamentsClient({ tournaments }: TournamentsClientProps) {
  const [quickFilter, setQuickFilter] = useState<"upcoming" | "starfire" | "state_cup" | "showcase" | "all">("upcoming");
  const [regionFilter, setRegionFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [submitOpen, setSubmitOpen] = useState(false);

  // Submission modal state
  const [tournamentName, setTournamentName] = useState("");
  const [hostOrg, setHostOrg] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [venueCity, setVenueCity] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [companyHp, setCompanyHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitDone, setSubmitDone] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const regions = useMemo(() => [...new Set(tournaments.map((t) => t.region))].sort(), [tournaments]);
  const months = useMemo(() => [...new Set(tournaments.map((t) => monthKey(t.start_date)))].sort(), [tournaments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tournaments.filter((t) => {
      const isUpcoming = t.end_date >= today;
      if (quickFilter === "upcoming" && !isUpcoming) return false;
      if (quickFilter === "starfire" && (!t.is_starfire || !isUpcoming)) return false;
      if (quickFilter === "state_cup" && !t.sanctioning.toLowerCase().includes("state cup")) return false;
      if (quickFilter === "showcase" && !t.level.toLowerCase().includes("showcase")) return false;
      if (regionFilter !== "all" && t.region !== regionFilter) return false;
      if (monthFilter !== "all" && monthKey(t.start_date) !== monthFilter) return false;
      if (q) {
        const hay = `${t.name} ${t.host_name} ${t.venue_name} ${t.city} ${t.region} ${t.age_groups} ${t.level}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tournaments, quickFilter, regionFilter, monthFilter, query, today]);

  async function handleSubmitTournament(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/tournaments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tournamentName,
          hostOrg,
          startDate,
          endDate,
          venueCity,
          websiteUrl,
          contactEmail,
          notes,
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
      setSubmitError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetModal() {
    setSubmitOpen(false);
    setSubmitDone(false);
    setSubmitError(null);
    setTournamentName("");
    setHostOrg("");
    setStartDate("");
    setEndDate("");
    setVenueCity("");
    setWebsiteUrl("");
    setContactEmail("");
    setNotes("");
  }

  return (
    <>
      <div className="space-y-6">
        {/* Filter & Search Bar */}
        <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "upcoming", label: "All Upcoming" },
                { id: "starfire", label: "Starfire Sports" },
                { id: "state_cup", label: "WYS State Cups" },
                { id: "showcase", label: "College Showcases" },
                { id: "all", label: "Full 2026–27 Season" },
              ].map((tab) => {
                const active = quickFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setQuickFilter(tab.id as typeof quickFilter)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                      active
                        ? tab.id === "starfire"
                          ? "bg-amber-500/20 text-amber-300 border-amber-400/50"
                          : "bg-emerald-500/20 text-emerald-300 border-emerald-400/50"
                        : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {tab.id === "starfire" && <Star className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-amber-300" />}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/25 text-xs sm:text-sm font-bold transition cursor-pointer shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              Submit a Tournament
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-6">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tournament, host club, city, or venue (e.g. PacNW, Starfire, Rainier, Spokane)..."
                className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-emerald-400/70"
            >
              <option value="all">All Months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>

            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-emerald-400/70"
            >
              <option value="all">All WA Regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
            <span>
              Showing <strong className="text-white tabular-nums">{filtered.length}</strong> PNW tournaments
            </span>
            <span className="text-[11px]">
              Green badge = confirmed 2026–27 dates · Amber badge = typical annual window (check club link for registration open)
            </span>
          </div>
        </section>

        {/* Tournament Cards */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
            No tournaments match those filters.{" "}
            <button
              type="button"
              onClick={() => {
                setQuickFilter("upcoming");
                setRegionFilter("all");
                setMonthFilter("all");
                setQuery("");
              }}
              className="text-emerald-400 underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((t) => {
              const mapHref = googleMapsUrl(t.venue_name, null, `${t.city}, ${t.state}`);
              const isConfirmed = t.date_confidence === "confirmed";
              return (
                <article
                  id={t.slug}
                  key={t.slug}
                  className={`scroll-mt-24 glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                    t.is_starfire ? "border-amber-500/25 hover:border-amber-400/50" : "hover:border-emerald-500/40"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top meta pills */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        {formatDateRange(t.start_date, t.end_date)}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {t.is_starfire === 1 && (
                          <Link
                            href="/venues/starfire"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-400/35 hover:bg-amber-500/25 transition"
                          >
                            <Star className="w-2.5 h-2.5" /> Starfire Sports
                          </Link>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                            isConfirmed
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                              : "bg-slate-800/90 text-amber-200/90 border-amber-500/25"
                          }`}
                        >
                          {isConfirmed ? "Confirmed Dates" : "Est. Annual Window"}
                        </span>
                      </div>
                    </div>

                    {/* Title & Host */}
                    <div>
                      <h3 className="font-display italic font-extrabold text-2xl text-white tracking-tight leading-tight">
                        <Link
                          href={`/tournaments/${t.slug}`}
                          className="hover:text-emerald-300 transition"
                        >
                          {t.name}
                        </Link>
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1.5">
                        <span>
                          Host:{" "}
                          {t.host_club_slug ? (
                            <Link
                              href={`/clubs/${t.host_club_slug}`}
                              className="text-emerald-400 hover:underline font-semibold"
                            >
                              {t.host_name}
                            </Link>
                          ) : (
                            <strong className="text-slate-200">{t.host_name}</strong>
                          )}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          {t.venue_name} ({t.city})
                        </span>
                      </div>
                    </div>

                    {/* Badges: Ages, Genders, Level, Sanctioning */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 font-semibold">
                        {t.age_groups}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300">
                        {t.genders}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-cyan-300 font-medium">
                        {t.level}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900/70 border border-slate-800 text-slate-400">
                        {t.sanctioning}
                      </span>
                    </div>

                    {t.summary && <p className="text-xs text-slate-300 leading-relaxed">{t.summary}</p>}
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {t.website_url && (
                        <a
                          href={t.website_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 text-xs font-bold transition"
                        >
                          Official Info <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <a
                        href={`/api/calendar/tournament/${t.slug}.ics`}
                        download={`${t.slug}.ics`}
                        rel="nofollow"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs font-semibold transition"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" /> .ics
                      </a>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <Link href={`/tournaments/${t.slug}`} className="text-emerald-400 hover:underline font-semibold">
                        Details →
                      </Link>
                      {t.is_starfire === 1 && (
                        <Link href="/venues/starfire" className="text-amber-300 hover:underline font-semibold">
                          Starfire Guide →
                        </Link>
                      )}
                      {mapHref && (
                        <a href={mapHref} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">
                          Map ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Submit a Tournament Modal (outside any backdrop-blur container) */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-tournament-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) resetModal();
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#0a1322] border border-slate-700/80 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="submit-tournament-title"
                className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2"
              >
                <Trophy className="w-5 h-5 text-emerald-400" />
                SUBMIT A PNW TOURNAMENT
              </h2>
              <button
                type="button"
                onClick={resetModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitDone ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <div className="font-bold text-lg text-white">Tournament Sent for Review!</div>
                <p className="text-sm text-slate-300">
                  Thanks for helping keep Washington&rsquo;s tournament calendar complete. We&rsquo;ll verify the dates and
                  add it to <span className="text-emerald-300">pnwsoccer.ai/tournaments</span>.
                </p>
                <button
                  type="button"
                  onClick={resetModal}
                  className="mt-2 px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitTournament} className="space-y-3.5">
                <p className="text-xs text-slate-400">
                  Club director, coach, or soccer parent? Share any WA, OR, ID, or BC youth tournament and we&rsquo;ll add
                  it to the directory for free.
                </p>

                {/* Honeypot */}
                <input
                  type="text"
                  name="company_hp"
                  value={companyHp}
                  onChange={(e) => setCompanyHp(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Tournament Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={tournamentName}
                    onChange={(e) => setTournamentName(e.target.value)}
                    placeholder="e.g. Bellingham Summer Classic"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Host Club / Organization *
                  </label>
                  <input
                    required
                    type="text"
                    value={hostOrg}
                    onChange={(e) => setHostOrg(e.target.value)}
                    placeholder="e.g. Whatcom FC Rangers"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Venue &amp; City
                  </label>
                  <input
                    type="text"
                    value={venueCity}
                    onChange={(e) => setVenueCity(e.target.value)}
                    placeholder="e.g. Starfire Sports, Tukwila WA"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Official Tournament URL
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Your Email (optional)
                    </label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@club.org"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Ages, Levels, or Notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. U9–U19 Boys & Girls, WYS sanctioned, GotSport schedule link..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {submitError && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3.5 py-2 text-xs text-rose-200">
                    {submitError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={resetModal}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 disabled:opacity-60 transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    {submitting ? "Sending..." : "Submit Tournament"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
