import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

interface MatchCardRow {
  id: number;
  status: string;
  home_team_name: string;
  away_team_name: string;
  home_score: number | null;
  away_score: number | null;
  local_date: string | null;
  local_time: string | null;
  venue_name: string | null;
  field_name: string | null;
  league_short_name: string;
  league_slug: string;
  division_name: string;
  home_color: string | null;
  away_color: string | null;
  home_rank: number | null;
  away_rank: number | null;
  home_ppm: number | null;
  away_ppm: number | null;
  home_record: string | null;
  away_record: string | null;
  home_form: string | null;
  away_form: string | null;
}

function monogram(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !/^(fc|sc|u\d+|b\d+|g\d+|\d+)$/i.test(w));
  if (words.length === 0) return name.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatCardDate(iso?: string | null): string {
  if (!iso) return "Date TBD";
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

function safeColor(hex?: string | null, fallback = "#10b981"): string {
  if (hex && /^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  return fallback;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const matchId = Number.parseInt(id.replace(/\.png$/i, ""), 10);
  if (!Number.isInteger(matchId) || matchId <= 0) {
    return NextResponse.json({ error: "Invalid match ID" }, { status: 400 });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        m.id, m.status, m.home_team_name, m.away_team_name,
        m.home_score, m.away_score, m.local_date, m.local_time,
        m.venue_name, m.field_name,
        l.short_name AS league_short_name, l.slug AS league_slug,
        d.name AS division_name,
        hc.primary_color AS home_color, ac.primary_color AS away_color,
        ht.rank AS home_rank, at.rank AS away_rank,
        ht.ppm AS home_ppm, at.ppm AS away_ppm,
        CASE WHEN ht.id IS NOT NULL THEN ht.wins || '-' || ht.draws || '-' || ht.losses ELSE NULL END AS home_record,
        CASE WHEN at.id IS NOT NULL THEN at.wins || '-' || at.draws || '-' || at.losses ELSE NULL END AS away_record,
        ht.form AS home_form, at.form AS away_form
       FROM matches m
       JOIN leagues l ON l.id = m.league_id
       JOIN divisions d ON d.id = m.division_id
       LEFT JOIN clubs hc ON hc.id = m.home_club_id
       LEFT JOIN clubs ac ON ac.id = m.away_club_id
       LEFT JOIN teams ht ON ht.id = m.home_team_id
       LEFT JOIN teams at ON at.id = m.away_team_id
       WHERE m.id = ?`
    )
    .get(matchId) as unknown as MatchCardRow | undefined;

  if (!row) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  const isFinal = row.status === "final" && row.home_score !== null && row.away_score !== null;
  const homeColor = safeColor(row.home_color, "#10b981");
  const awayColor = safeColor(row.away_color, "#38bdf8");
  const dateText = `${formatCardDate(row.local_date)}${row.local_time ? `  ·  ${row.local_time} PT` : ""}`;
  const venueText = [row.venue_name, row.field_name].filter(Boolean).join("  ·  ") || "Pacific Northwest Venue TBD";

  const { searchParams } = new URL(req.url);
  const download = searchParams.get("download") === "1";

  const img = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "44px 56px",
          background: "linear-gradient(135deg, #040914 0%, #081527 52%, #062129 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Accent Strip */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "8px",
            background: `linear-gradient(90deg, ${homeColor}, #10b981, ${awayColor})`,
            display: "flex",
          }}
        />

        {/* Header Row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                padding: "8px 18px",
                borderRadius: "10px",
                background: "rgba(16, 185, 129, 0.18)",
                border: "1px solid rgba(52, 211, 153, 0.45)",
                color: "#6ee7b7",
                fontSize: "20px",
                fontWeight: 800,
                letterSpacing: "0.06em",
              }}
            >
              {row.league_short_name}
            </div>
            <div style={{ fontSize: "22px", color: "#cbd5e1", fontWeight: 700, maxWidth: "560px" }}>
              {row.division_name}
            </div>
          </div>

          <div
            style={{
              padding: "9px 20px",
              borderRadius: "999px",
              background: isFinal ? "rgba(16, 185, 129, 0.22)" : "rgba(56, 189, 248, 0.18)",
              border: isFinal
                ? "1px solid rgba(52, 211, 153, 0.55)"
                : "1px solid rgba(56, 189, 248, 0.5)",
              color: isFinal ? "#6ee7b7" : "#7dd3fc",
              fontSize: "18px",
              fontWeight: 800,
              letterSpacing: "0.1em",
            }}
          >
            {isFinal ? "FINAL SCORE" : "MATCHDAY PREVIEW"}
          </div>
        </div>

        {/* Center Matchup Board */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "28px",
            padding: "32px 36px",
            borderRadius: "24px",
            background: "rgba(15, 23, 42, 0.78)",
            border: "1px solid rgba(148, 163, 184, 0.22)",
          }}
        >
          {/* Home Team */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              width: "40%",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "96px",
                height: "96px",
                borderRadius: "24px",
                background: homeColor,
                border: "3px solid rgba(255,255,255,0.28)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "38px",
                fontWeight: 900,
                color: "#ffffff",
                letterSpacing: "0.02em",
              }}
            >
              {monogram(row.home_team_name)}
            </div>
            <div style={{ fontSize: "30px", fontWeight: 900, color: "#ffffff", lineHeight: 1.15 }}>
              {row.home_team_name}
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", fontSize: "19px", color: "#94a3b8", fontWeight: 700 }}>
              {row.home_rank ? <span style={{ color: "#34d399" }}>#{row.home_rank}</span> : null}
              {row.home_record ? <span>{row.home_record}</span> : <span>HOME</span>}
              {row.home_ppm != null && row.home_ppm > 0 ? (
                <span style={{ color: "#7dd3fc" }}>{row.home_ppm.toFixed(2)} PPM</span>
              ) : null}
            </div>
          </div>

          {/* Center Score / VS */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "20%",
              gap: "10px",
            }}
          >
            {isFinal ? (
              <div
                style={{
                  fontSize: "76px",
                  fontWeight: 900,
                  color: "#34d399",
                  letterSpacing: "-0.02em",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {row.home_score}–{row.away_score}
              </div>
            ) : (
              <div
                style={{
                  fontSize: "58px",
                  fontWeight: 900,
                  color: "#38bdf8",
                  letterSpacing: "0.06em",
                }}
              >
                VS
              </div>
            )}
            <div style={{ fontSize: "16px", color: "#94a3b8", fontWeight: 700, textAlign: "center" }}>
              {isFinal ? "FULL TIME" : "KICKOFF"}
            </div>
          </div>

          {/* Away Team */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              width: "40%",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "96px",
                height: "96px",
                borderRadius: "24px",
                background: awayColor,
                border: "3px solid rgba(255,255,255,0.28)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "38px",
                fontWeight: 900,
                color: "#ffffff",
                letterSpacing: "0.02em",
              }}
            >
              {monogram(row.away_team_name)}
            </div>
            <div style={{ fontSize: "30px", fontWeight: 900, color: "#ffffff", lineHeight: 1.15 }}>
              {row.away_team_name}
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", fontSize: "19px", color: "#94a3b8", fontWeight: 700 }}>
              {row.away_rank ? <span style={{ color: "#34d399" }}>#{row.away_rank}</span> : null}
              {row.away_record ? <span>{row.away_record}</span> : <span>AWAY</span>}
              {row.away_ppm != null && row.away_ppm > 0 ? (
                <span style={{ color: "#7dd3fc" }}>{row.away_ppm.toFixed(2)} PPM</span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Footer Meta + Brand Watermark */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ fontSize: "22px", fontWeight: 800, color: "#7dd3fc" }}>{dateText}</div>
            <div style={{ fontSize: "20px", fontWeight: 600, color: "#cbd5e1" }}>{venueText}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
            <div style={{ fontSize: "26px", fontWeight: 900, letterSpacing: "0.04em", display: "flex" }}>
              <span>PNW&nbsp;</span>
              <span style={{ color: "#34d399" }}>SOCCER</span>
            </div>
            <div style={{ fontSize: "16px", color: "#94a3b8", letterSpacing: "0.1em", fontWeight: 700 }}>
              PNWSOCCER.AI
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );

  const headers = new Headers(img.headers);
  headers.set("Cache-Control", "public, max-age=300");
  if (download) {
    headers.set("Content-Disposition", `attachment; filename="pnwsoccer-match-${matchId}.png"`);
  }

  return new Response(img.body, { status: 200, headers });
}
