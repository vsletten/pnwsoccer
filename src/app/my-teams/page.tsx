import type { Metadata } from "next";
import { WatchlistClient } from "@/components/WatchlistClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Teams Hub",
  description:
    "Pin your family's, coached, or managed Washington youth soccer teams into one combined schedule and live .ics feed.",
  robots: { index: false, follow: true },
};

export default function MyTeamsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white">
          MY TEAMS HUB
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-1">
          Pin every kid&rsquo;s team, your coaching roster, or squads you manage across MLS NEXT, ECNL, RCL, and WPL
          into one unified weekend schedule and live <code className="text-cyan-300">.ics</code> feed.
        </p>
      </div>

      <WatchlistClient />
    </div>
  );
}
