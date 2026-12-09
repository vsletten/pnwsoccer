import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";

export const metadata: Metadata = {
  title: "PNW Soccer — Pacific Northwest Youth Soccer Hub",
  description:
    "Unified Pacific Northwest youth soccer schedules, PPM standings, club hubs, match previews, field maps, weather forecasts, and live .ics calendar feeds across MLS NEXT, ECNL, RCL, and WPL.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,600;1,700;1,800&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-100">
        <AnalyticsBeacon />
        <Navbar />
        <main className="min-h-[calc(100vh-140px)]">{children}</main>
        <footer className="border-t border-slate-800/80 bg-[#050a13]/90 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              <p className="text-slate-300 font-semibold">PNW SOCCER · pnwsoccer.ai</p>
              <p className="mt-1">
                Independent, unofficial fan-built project. Not affiliated with MLS NEXT, ECNL, Washington Youth Soccer (RCL), or WPL.
                Displays club, team, match, and venue data only — no player rosters or personal data.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link href="/tournaments" className="text-slate-300 hover:text-emerald-300 font-semibold transition">
                Tournaments
              </Link>
              <span>·</span>
              <Link href="/venues/starfire" className="text-amber-300/90 hover:text-amber-200 font-semibold transition">
                Starfire Hub
              </Link>
              <span>·</span>
              <Link href="/programs" className="text-violet-300/90 hover:text-violet-200 font-semibold transition">
                Elite Pathways
              </Link>
              <span>·</span>
              <Link href="/sponsors" className="text-emerald-400/90 hover:text-emerald-300 font-semibold transition">
                Local Sponsors
              </Link>
              <span>·</span>
              <span>Weather via Open-Meteo</span>
              <span>·</span>
              <span>2026–27 Season</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
