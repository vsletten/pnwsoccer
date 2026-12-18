import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, EyeOff, Trash2, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy policy for PNW Soccer (pnwsoccer.ai) — covering optional Google and Microsoft sign-in, youth privacy commitments, cookie-free analytics, and data deletion.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link href="/" className="text-xs font-semibold text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to PNW Soccer
      </Link>

      <section className="glass-panel pitch-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          Effective December 2026 · pnwsoccer.ai
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          PRIVACY <span className="text-emerald-400">POLICY</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
          PNW Soccer (<strong className="text-white">https://pnwsoccer.ai</strong>) is an independent, fan-built youth
          soccer hub for Washington &amp; the Pacific Northwest. We designed the site to collect as little personal
          data as possible.
        </p>
      </section>

      <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            1. ZERO YOUTH PLAYER PERSONAL DATA
          </h2>
          <p>
            PNW Soccer never collects, stores, or publishes individual youth player names, rosters, photos, or
            individual statistics. We display public club, team, match schedule, standings, and field venue data only.
          </p>
        </section>

        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-cyan-400" />
            2. OPTIONAL GOOGLE &amp; MICROSOFT SIGN-IN (MY FAMILY CLOUD SYNC)
          </h2>
          <p>
            You can browse schedules, standings, weather, and export <code>.ics</code> feeds completely anonymously
            without creating an account.
          </p>
          <p>
            If you optionally choose to sign in with <strong className="text-white">Google</strong> or{" "}
            <strong className="text-white">Microsoft</strong> on <code>/my-teams</code> to sync your followed teams
            across devices:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
            <li>
              We request only basic OpenID identity scopes (<code>openid</code>, <code>email</code>,{" "}
              <code>profile</code>) — never access to your Gmail, Drive, Calendar, or Contacts.
            </li>
            <li>
              We store only your provider user ID, display name, email address, an <code>HttpOnly</code> session cookie,
              and your followed team IDs in our self-hosted database.
            </li>
            <li>
              We <strong className="text-white">never sell, rent, or share</strong> your Google or Microsoft account
              information with advertisers, data brokers, or third parties.
            </li>
          </ul>
        </section>

        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <EyeOff className="w-5 h-5 text-amber-400" />
            3. COOKIE-FREE ANALYTICS &amp; FORMS
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
            <li>
              <strong className="text-white">Zero ad trackers or third-party analytics:</strong> We do not load Google
              Analytics, Meta Pixel, or ad-network scripts. Aggregate pageview totals use a daily-rotated anonymous hash
              and no tracking cookies.
            </li>
            <li>
              <strong className="text-white">Voluntary submissions:</strong> If you submit feedback, a tournament, or a
              local sponsorship inquiry, we store what you submit solely to review and reply.
            </li>
          </ul>
        </section>

        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-rose-400" />
            4. YOUR CHOICES &amp; DATA DELETION
          </h2>
          <p>
            You can sign out at any time from{" "}
            <Link href="/my-teams" className="text-emerald-400 hover:underline font-semibold">
              My Family
            </Link>{" "}
            or unpin teams directly. To request permanent deletion of your sign-in account and synced watchlist, use the{" "}
            <strong className="text-white">Feedback</strong> button in the top navigation bar (include the email address
            associated with your account) and we will delete it promptly.
          </p>
          <p className="text-xs text-slate-400 pt-1">
            Sister site:{" "}
            <a href="https://pnwhoops.ai/privacy" className="text-amber-300 hover:underline">
              PNW Hoops (pnwhoops.ai/privacy)
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
