import { WatchlistClient } from "@/components/WatchlistClient";

export const dynamic = "force-dynamic";

export default function MyTeamsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white">
          MY FAMILY HUB
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-1">
          Pin every kid&rsquo;s team across MLS NEXT, ECNL, RCL, and WPL into one unified weekend schedule and live{" "}
          <code className="text-cyan-300">.ics</code> feed.
        </p>
      </div>

      <WatchlistClient />
    </div>
  );
}
