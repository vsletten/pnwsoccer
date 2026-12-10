import type { Metadata } from "next";
import Link from "next/link";
import { Layers, ArrowRight } from "lucide-react";
import { getLeaguesExplorerData } from "@/lib/queries";
import { LeaguesExplorerClient } from "@/components/LeaguesExplorerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "PNW Youth Soccer Leagues & Standings — MLS NEXT, ECNL, RCL, WPL",
  description:
    "Browse 2026–27 Pacific Northwest youth soccer divisions and live PPM standings across MLS NEXT, ECNL / ECNL RL Northwest, Washington Youth Soccer RCL, and WPL.",
  alternates: { canonical: "/leagues" },
};

export default async function LeaguesPage({
  searchParams,
}: {
  searchParams: Promise<{ league?: string; gender?: string; age?: string }>;
}) {
  const sp = await searchParams;
  const { leagues, divisions } = getLeaguesExplorerData();
  const initialLeague =
    sp.league && ["mls-next", "ecnl", "rcl", "wpl"].includes(sp.league) ? sp.league : "all";
  const initialGender = sp.gender && ["Boys", "Girls"].includes(sp.gender) ? sp.gender : "all";
  const initialAge = sp.age && /^U\d{2}(\/\d{2})?$/.test(sp.age) ? sp.age : "all";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white">
            PNW LEAGUES &amp; DIVISIONS
          </h1>
          <p className="text-slate-400 text-sm sm:text-base mt-1">
            Explore PPM leaders across MLS NEXT, ECNL / ECNL RL Northwest, Regional Club League (RCL), and WPL.
          </p>
        </div>
        <Link
          href="/programs"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/15 border border-violet-400/35 text-violet-200 hover:bg-violet-500/25 text-xs sm:text-sm font-bold transition shrink-0 self-start md:self-auto"
        >
          <Layers className="w-4 h-4 text-violet-300" />
          WYS EPD &amp; WPL Academy Pathways
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <LeaguesExplorerClient
        leagues={leagues}
        divisions={divisions}
        initialLeague={initialLeague}
        initialGender={initialGender}
        initialAge={initialAge}
      />
    </div>
  );
}
