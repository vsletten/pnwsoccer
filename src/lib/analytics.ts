import crypto from "node:crypto";
import { getDb } from "./db";

export interface SponsorRow {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  cta_label: string;
  logo_url: string | null;
  target_url: string;
  regions: string; // '*' or comma-separated regions e.g. 'Eastside,Greater Seattle'
  slot: string; // 'club_banner' | 'match_strip' | 'global_footer'
  accent_color: string;
  active: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface AudienceSummary {
  views7d: number;
  uniques7d: number;
  views30d: number;
  uniques30d: number;
  topRegions: Array<{ region: string; views: number }>;
  topClubs: Array<{ club_slug: string; views: number }>;
}

const DAILY_SALT = process.env.ANALYTICS_SALT || "pnwsoccer-daily-privacy-salt-v1";

function plain<T>(row: unknown): T {
  if (!row || typeof row !== "object") return row as T;
  return { ...(row as Record<string, unknown>) } as T;
}

export function pacificToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value || "2026";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${d}`;
}

function daysAgoStr(days: number): string {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function classifyPath(pathname: string): { pathGroup: string; clubSlug: string } {
  const clean = pathname.split("?")[0].replace(/\/+$/, "") || "/";
  if (clean === "/") return { pathGroup: "home", clubSlug: "" };
  if (clean.startsWith("/clubs/")) {
    return { pathGroup: "club", clubSlug: clean.slice("/clubs/".length).split("/")[0] || "" };
  }
  if (clean.startsWith("/teams/")) return { pathGroup: "team", clubSlug: "" };
  if (clean.startsWith("/leagues")) return { pathGroup: "leagues", clubSlug: "" };
  if (clean.startsWith("/matchday")) return { pathGroup: "matchday", clubSlug: "" };
  if (clean.startsWith("/tryouts/compare")) return { pathGroup: "tryouts-compare", clubSlug: "" };
  if (clean.startsWith("/tryouts/guide")) return { pathGroup: "tryouts-guide", clubSlug: "" };
  if (clean.startsWith("/tryouts")) return { pathGroup: "tryouts", clubSlug: "" };
  if (clean.startsWith("/tournaments")) return { pathGroup: "tournaments", clubSlug: "" };
  if (clean.startsWith("/venues")) return { pathGroup: "venues", clubSlug: "" };
  if (clean.startsWith("/programs")) return { pathGroup: "programs", clubSlug: "" };
  if (clean.startsWith("/my-teams")) return { pathGroup: "my-teams", clubSlug: "" };
  if (clean.startsWith("/sponsors")) return { pathGroup: "sponsors", clubSlug: "" };
  if (clean.startsWith("/status")) return { pathGroup: "status", clubSlug: "" };
  return { pathGroup: "other", clubSlug: "" };
}

export function recordPageView(opts: {
  pathname: string;
  ip: string;
  userAgent: string;
}) {
  const db = getDb();
  const day = pacificToday();
  const { pathGroup, clubSlug } = classifyPath(opts.pathname);

  let region = "";
  let resolvedClubSlug = clubSlug;
  if (pathGroup === "club" && clubSlug) {
    const row = db.prepare("SELECT region FROM clubs WHERE slug = ?").get(clubSlug) as { region?: string } | undefined;
    if (row?.region) region = row.region;
  } else if (pathGroup === "team") {
    const teamSlug = opts.pathname.split("?")[0].slice("/teams/".length).split("/")[0] || "";
    if (teamSlug) {
      const row = db
        .prepare("SELECT c.region, c.slug AS club_slug FROM teams t JOIN clubs c ON c.id = t.club_id WHERE t.slug = ?")
        .get(teamSlug) as { region?: string; club_slug?: string } | undefined;
      if (row?.region) region = row.region;
      if (row?.club_slug) resolvedClubSlug = row.club_slug;
    }
  }

  db.prepare(
    `INSERT INTO page_views_daily (day, path_group, region, club_slug, views)
     VALUES (?, ?, ?, ?, 1)
     ON CONFLICT(day, path_group, region, club_slug) DO UPDATE SET views = views + 1`
  ).run(day, pathGroup, region, resolvedClubSlug);

  // Daily-rotated anonymous hash (no cookies, no stored IP/UA, auto-pruned after 35 days)
  const visitorHash = crypto
    .createHash("sha256")
    .update(`${day}|${DAILY_SALT}|${opts.ip}|${opts.userAgent.slice(0, 80)}`)
    .digest("hex")
    .slice(0, 24);

  db.prepare("INSERT OR IGNORE INTO daily_visitors (day, visitor_hash) VALUES (?, ?)").run(day, visitorHash);

  // Opportunistic lightweight cleanup of old visitor hashes (>35 days)
  if (Math.random() < 0.02) {
    db.prepare("DELETE FROM daily_visitors WHERE day < ?").run(daysAgoStr(35));
  }
}

export function getAudienceSummary(): AudienceSummary {
  const db = getDb();
  const since7 = daysAgoStr(6);
  const since30 = daysAgoStr(29);

  const v7 = db.prepare("SELECT COALESCE(SUM(views), 0) AS n FROM page_views_daily WHERE day >= ?").get(since7) as { n: number };
  const u7 = db.prepare("SELECT COUNT(*) AS n FROM daily_visitors WHERE day >= ?").get(since7) as { n: number };
  const v30 = db.prepare("SELECT COALESCE(SUM(views), 0) AS n FROM page_views_daily WHERE day >= ?").get(since30) as { n: number };
  const u30 = db.prepare("SELECT COUNT(*) AS n FROM daily_visitors WHERE day >= ?").get(since30) as { n: number };

  const topRegions = db
    .prepare(
      `SELECT region, SUM(views) AS views
       FROM page_views_daily
       WHERE day >= ? AND region != ''
       GROUP BY region
       ORDER BY views DESC
       LIMIT 6`
    )
    .all(since30)
    .map((r) => plain<{ region: string; views: number }>(r));

  const topClubs = db
    .prepare(
      `SELECT club_slug, SUM(views) AS views
       FROM page_views_daily
       WHERE day >= ? AND club_slug != ''
       GROUP BY club_slug
       ORDER BY views DESC
       LIMIT 6`
    )
    .all(since30)
    .map((r) => plain<{ club_slug: string; views: number }>(r));

  return {
    views7d: Number(v7?.n || 0),
    uniques7d: Number(u7?.n || 0),
    views30d: Number(v30?.n || 0),
    uniques30d: Number(u30?.n || 0),
    topRegions,
    topClubs,
  };
}

export function getActiveSponsorForSlot(slot: string, region?: string | null): SponsorRow | null {
  const db = getDb();
  const today = pacificToday();
  const rows = db
    .prepare(
      `SELECT * FROM sponsors
       WHERE active = 1 AND slot = ?
         AND (starts_at IS NULL OR starts_at <= ?)
         AND (ends_at IS NULL OR ends_at >= ?)
       ORDER BY id ASC`
    )
    .all(slot, today, today)
    .map((r) => plain<SponsorRow>(r));

  if (rows.length === 0) return null;

  const targetRegion = (region || "").trim().toLowerCase();
  // Prefer an exact regional sponsor first, then fall back to '*' statewide sponsor
  const regionalMatches = targetRegion
    ? rows.filter((s) =>
        s.regions
          .split(",")
          .map((x) => x.trim().toLowerCase())
          .includes(targetRegion)
      )
    : [];

  const pool =
    regionalMatches.length > 0
      ? regionalMatches
      : rows.filter((s) => s.regions.trim() === "*" || s.regions.toLowerCase().includes("all"));

  if (pool.length === 0) return null;
  // Deterministic fair rotation across multiple sponsors in the same slot/region
  const pick = pool[Math.floor(Date.now() / (1000 * 60 * 5)) % pool.length];
  return pick;
}

export function recordSponsorImpression(sponsorId: number) {
  const db = getDb();
  const day = pacificToday();
  db.prepare(
    `INSERT INTO sponsor_events_daily (day, sponsor_id, impressions, clicks)
     VALUES (?, ?, 1, 0)
     ON CONFLICT(day, sponsor_id) DO UPDATE SET impressions = impressions + 1`
  ).run(day, sponsorId);
}

export function recordSponsorClickBySlug(slug: string): string | null {
  const db = getDb();
  const row = db.prepare("SELECT id, target_url FROM sponsors WHERE slug = ? AND active = 1").get(slug) as
    | { id: number; target_url: string }
    | undefined;
  if (!row) return null;

  const day = pacificToday();
  db.prepare(
    `INSERT INTO sponsor_events_daily (day, sponsor_id, impressions, clicks)
     VALUES (?, ?, 0, 1)
     ON CONFLICT(day, sponsor_id) DO UPDATE SET clicks = clicks + 1`
  ).run(day, row.id);

  return row.target_url;
}
