"use client";

import Link from "next/link";
import { WifiOff, RefreshCw, Heart, Compass, MapPin } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
      <div className="glass-panel rounded-2xl p-6 sm:p-8 text-center space-y-5 border-amber-500/30">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center mx-auto">
          <WifiOff className="w-7 h-7 text-amber-300" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display italic font-extrabold text-3xl text-white">
            SPOTTY SIDELINE SIGNAL
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            You&rsquo;re offline right now and this page hasn&rsquo;t been cached on your device yet. Any team schedule,
            standings page, or venue guide you opened earlier is saved for offline viewing.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
          <Link
            href="/my-teams"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 font-semibold text-sm transition"
          >
            <Heart className="w-4 h-4 text-emerald-400" /> My Family
          </Link>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-emerald-300 transition">
            <Compass className="w-3.5 h-3.5" /> Clubs Home
          </Link>
          <Link href="/venues" className="inline-flex items-center gap-1 hover:text-amber-300 transition">
            <MapPin className="w-3.5 h-3.5" /> Venue Guides
          </Link>
        </div>
      </div>
    </div>
  );
}
