import { googleMapsUrl } from "./venues";

export interface ShareableMatchInput {
  id: number;
  league_short_name: string;
  division_name: string;
  home_team_name: string;
  away_team_name: string;
  home_team_slug?: string | null;
  away_team_slug?: string | null;
  home_score: number | null;
  away_score: number | null;
  home_record?: string | null;
  away_record?: string | null;
  home_rank?: number | null;
  away_rank?: number | null;
  status: string;
  local_date: string | null;
  local_time: string | null;
  venue_name: string | null;
  field_name: string | null;
  venue_address?: string | null;
}

export interface BlurbWeatherInput {
  available?: boolean;
  condition?: string;
  tempHighF?: number;
  tempLowF?: number;
  rainChance?: number;
  windMph?: number;
  aqi?: number | null;
  aqiLabel?: string | null;
  isSmokeSeason?: boolean;
}

function formatBlurbDate(isoDate?: string | null): string {
  if (!isoDate) return "Date TBD";
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/**
 * Formats a clean, ready-to-paste game-day or final-score message for
 * TeamSnap, PlayMetrics, WhatsApp, iMessage, or weekly team manager emails.
 */
export function buildTeamManagerBlurb(
  m: ShareableMatchInput,
  opts?: {
    focusTeamSlug?: string | null;
    weather?: BlurbWeatherInput | null;
    stakesSummary?: string | null;
    venueGuideSlug?: string | null;
  }
): string {
  const isFinal = m.status === "final" && m.home_score !== null && m.away_score !== null;
  const datePart = `${formatBlurbDate(m.local_date)}${m.local_time ? ` · ${m.local_time} PT` : ""}`;
  const homeTag = `${m.home_team_name}${m.home_rank ? ` (#${m.home_rank})` : ""}`;
  const awayTag = `${m.away_team_name}${m.away_rank ? ` (#${m.away_rank})` : ""}`;

  const lines: string[] = [];

  if (isFinal) {
    lines.push(`⚽ FINAL SCORE [${m.league_short_name} · ${m.division_name}]`);
    lines.push(`${m.home_team_name} ${m.home_score} – ${m.away_score} ${m.away_team_name}`);
    lines.push(`📅 ${datePart}`);
  } else {
    lines.push(`⚽ MATCHDAY BRIEFING [${m.league_short_name} · ${m.division_name}]`);
    lines.push(`${homeTag} vs ${awayTag}`);
    if (m.home_record || m.away_record) {
      lines.push(`📊 Records: ${m.home_record || "0-0-0"} vs ${m.away_record || "0-0-0"}`);
    }
    lines.push(`📅 ${datePart}`);
  }

  if (m.venue_name || m.field_name) {
    const loc = [m.venue_name, m.field_name].filter(Boolean).join(" · ");
    lines.push(`📍 ${loc}`);
    const maps = googleMapsUrl(m.venue_name, m.field_name, m.venue_address);
    if (maps) lines.push(`🗺️ Directions: ${maps}`);
    if (opts?.venueGuideSlug) {
      lines.push(`🏟️ Field & Parking Guide: https://pnwsoccer.ai/venues/${opts.venueGuideSlug}`);
    }
  }

  if (!isFinal && opts?.weather?.available) {
    const w = opts.weather;
    const parts = [
      w.condition,
      w.tempHighF !== undefined ? `${w.tempHighF}°/${w.tempLowF ?? w.tempHighF}°F` : null,
      w.rainChance !== undefined ? `${w.rainChance}% rain` : null,
      w.windMph !== undefined ? `${w.windMph} mph wind` : null,
      w.aqi != null && (w.aqi > 50 || w.isSmokeSeason) ? `AQI ${w.aqi} (${w.aqiLabel || "Good"})` : null,
    ].filter(Boolean);
    if (parts.length > 0) {
      lines.push(`🌦️ Forecast: ${parts.join(" · ")}`);
    }
  }

  if (!isFinal && opts?.stakesSummary) {
    lines.push(`📈 Stakes: ${opts.stakesSummary}`);
  }

  const targetSlug = opts?.focusTeamSlug || m.home_team_slug || m.away_team_slug;
  if (targetSlug) {
    lines.push(`🔗 Standings & Preview: https://pnwsoccer.ai/teams/${targetSlug}`);
  } else {
    lines.push(`🔗 Matchday Hub: https://pnwsoccer.ai/matchday`);
  }

  return lines.join("\n");
}
