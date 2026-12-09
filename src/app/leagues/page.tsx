import { getLeaguesExplorerData } from "@/lib/queries";
import { LeaguesExplorerClient } from "@/components/LeaguesExplorerClient";

export const dynamic = "force-dynamic";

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
      <div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white">
          PNW LEAGUES &amp; DIVISIONS
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-1">
          Explore PPM leaders across MLS NEXT, ECNL / ECNL RL Northwest, Regional Club League (RCL), and WPL.
        </p>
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
