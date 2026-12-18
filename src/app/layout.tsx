import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";
import { PwaInstallButton, PwaManager } from "@/components/PwaManager";

export const viewport: Viewport = {
  themeColor: "#060d18",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://pnwsoccer.ai"),
  title: {
    default: "PNW Soccer — Pacific NW Youth Soccer Hub (MLS NEXT, ECNL, RCL, WPL)",
    template: "%s | PNW Soccer",
  },
  description:
    "Unified Pacific Northwest & Washington youth soccer schedules, PPM standings, club hubs, Starfire Sports complex guide, PNW tournaments, WYS EPD & WPL Academy pathways, pitch weather, and live .ics calendar feeds.",
  keywords: [
    "Washington youth soccer",
    "Pacific Northwest youth soccer",
    "PNW soccer schedules",
    "MLS NEXT Washington",
    "ECNL Northwest standings",
    "RCL Washington Youth Soccer",
    "WPL Washington Premier League",
    "Starfire Sports tournaments",
    "PNW youth soccer tournaments",
    "WYS EPD",
    "WPL Academy",
    "Washington youth soccer tryouts",
    "Seattle youth soccer club comparison",
    "PNW soccer club guide",
  ],
  openGraph: {
    type: "website",
    siteName: "PNW Soccer",
    locale: "en_US",
    url: "https://pnwsoccer.ai",
    title: "PNW Soccer — Pacific NW Youth Soccer Hub",
    description:
      "Unified Washington & PNW youth soccer clubs, schedules, PPM standings, Starfire Sports hub, tournaments, EPD/WPL pathways, and auto-syncing .ics calendars.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PNW Soccer — Pacific NW Youth Soccer Hub",
    description:
      "Schedules, PPM standings, tournaments, Starfire Sports hub, and live .ics calendars across MLS NEXT, ECNL, RCL, and WPL.",
  },
  applicationName: "PNW Soccer",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PNW Soccer",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,600;1,700;1,800&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-100">
        <AnalyticsBeacon />
        <PwaManager />
        <Navbar />
        <main className="min-h-[calc(100vh-140px)]">{children}</main>
        <footer className="border-t border-slate-800/80 bg-[#050a13]/95 mt-16 print:hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-xs text-slate-400">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-5 space-y-2">
                <p className="text-slate-200 font-semibold tracking-wide">PNW SOCCER · pnwsoccer.ai</p>
                <p className="leading-relaxed text-slate-300">
                  Built by a local Eastside soccer &amp; basketball parent for Washington &amp; Pacific Northwest youth
                  soccer families.
                </p>
                <p className="leading-relaxed text-slate-500">
                  Independent, unofficial community project — not affiliated with MLS NEXT, ECNL, Washington Youth
                  Soccer (RCL), or WPL. Public club, team, match, and venue data only; zero player rosters or personal
                  data.
                </p>
              </div>

              <div className="md:col-span-3 space-y-2.5">
                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-300">Explore</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <Link href="/matchday" className="text-emerald-300 hover:text-emerald-200 font-medium transition">
                    Matchday Hub
                  </Link>
                  <Link href="/venues" className="text-amber-300/90 hover:text-amber-200 font-medium transition">
                    Venue Guides
                  </Link>
                  <Link href="/tryouts" className="text-emerald-300 hover:text-emerald-200 font-medium transition">
                    Tryout Hub
                  </Link>
                  <Link href="/tryouts/compare" className="text-cyan-300 hover:text-cyan-200 font-medium transition">
                    Compare Clubs
                  </Link>
                  <Link href="/guides" className="text-violet-300 hover:text-violet-200 font-medium transition">
                    Parent Guides
                  </Link>
                  <Link href="/regions" className="text-cyan-300 hover:text-cyan-200 font-medium transition">
                    City &amp; Regions
                  </Link>
                  <Link href="/tournaments" className="text-slate-300 hover:text-white font-medium transition">
                    Tournaments
                  </Link>
                  <Link href="/tryouts/guide" className="text-slate-300 hover:text-white font-medium transition">
                    Checklist Tool
                  </Link>
                </div>
              </div>

              <div className="md:col-span-2 space-y-2.5">
                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-300">Community</p>
                <div className="flex flex-col gap-2">
                  <Link href="/about" className="text-slate-200 hover:text-emerald-300 font-medium transition">
                    About
                  </Link>
                  <Link href="/sponsors" className="text-emerald-400/90 hover:text-emerald-300 font-medium transition">
                    Local Sponsors
                  </Link>
                  <Link href="/status" className="text-slate-300 hover:text-white transition">
                    Data &amp; Sync
                  </Link>
                  <Link href="/privacy" className="text-slate-300 hover:text-white transition">
                    Privacy
                  </Link>
                </div>
              </div>

              <div className="md:col-span-2 space-y-2.5">
                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-300">Sister Site</p>
                <div className="flex flex-col gap-2">
                  <a
                    href="https://pnwhoops.ai"
                    className="text-amber-300 hover:text-amber-200 font-semibold transition"
                  >
                    PNW Hoops ↗
                  </a>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Washington &amp; Puget Sound youth basketball tournaments, gyms &amp; clubs.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-800/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>2026–27 Season · Made in Washington for PNW soccer families</span>
              <div className="flex flex-wrap items-center gap-3">
                <PwaInstallButton compact />
                <span className="text-slate-700">·</span>
                <span>Weather &amp; AQI via Open-Meteo · Zero ad trackers</span>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
