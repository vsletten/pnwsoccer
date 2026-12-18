import { getDb } from "@/lib/db";
import { SOCCER_REGIONS } from "@/lib/regions";
import { getAllTournaments } from "@/lib/tournaments";
import { PNW_VENUES } from "@/lib/venues";

export const SITE_BASE = "https://pnwsoccer.ai";

export interface SitemapEntry {
  loc: string;
  lastmod?: string | null;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function normalizeLastMod(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function renderUrlSetXml(entries: SitemapEntry[]): string {
  const rows = entries.map((e) => {
    const parts = [`    <loc>${escapeXml(e.loc)}</loc>`];
    const lm = normalizeLastMod(e.lastmod);
    if (lm) parts.push(`    <lastmod>${escapeXml(lm)}</lastmod>`);
    if (e.changefreq) parts.push(`    <changefreq>${e.changefreq}</changefreq>`);
    if (typeof e.priority === "number") parts.push(`    <priority>${e.priority.toFixed(2)}</priority>`);
    return `  <url>\n${parts.join("\n")}\n  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

export function renderSitemapIndexXml(sitemaps: Array<{ loc: string; lastmod?: string | null }>): string {
  const rows = sitemaps.map((s) => {
    const parts = [`    <loc>${escapeXml(s.loc)}</loc>`];
    const lm = normalizeLastMod(s.lastmod);
    if (lm) parts.push(`    <lastmod>${escapeXml(lm)}</lastmod>`);
    return `  <sitemap>\n${parts.join("\n")}\n  </sitemap>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</sitemapindex>\n`;
}

export function getLatestSyncIso(): string | null {
  try {
    const db = getDb();
    const row = db
      .prepare(`SELECT MAX(last_synced_at) AS latest FROM leagues WHERE last_synced_at IS NOT NULL`)
      .get() as { latest?: string | null } | undefined;
    return normalizeLastMod(row?.latest);
  } catch {
    return null;
  }
}

export function getCoreSitemapEntries(): SitemapEntry[] {
  const latestSync = getLatestSyncIso();
  return [
    { loc: `${SITE_BASE}/`, lastmod: latestSync, changefreq: "daily", priority: 1.0 },
    { loc: `${SITE_BASE}/matchday`, lastmod: latestSync, changefreq: "daily", priority: 0.95 },
    { loc: `${SITE_BASE}/leagues`, lastmod: latestSync, changefreq: "daily", priority: 0.95 },
    { loc: `${SITE_BASE}/tryouts`, changefreq: "weekly", priority: 0.95 },
    { loc: `${SITE_BASE}/tryouts/compare`, changefreq: "weekly", priority: 0.9 },
    { loc: `${SITE_BASE}/tryouts/guide`, changefreq: "monthly", priority: 0.9 },
    { loc: `${SITE_BASE}/guides`, changefreq: "monthly", priority: 0.9 },
    { loc: `${SITE_BASE}/guides/ecnl-vs-mls-next-vs-rcl`, changefreq: "monthly", priority: 0.9 },
    { loc: `${SITE_BASE}/guides/cost-guide`, changefreq: "monthly", priority: 0.9 },
    { loc: `${SITE_BASE}/guides/wa-state-cup`, changefreq: "monthly", priority: 0.9 },
    { loc: `${SITE_BASE}/regions`, changefreq: "weekly", priority: 0.9 },
    ...SOCCER_REGIONS.map((r) => ({
      loc: `${SITE_BASE}/regions/${r.slug}`,
      changefreq: "weekly" as const,
      priority: 0.9,
    })),
    { loc: `${SITE_BASE}/venues`, changefreq: "weekly", priority: 0.9 },
    { loc: `${SITE_BASE}/tournaments`, changefreq: "weekly", priority: 0.9 },
    { loc: `${SITE_BASE}/programs`, changefreq: "monthly", priority: 0.85 },
    { loc: `${SITE_BASE}/about`, changefreq: "monthly", priority: 0.6 },
    { loc: `${SITE_BASE}/sponsors`, changefreq: "monthly", priority: 0.6 },
    { loc: `${SITE_BASE}/privacy`, changefreq: "yearly", priority: 0.3 },
    { loc: `${SITE_BASE}/status`, lastmod: latestSync, changefreq: "daily", priority: 0.5 },
  ];
}

export function getVenuesSitemapEntries(): SitemapEntry[] {
  const latestSync = getLatestSyncIso();
  return PNW_VENUES.map((v) => ({
    loc: `${SITE_BASE}/venues/${v.slug}`,
    lastmod: v.slug === "starfire" ? latestSync : null,
    changefreq: "weekly",
    priority: v.slug === "starfire" ? 0.9 : 0.85,
  }));
}

export function getTournamentsSitemapEntries(): SitemapEntry[] {
  try {
    return getAllTournaments().map((t) => ({
      loc: `${SITE_BASE}/tournaments/${t.slug}`,
      lastmod: t.last_verified_at,
      changefreq: "weekly",
      priority: t.is_starfire === 1 ? 0.9 : 0.85,
    }));
  } catch (err) {
    console.error("[sitemap/tournaments] Failed to query tournaments:", err);
    return [];
  }
}

export function getClubsSitemapEntries(): SitemapEntry[] {
  try {
    const db = getDb();
    const clubs = db
      .prepare(
        `SELECT c.slug, MAX(l.last_synced_at) AS last_synced_at
         FROM clubs c
         JOIN teams t ON t.club_id = c.id
         JOIN leagues l ON l.id = t.league_id
         WHERE c.slug != 'tbd' AND c.is_wa = 1
         GROUP BY c.id, c.slug
         ORDER BY c.slug ASC`
      )
      .all() as unknown as Array<{ slug: string; last_synced_at: string | null }>;

    return clubs.map((c) => ({
      loc: `${SITE_BASE}/clubs/${c.slug}`,
      lastmod: c.last_synced_at,
      changefreq: "daily",
      priority: 0.85,
    }));
  } catch (err) {
    console.error("[sitemap/clubs] Failed to query clubs:", err);
    return [];
  }
}

export function getTeamsSitemapEntries(): SitemapEntry[] {
  try {
    const db = getDb();
    const teams = db
      .prepare(
        `SELECT t.slug, l.last_synced_at
         FROM teams t
         JOIN clubs c ON c.id = t.club_id
         JOIN leagues l ON l.id = t.league_id
         WHERE c.slug != 'tbd'
           AND c.is_wa = 1
           AND (
             SELECT COUNT(*) FROM matches m
             WHERE m.home_team_id = t.id OR m.away_team_id = t.id
           ) >= 3
         ORDER BY t.slug ASC`
      )
      .all() as unknown as Array<{ slug: string; last_synced_at: string | null }>;

    return teams.map((t) => ({
      loc: `${SITE_BASE}/teams/${t.slug}`,
      lastmod: t.last_synced_at,
      changefreq: "daily",
      priority: 0.7,
    }));
  } catch (err) {
    console.error("[sitemap/teams] Failed to query teams:", err);
    return [];
  }
}
