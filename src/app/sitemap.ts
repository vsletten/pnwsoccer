import type { MetadataRoute } from "next";
import { getDb } from "@/lib/db";
import { PNW_VENUES } from "@/lib/venues";

export const dynamic = "force-dynamic";

const BASE = "https://pnwsoccer.ai";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE}/matchday`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${BASE}/leagues`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${BASE}/tryouts`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${BASE}/tryouts/compare`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/tryouts/guide`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/venues`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...PNW_VENUES.map((v) => ({
      url: `${BASE}/venues/${v.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: v.slug === "starfire" ? 0.9 : 0.85,
    })),
    { url: `${BASE}/tournaments`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/programs`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/sponsors`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/status`, lastModified: now, changeFrequency: "daily", priority: 0.5 },
  ];

  try {
    const db = getDb();

    const clubs = db
      .prepare(
        `SELECT DISTINCT c.slug, c.is_wa
         FROM clubs c
         JOIN teams t ON t.club_id = c.id
         WHERE c.slug != 'tbd'
         ORDER BY c.is_wa DESC, c.slug ASC`
      )
      .all() as unknown as Array<{ slug: string; is_wa: number }>;

    for (const c of clubs) {
      entries.push({
        url: `${BASE}/clubs/${c.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: c.is_wa ? 0.85 : 0.7,
      });
    }

    const teams = db
      .prepare(
        `SELECT t.slug, c.is_wa
         FROM teams t
         JOIN clubs c ON c.id = t.club_id
         WHERE c.slug != 'tbd'
         ORDER BY c.is_wa DESC, t.id ASC`
      )
      .all() as unknown as Array<{ slug: string; is_wa: number }>;

    for (const t of teams) {
      entries.push({
        url: `${BASE}/teams/${t.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: t.is_wa ? 0.75 : 0.6,
      });
    }
  } catch (err) {
    console.error("[sitemap] Failed to query clubs/teams:", err);
  }

  return entries;
}
