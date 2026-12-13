import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Compass,
  ExternalLink,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { RolePlaybook } from "@/components/RolePlaybook";

export const metadata: Metadata = {
  title: "About PNW Soccer",
  description:
    "Built by Victor, a local Eastside soccer & basketball parent, for Washington and Pacific Northwest youth soccer families, players, coaches, and clubs.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        href="/"
        className="text-xs font-semibold text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to PNW Soccer
      </Link>

      {/* Hero */}
      <section className="glass-panel pitch-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
          <Heart className="w-3.5 h-3.5" />
          Built by a Local Parent · For the PNW Soccer Community
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          ABOUT <span className="text-emerald-400">PNW SOCCER</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed max-w-2xl">
          Hi, I&rsquo;m <strong className="text-white">Victor</strong> — a local Eastside youth soccer and basketball
          parent. I built <strong className="text-white">pnwsoccer.ai</strong> to give Washington and Pacific Northwest
          families one fast, clean home for competitive youth soccer schedules, standings, venues, tryouts, and
          tournaments.
        </p>
      </section>

      {/* Why I Built It */}
      <section className="glass-panel rounded-2xl p-6 sm:p-7 space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-emerald-400 shrink-0" />
          WHY I BUILT THIS
        </h2>
        <p>
          If you have a kid playing competitive soccer in Washington, you know the weekend routine: digging through
          different league portals for MLS NEXT, ECNL, RCL, and WPL; trying to figure out which field at Starfire or
          Marymoor your 8:00 AM kickoff is on; checking whether you need rain gear; and hunting across dozens of club
          websites every spring just to keep tryout dates straight.
        </p>
        <p>
          I wanted a single place built from a soccer parent&rsquo;s point of view — where you can follow your family&rsquo;s
          teams, export a live <code>.ics</code> calendar feed straight to Apple or Google Calendar, check matchday
          weather and directions, and compare local club pathways without fighting clunky portals or pop-up ads.
        </p>
        <p>
          What started as a weekend tool for our own family quickly grew into something I wanted to share with the whole
          Pacific Northwest soccer community — parents, players, coaches, team managers, and club volunteers alike.
        </p>
      </section>

      {/* How to Use PNW Soccer by Role */}
      <RolePlaybook variant="full" />

      {/* Community Commitments */}
      <section className="space-y-3">
        <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
          OUR COMMUNITY COMMITMENTS
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[
            {
              icon: Users,
              tone: "text-emerald-400",
              bg: "bg-emerald-500/15 border-emerald-500/30",
              title: "Free for Families & Coaches",
              body: "Browse schedules, standings, venues, tryouts, and export .ics calendars completely free — no paywalls and no account required.",
            },
            {
              icon: ShieldCheck,
              tone: "text-cyan-400",
              bg: "bg-cyan-500/15 border-cyan-500/30",
              title: "Zero Youth Player Personal Data",
              body: "We never collect or publish individual youth player names, photos, rosters, or stats. Public club, team, match, and field info only.",
            },
            {
              icon: Sparkles,
              tone: "text-amber-300",
              bg: "bg-amber-500/15 border-amber-500/30",
              title: "Zero Ad-Network Clutter",
              body: "No popups, no programmatic ad trackers, and no cookies following your family around the web. Supported only by clean, local community sponsors.",
            },
            {
              icon: CalendarDays,
              tone: "text-violet-300",
              bg: "bg-violet-500/15 border-violet-500/30",
              title: "Improved by Local Parents & Clubs",
              body: "Spotted a moved kickoff, missing tournament, or updated tryout date? Use the Feedback button anytime — every note gets reviewed.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-panel rounded-2xl p-5 flex items-start gap-3.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.bg}`}>
                  <Icon className={`w-4 h-4 ${item.tone}`} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">{item.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sister Site + Community Support */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5 border-amber-500/25">
          <div className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
            Also Play Youth Basketball?
          </div>
          <h3 className="font-display italic font-extrabold text-2xl text-white">
            VISIT PNW HOOPS
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Like a lot of Puget Sound families, our household splits the year between soccer fields and basketball gyms.
            I built our sister site for Washington &amp; Puget Sound youth basketball tournaments, gym guides, feeder
            leagues, and AAU clubs.
          </p>
          <div className="pt-1">
            <a
              href="https://pnwhoops.ai"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 transition"
            >
              Explore pnwhoops.ai <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5 border-emerald-500/25">
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
            Local Business or Club Partner?
          </div>
          <h3 className="font-display italic font-extrabold text-2xl text-white">
            KEEPING IT FREE &amp; LOCAL
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Hosting, automated syncs, and maintenance are funded by a small number of clean, geo-targeted community
            sponsorships from local businesses serving PNW families — never creepy ad networks.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/sponsors"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200 transition"
            >
              Local Sponsorships →
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </section>

      {/* Sign-off */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-slate-800">
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
          <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            <p className="text-white font-semibold">See you on the sidelines this weekend.</p>
            <p className="text-slate-400 mt-0.5">
              — Victor, local Eastside soccer &amp; basketball parent · Independent, unofficial community project (not
              affiliated with MLS NEXT, ECNL, WYS/RCL, or WPL).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
