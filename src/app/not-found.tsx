import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Flame, MapPin, Trophy } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The PNW Soccer page you requested could not be found.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20">
      <div className="glass-panel pitch-grid rounded-2xl p-7 sm:p-10 text-center space-y-5 border-emerald-500/25">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
          404 · Offside
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          PAGE NOT FOUND
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg mx-auto">
          That club, team, or schedule link may have moved between seasons. Jump straight into the live 2026–27
          Pacific Northwest youth soccer hubs below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 transition"
          >
            <Compass className="w-4 h-4" /> Clubs Home
          </Link>
          <Link
            href="/matchday"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 font-semibold text-sm transition"
          >
            <Flame className="w-4 h-4 text-emerald-400" /> Matchday Hub
          </Link>
          <Link
            href="/tournaments"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 font-semibold text-sm transition"
          >
            <Trophy className="w-4 h-4 text-cyan-400" /> Tournaments
          </Link>
          <Link
            href="/venues"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-300 font-semibold text-sm transition"
          >
            <MapPin className="w-4 h-4 text-amber-400" /> Venue Guides
          </Link>
        </div>
      </div>
    </div>
  );
}
