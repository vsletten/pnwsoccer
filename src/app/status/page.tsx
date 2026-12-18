import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, AlertTriangle, Database, Server, ExternalLink, BarChart3 } from "lucide-react";
import { getSyncStatusData } from "@/lib/queries";
import { getAudienceSummary } from "@/lib/analytics";
import { LeaguePill } from "@/components/LeaguePill";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Data Sources & Sync Health",
  description:
    "Live upstream sync status across MLS NEXT, ECNL, RCL, and WPL on pnwsoccer.ai, including recent ingestion runs and cookie-free audience stats.",
  alternates: { canonical: "/status" },
};

function formatTs(iso?: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Los_Angeles",
  }).format(d) + " PT";
}

export default function StatusPage() {
  const { leagues, runs } = getSyncStatusData();
  const audience = getAudienceSummary();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white">
          DATA SOURCES &amp; SYNC HEALTH
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-1">
          Transparent upstream ingestion status across all 4 Washington priority leagues. Runs cleanly on a single $5/mo OVH VPS with SQLite WAL + cron sync.
        </p>
      </div>

      {/* League Connectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {leagues.map((l) => {
          const isOk = l.sync_status === "ok";
          const isGated = l.sync_status === "gated";
          return (
            <div key={l.slug} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <LeaguePill slug={l.slug} label={l.short_name} />
                    <span className="text-xs text-slate-400">{l.platform}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                      isOk
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35"
                        : isGated
                          ? "bg-violet-500/15 text-violet-300 border border-violet-500/35"
                          : "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                    }`}
                  >
                    {isOk ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : isGated ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {isOk ? "Live Synced" : isGated ? "Upstream Gated" : l.sync_status}
                  </span>
                </div>

                <h2 className="font-bold text-white text-lg">{l.name}</h2>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{l.sync_notes || "Ready to sync."}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
                <span>
                  <strong className="text-white">{l.division_count}</strong> divisions ·{" "}
                  <strong className="text-white">{l.team_count}</strong> teams ·{" "}
                  <strong className="text-white">{l.match_count.toLocaleString()}</strong> matches
                </span>
                <div className="flex items-center gap-3">
                  <span>Last sync: {formatTs(l.last_synced_at)}</span>
                  <a
                    href={l.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-400 hover:underline inline-flex items-center gap-1"
                  >
                    Source <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* OVH VPS Architecture Callout */}
      <section className="glass-panel rounded-2xl p-5 border-emerald-500/25 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-400" />
            OVH CLOUD VPS ARCHITECTURE
          </h3>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            Built to run on a single basic OVH VPS (~$5/month) with zero external database bills and zero serverless
            timeouts:
          </p>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-300 list-disc pl-5">
            <li>
              <strong>App + API:</strong> Next.js standalone Node 22 server behind <strong>Caddy</strong> (automatic Let&rsquo;s Encrypt HTTPS).
            </li>
            <li>
              <strong>Storage:</strong> Embedded <strong>SQLite (WAL mode)</strong> via Node 22&rsquo;s built-in{" "}
              <code className="text-emerald-300">node:sqlite</code> — sub-millisecond reads, zero external DB cost.
            </li>
            <li>
              <strong>Cron Sync:</strong> Run <code className="text-cyan-300">npm run sync</code> every 20 min on weekends
              and nightly midweek (full sync takes ~7 seconds!).
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            RECENT SYNC RUNS
          </h3>
          <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-1">
            {runs.map((r) => (
              <div
                key={r.id}
                className="rounded-xl bg-slate-900/75 border border-slate-800 px-3 py-2 flex items-center justify-between gap-2 text-xs tabular-nums"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <LeaguePill slug={r.league_slug} compact />
                  <span className="text-slate-300 truncate">
                    {r.teams_synced} teams · {r.matches_synced} matches
                  </span>
                </div>
                <span className="text-slate-400 shrink-0">{formatTs(r.finished_at || r.started_at)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy-First Traffic Snapshot */}
      <section className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <h3 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            PRIVACY-FIRST TRAFFIC SNAPSHOT
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Zero cookies, zero third-party scripts, daily-rotated anonymous counts only.{" "}
            <Link href="/sponsors" className="text-emerald-400 hover:text-emerald-300 font-semibold">
              View Local Sponsorship Kit →
            </Link>
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums shrink-0">
          {[
            { label: "7d Views", val: audience.views7d.toLocaleString(), accent: "text-white" },
            { label: "7d Visitors", val: audience.uniques7d.toLocaleString(), accent: "text-emerald-300" },
            { label: "30d Views", val: audience.views30d.toLocaleString(), accent: "text-white" },
            { label: "30d Visitors", val: audience.uniques30d.toLocaleString(), accent: "text-cyan-300" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-slate-950/75 border border-slate-800 px-3.5 py-2 text-center">
              <div className={`font-display italic font-extrabold text-xl ${stat.accent}`}>{stat.val}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
