"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  Car,
  ExternalLink,
  Lightbulb,
  MapPin,
  Navigation,
  Search,
  Trophy,
} from "lucide-react";
import { haversineMiles, PNW_COMMUTE_AREAS } from "@/lib/tryouts-shared";
import { googleMapsUrl, type VenueSurface } from "@/lib/venues";
import type { VenueDirectoryItem } from "@/lib/venues-queries";

interface VenuesDirectoryClientProps {
  items: VenueDirectoryItem[];
}

const SURFACE_BADGE: Record<VenueSurface, string> = {
  "All-Weather Turf": "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  "Turf & Grass Mix": "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  "Natural Grass": "bg-amber-500/15 text-amber-200 border-amber-400/35",
};

export function VenuesDirectoryClient({ items }: VenuesDirectoryClientProps) {
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");
  const [surfaceFilter, setSurfaceFilter] = useState<"all" | VenueSurface>("all");
  const [areaId, setAreaId] = useState("none");

  const regions = useMemo(() => [...new Set(items.map((i) => i.venue.region))].sort(), [items]);
  const selectedArea = useMemo(
    () => PNW_COMMUTE_AREAS.find((a) => a.id === areaId) || null,
    [areaId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items
      .map((item) => ({
        item,
        miles: selectedArea
          ? haversineMiles(selectedArea.lat, selectedArea.lng, item.venue.lat, item.venue.lng)
          : null,
      }))
      .filter(({ item }) => {
        if (regionFilter !== "all" && item.venue.region !== regionFilter) return false;
        if (surfaceFilter !== "all" && item.venue.surface !== surfaceFilter) return false;
        if (q) {
          const hay = [
            item.venue.name,
            item.venue.shortName,
            item.venue.city,
            item.venue.region,
            item.venue.address,
            item.venue.homeClubs.map((c) => c.name).join(" "),
            item.venue.parkingTip,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    if (selectedArea) {
      list.sort((a, b) => (a.miles ?? 9999) - (b.miles ?? 9999));
    }
    return list;
  }, [items, query, regionFilter, surfaceFilter, selectedArea]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <section className="glass-panel rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 items-center">
        <div className="relative h-10">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search complex, city, or club..."
            className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="relative h-10">
          <Navigation className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            aria-label="Sort complexes by distance from your area"
            className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400 truncate"
          >
            <option value="none">Sort: Match Volume (or Pick Area)</option>
            {PNW_COMMUTE_AREAS.map((area) => (
              <option key={area.id} value={area.id}>
                Near {area.label}
              </option>
            ))}
          </select>
        </div>

        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          aria-label="Filter by region"
          className="w-full h-10 px-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
        >
          <option value="all">All PNW Regions ({items.length} venues)</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={surfaceFilter}
          onChange={(e) => setSurfaceFilter(e.target.value as "all" | VenueSurface)}
          aria-label="Filter by field surface"
          className="w-full h-10 px-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
        >
          <option value="all">All Field Surfaces</option>
          <option value="All-Weather Turf">All-Weather Turf</option>
          <option value="Turf & Grass Mix">Turf &amp; Grass Mix</option>
          <option value="Natural Grass">Natural Grass</option>
        </select>
      </section>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <div>
          Showing <strong className="text-white">{filtered.length}</strong> of {items.length} PNW soccer complexes
          {selectedArea && (
            <span>
              {" "}
              · sorted by proximity to <strong className="text-cyan-300">{selectedArea.label}</strong>
            </span>
          )}
        </div>
        {(query || regionFilter !== "all" || surfaceFilter !== "all" || areaId !== "none") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRegionFilter("all");
              setSurfaceFilter("all");
              setAreaId("none");
            }}
            className="text-emerald-400 hover:underline font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Venue Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(({ item, miles }) => {
          const v = item.venue;
          const mapHref = googleMapsUrl(v.name, null, v.address);
          return (
            <article
              key={v.slug}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/40 transition relative overflow-hidden"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${SURFACE_BADGE[v.surface]}`}>
                        {v.surface}
                      </span>
                      {v.litFields && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-amber-200 border border-slate-700">
                          <Lightbulb className="w-2.5 h-2.5 text-amber-300" /> Lit
                        </span>
                      )}
                      {miles !== null && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                          ~{Math.round(miles)} mi
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/venues/${v.slug}`}
                      className="font-display italic font-extrabold text-2xl text-white hover:text-emerald-300 transition leading-tight block"
                    >
                      {v.name}
                    </Link>
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {v.city} · {v.region}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right tabular-nums">
                    <div className="font-display italic font-extrabold text-2xl text-emerald-400 leading-none">
                      {item.upcomingMatches}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
                      Upcoming
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{item.totalMatches} season</div>
                  </div>
                </div>

                {/* Parking Preview */}
                <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 text-xs text-slate-300 leading-relaxed flex items-start gap-2">
                  <Car className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <p className="line-clamp-2">{v.parkingTip}</p>
                </div>

                {/* Home Clubs & Tournaments */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  {v.homeClubs.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/clubs/${c.slug}`}
                      className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-400/45 text-slate-200 font-semibold transition"
                    >
                      {c.name}
                    </Link>
                  ))}
                  {item.upcomingTournaments > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-200 border border-amber-400/30 font-semibold">
                      <Trophy className="w-3 h-3" /> {item.upcomingTournaments} tournament
                      {item.upcomingTournaments === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                <Link
                  href={`/venues/${v.slug}`}
                  className="inline-flex items-center gap-1.5 font-bold text-emerald-300 hover:text-emerald-200 transition"
                >
                  Open Full Field Guide &amp; Matches
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <div className="flex items-center gap-3">
                  {mapHref && (
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-400 hover:underline font-semibold"
                    >
                      Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <Link
                    href="/matchday"
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition"
                  >
                    <Calendar className="w-3 h-3" /> Weekend
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
