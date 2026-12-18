"use client";

import { useState } from "react";
import { Check, Copy, Download, Image as ImageIcon } from "lucide-react";
import {
  buildTeamManagerBlurb,
  type BlurbWeatherInput,
  type ShareableMatchInput,
} from "@/lib/match-share";
import { lookupVenueGuide } from "@/lib/venues";

interface MatchShareButtonsProps {
  match: ShareableMatchInput;
  focusTeamSlug?: string | null;
  weather?: BlurbWeatherInput | null;
  stakesSummary?: string | null;
  compact?: boolean;
}

export function MatchShareButtons({
  match,
  focusTeamSlug,
  weather,
  stakesSummary,
  compact = false,
}: MatchShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyBlurb(e: React.MouseEvent) {
    e.stopPropagation();
    const venueGuide = lookupVenueGuide(match.venue_name);
    const text = buildTeamManagerBlurb(match, {
      focusTeamSlug,
      weather,
      stakesSummary,
      venueGuideSlug: venueGuide?.slug ?? null,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  }

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={handleCopyBlurb}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-slate-800/90 text-slate-200 border border-slate-700 hover:border-emerald-400/50 hover:text-emerald-300 transition cursor-pointer"
          title="Copy formatted game-day blurb for TeamSnap, PlayMetrics, or WhatsApp"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied!" : "Blurb"}
        </button>
        <a
          href={`/api/match-card/${match.id}?download=1`}
          download={`pnwsoccer-match-${match.id}.png`}
          rel="nofollow"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 hover:bg-cyan-500/25 transition"
          title="Download shareable 1200x630 Matchday Card PNG"
        >
          <ImageIcon className="w-3 h-3" />
          Card
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={handleCopyBlurb}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/25 transition cursor-pointer"
        title="Copy ready-to-paste summary for TeamSnap, PlayMetrics, WhatsApp, or team email"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Blurb Copied!" : "Copy Team Blurb"}
      </button>
      <a
        href={`/api/match-card/${match.id}?download=1`}
        download={`pnwsoccer-match-${match.id}.png`}
        rel="nofollow"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/40 hover:bg-cyan-500/25 transition"
        title="Download shareable stadium matchday card PNG"
      >
        <Download className="w-3.5 h-3.5" />
        Match Card PNG
      </a>
      <a
        href={`/api/match-card/${match.id}`}
        target="_blank"
        rel="nofollow noopener noreferrer"
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/80 text-slate-300 border border-slate-700 hover:border-slate-500 hover:text-white transition"
        title="Preview Matchday Card in new tab"
      >
        <ImageIcon className="w-3.5 h-3.5" />
        Preview
      </a>
    </div>
  );
}
