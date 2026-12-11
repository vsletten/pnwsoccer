import type { MatchRow } from "./db";

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function parseMatchStart(m: MatchRow): { start: Date; isAllDay: boolean } | null {
  if (m.kickoff_utc) {
    const d = new Date(m.kickoff_utc);
    if (!Number.isNaN(d.getTime())) return { start: d, isAllDay: false };
  }
  if (m.local_date) {
    // Parse YYYY-MM-DD + optional local_time like "13:00" or "1:30 PM" in Pacific Time (-08:00 / -07:00)
    const dateMatch = m.local_date.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!dateMatch) return null;
    const [, y, mo, da] = dateMatch;
    if (m.local_time && /\d/.test(m.local_time)) {
      let hours = 12;
      let mins = 0;
      const t12 = m.local_time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      const t24 = m.local_time.match(/^(\d{1,2}):(\d{2})/);
      if (t12) {
        hours = parseInt(t12[1], 10);
        mins = parseInt(t12[2], 10);
        const ap = t12[3].toUpperCase();
        if (ap === "PM" && hours < 12) hours += 12;
        if (ap === "AM" && hours === 12) hours = 0;
      } else if (t24) {
        hours = parseInt(t24[1], 10);
        mins = parseInt(t24[2], 10);
      }
      // Approximate PT offset: PDT (-07:00) Apr–Oct, PST (-08:00) Nov–Mar
      const monthNum = parseInt(mo, 10);
      const offset = monthNum >= 4 && monthNum <= 10 ? "-07:00" : "-08:00";
      const iso = `${y}-${mo}-${da}T${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00${offset}`;
      const d = new Date(iso);
      if (!Number.isNaN(d.getTime())) return { start: d, isAllDay: false };
    }
    return { start: new Date(`${y}-${mo}-${da}T00:00:00Z`), isAllDay: true };
  }
  return null;
}

export interface IcsMatch extends MatchRow {
  league_short_name?: string;
  division_name?: string;
}

export function buildIcsFeed(calName: string, matches: IcsMatch[]): string {
  const nowStamp = formatUtcTimestamp(new Date());
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PNW Soccer//pnwsoccer.ai Youth Soccer Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(calName)}`,
    "X-WR-TIMEZONE:America/Los_Angeles",
    "REFRESH-INTERVAL;VALUE=DURATION:PT2H",
  ];

  for (const m of matches) {
    const parsed = parseMatchStart(m);
    if (!parsed) continue;

    const scorePart =
      m.status === "final" && m.home_score !== null && m.away_score !== null
        ? ` (${m.home_score}-${m.away_score})`
        : "";
    const prefix = m.league_short_name ? `[${m.league_short_name}] ` : "";
    const summary = `${prefix}${m.home_team_name} vs ${m.away_team_name}${scorePart}`;

    const locationParts = [m.venue_name, m.field_name, m.venue_address].filter(Boolean);
    const location = locationParts.join(" — ");

    const descLines = [
      m.league_short_name ? `League: ${m.league_short_name}` : null,
      m.division_name ? `Division: ${m.division_name}` : null,
      m.status === "final" && m.home_score !== null && m.away_score !== null
        ? `Final Score: ${m.home_team_name} ${m.home_score} - ${m.away_score} ${m.away_team_name}`
        : "Status: Scheduled",
      location ? `Venue: ${location}` : null,
      "Source: pnwsoccer.ai (unofficial)",
    ].filter(Boolean);

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:pnwsoccer-match-${m.id}@pnwsoccer.ai`);
    lines.push(`DTSTAMP:${nowStamp}`);

    if (parsed.isAllDay) {
      const ymd = m.local_date!.replace(/-/g, "").slice(0, 8);
      lines.push(`DTSTART;VALUE=DATE:${ymd}`);
    } else {
      const end = new Date(parsed.start.getTime() + 105 * 60 * 1000); // 1h45m soccer slot
      lines.push(`DTSTART:${formatUtcTimestamp(parsed.start)}`);
      lines.push(`DTEND:${formatUtcTimestamp(end)}`);
    }

    lines.push(`SUMMARY:${escapeIcs(summary)}`);
    if (location) lines.push(`LOCATION:${escapeIcs(location)}`);
    lines.push(`DESCRIPTION:${escapeIcs(descLines.join("\n"))}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

export interface IcsTournament {
  slug: string;
  name: string;
  host_name: string;
  venue_name: string;
  city: string;
  state: string;
  start_date: string;
  end_date: string;
  age_groups: string;
  genders: string;
  level: string;
  summary: string;
  website_url?: string | null;
}

export function buildTournamentIcs(t: IcsTournament): string {
  const nowStamp = formatUtcTimestamp(new Date());
  const startYmd = t.start_date.replace(/-/g, "").slice(0, 8);
  // RFC 5545 all-day DTEND is exclusive (end_date + 1 day)
  const endObj = new Date(`${t.end_date}T12:00:00Z`);
  endObj.setUTCDate(endObj.getUTCDate() + 1);
  const endYmd = endObj.toISOString().slice(0, 10).replace(/-/g, "");

  const location = `${t.venue_name}, ${t.city}, ${t.state}`;
  const descLines = [
    `Host: ${t.host_name}`,
    `Ages: ${t.age_groups} (${t.genders})`,
    `Level: ${t.level}`,
    t.summary || null,
    t.website_url ? `Official Info: ${t.website_url}` : null,
    "Source: pnwsoccer.ai/tournaments",
  ].filter(Boolean);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PNW Soccer//pnwsoccer.ai Youth Soccer Tournaments//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(t.name)}`,
    "X-WR-TIMEZONE:America/Los_Angeles",
    "BEGIN:VEVENT",
    `UID:pnwsoccer-tournament-${t.slug}@pnwsoccer.ai`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${startYmd}`,
    `DTEND;VALUE=DATE:${endYmd}`,
    `SUMMARY:${escapeIcs(t.name)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(descLines.join("\n"))}`,
    ...(t.website_url ? [`URL:${t.website_url}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}

export interface IcsTryout {
  clubSlug: string;
  clubName: string;
  windowLabel: string;
  startDate: string;
  endDate: string;
  location: string;
  tryoutFee: string;
  officialUrl: string;
  notes: string;
}

export function buildTryoutIcs(tryout: IcsTryout): string {
  const nowStamp = formatUtcTimestamp(new Date());
  const startYmd = tryout.startDate.replace(/-/g, "").slice(0, 8);
  const endObj = new Date(`${tryout.endDate}T12:00:00Z`);
  endObj.setUTCDate(endObj.getUTCDate() + 1);
  const endYmd = endObj.toISOString().slice(0, 10).replace(/-/g, "");

  const summary = `${tryout.clubName} — Tryout Window Reminder`;
  const descLines = [
    `Club: ${tryout.clubName}`,
    `Tryout Window: ${tryout.windowLabel}`,
    `Tryout Fee: ${tryout.tryoutFee}`,
    tryout.notes,
    `Official Tryouts Page: ${tryout.officialUrl}`,
    "Verify exact age-group session times and pre-registration deadlines on the club's official site.",
    "Source: pnwsoccer.ai/tryouts",
  ].filter(Boolean);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PNW Soccer//pnwsoccer.ai Youth Soccer Tryouts//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(summary)}`,
    "X-WR-TIMEZONE:America/Los_Angeles",
    "BEGIN:VEVENT",
    `UID:pnwsoccer-tryout-${tryout.clubSlug}-${startYmd}@pnwsoccer.ai`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${startYmd}`,
    `DTEND;VALUE=DATE:${endYmd}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `LOCATION:${escapeIcs(tryout.location)}`,
    `DESCRIPTION:${escapeIcs(descLines.join("\n"))}`,
    `URL:${tryout.officialUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
