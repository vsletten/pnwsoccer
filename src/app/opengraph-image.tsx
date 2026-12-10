import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "PNW Soccer — Pacific Northwest Youth Soccer Hub";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #040914 0%, #071628 55%, #062126 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #10b981, #06b6d4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 900,
                color: "#040914",
              }}
            >
              P
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: "30px", fontWeight: 900, letterSpacing: "0.04em", display: "flex" }}>
                <span>PNW&nbsp;</span>
                <span style={{ color: "#34d399" }}>SOCCER</span>
              </div>
              <div style={{ fontSize: "15px", color: "#94a3b8", letterSpacing: "0.14em" }}>
                PNWSOCCER.AI · 2026–27 SEASON
              </div>
            </div>
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(52, 211, 153, 0.4)",
              background: "rgba(16, 185, 129, 0.14)",
              color: "#6ee7b7",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            LIVE SCHEDULES &amp; STANDINGS
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 900,
              lineHeight: 1.0,
              letterSpacing: "-0.02em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>PACIFIC NW</span>
            <span style={{ color: "#34d399" }}>YOUTH SOCCER HUB</span>
          </div>
          <div style={{ fontSize: "26px", color: "#cbd5e1", maxWidth: "960px", lineHeight: 1.35 }}>
            Clubs, PPM standings, weekend schedules, Starfire Sports, PNW tournaments, EPD &amp; WPL Academy pathways,
            weather, maps, and auto-syncing .ics calendars.
          </div>
        </div>

        {/* League pills */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: "14px" }}>
            {["MLS NEXT", "ECNL / RL", "RCL", "WPL", "TOURNAMENTS", "STARFIRE"].map((tag) => (
              <div
                key={tag}
                style={{
                  padding: "10px 18px",
                  borderRadius: "12px",
                  background: "rgba(15, 23, 42, 0.9)",
                  border: "1px solid rgba(148, 163, 184, 0.28)",
                  color: "#e2e8f0",
                  fontSize: "17px",
                  fontWeight: 700,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
