import { getDb, slugify, type LeagueRow } from "../db";
import { resolveOrCreateClub, normalizeAgeGroup } from "../wa-clubs";
import { lookupVenueCoords } from "../venues";
import { pacificTodayIso, recomputeDivisionStandings } from "../standings";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const RCL_BASE = "https://wys-2026rcl.sportsaffinity.com/tour/public/info";
const RCL_TOURNAMENT_GUID = "6DBB3AF6-DEC3-4341-8D25-2DC23F01177B";

interface RclFlight {
  ageCode: string; // e.g. BU15, GU17
  flightGuid: string;
  flightTitle: string;
  ageGroup: string;
  gender: "Boys" | "Girls";
  tier: string;
}

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRclDateHeader(text: string): string | null {
  // Matches e.g. "Saturday, September 12, 2026" or "Sep 12, 2026"
  const m = text.match(
    /(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/i
  );
  if (!m) return null;
  const parsed = new Date(`${m[1]} ${m[2]}, ${m[3]} 12:00:00 UTC`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

async function discoverRclFlights(allFlights: boolean): Promise<RclFlight[]> {
  const urls = [
    `${RCL_BASE}/accepted_list.asp?sessionguid=&tournamentguid=${RCL_TOURNAMENT_GUID}&show=boys`,
    `${RCL_BASE}/accepted_list.asp?sessionguid=&tournamentguid=${RCL_TOURNAMENT_GUID}&show=girls`,
  ];

  const flights: RclFlight[] = [];
  const seen = new Set<string>();

  for (const url of urls) {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) continue;
    const html = await res.text();

    // Each flight row has accepted_flight.asp?sessionguid=&agecode=BU15&flightguid=... followed by flight label text
    const re =
      /accepted_flight\.asp\?[^"']*agecode=([BG]U\d{2})[^"']*flightguid=([0-9A-F-]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;

    for (const m of html.matchAll(re)) {
      const ageCode = m[1].toUpperCase();
      const flightGuid = m[2].toUpperCase();
      if (seen.has(flightGuid)) continue;
      seen.add(flightGuid);

      const rawLabel = decodeHtml(m[3]) || `${ageCode} Flight`;
      const gender: "Boys" | "Girls" = ageCode.startsWith("G") ? "Girls" : "Boys";
      const ageGroup = normalizeAgeGroup(ageCode);

      const divMatch = rawLabel.match(/Div(?:ision)?\s*(\d+)/i);
      const tier = divMatch ? `Division ${divMatch[1]}` : rawLabel;

      const ageNum = parseInt(ageGroup.replace(/\D/g, ""), 10) || 0;
      const divNum = divMatch ? parseInt(divMatch[1], 10) : 1;
      if (!allFlights) {
        if (ageNum < 12) continue;
        if (divNum > 2) continue;
      }

      flights.push({
        ageCode,
        flightGuid,
        flightTitle: rawLabel,
        ageGroup,
        gender,
        tier,
      });
    }
  }

  return flights;
}

function parseRclScheduleHtml(html: string) {
  const bodyIdx = html.indexOf("<body");
  const body = bodyIdx >= 0 ? html.slice(bodyIdx) : html;

  const matches: Array<{
    gameNum: string;
    date: string | null;
    time: string | null;
    venue: string | null;
    field: string | null;
    homeTeam: string;
    homeGuid: string | null;
    homeScore: number | null;
    awayTeam: string;
    awayGuid: string | null;
    awayScore: number | null;
  }> = [];

  // Scan sequentially for date headers and match <tr> rows
  const tokenRe =
    /(?:(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+[A-Za-z]+\s+\d{1,2},?\s+\d{4})|<tr[^>]*class="[^"]*tbody\d?[^"]*"[^>]*>[\s\S]*?<\/tr>/gi;

  let currentDate: string | null = null;
  for (const tok of body.matchAll(tokenRe)) {
    const chunk = tok[0];
    if (!chunk.startsWith("<tr")) {
      const parsedDate = parseRclDateHeader(chunk);
      if (parsedDate) currentDate = parsedDate;
      continue;
    }

    const cells = [...chunk.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)];
    if (cells.length < 10) continue;

    const vsCell = decodeHtml(cells[7][1]);
    if (!/^vs\.?$/i.test(vsCell)) continue;

    const gameNum = decodeHtml(cells[0][1]);
    if (!gameNum || !/^\d+$/.test(gameNum)) continue;

    const venue = decodeHtml(cells[1][1]) || null;
    const time = decodeHtml(cells[2][1]) || null;
    const field = decodeHtml(cells[3][1]) || null;

    const homeRaw = cells[5][0];
    const awayRaw = cells[8][0];
    const homeGuid = homeRaw.match(/mbrguid=([0-9A-F-]+)/i)?.[1] || null;
    const awayGuid = awayRaw.match(/mbrguid=([0-9A-F-]+)/i)?.[1] || null;

    const homeTeam = decodeHtml(cells[5][1]);
    const awayTeam = decodeHtml(cells[8][1]);
    if (
      !homeTeam ||
      !awayTeam ||
      /bye|tbd/i.test(homeTeam) ||
      /bye|tbd/i.test(awayTeam) ||
      /^[A-Z]\d+$/i.test(homeTeam) ||
      /^[A-Z]\d+$/i.test(awayTeam)
    ) {
      continue;
    }

    const hScoreStr = decodeHtml(cells[6][1]);
    const aScoreStr = decodeHtml(cells[9][1]);
    const homeScore = /^\d+$/.test(hScoreStr) ? parseInt(hScoreStr, 10) : null;
    const awayScore = /^\d+$/.test(aScoreStr) ? parseInt(aScoreStr, 10) : null;

    matches.push({
      gameNum,
      date: currentDate,
      time,
      venue,
      field: field ? `Field ${field}` : null,
      homeTeam,
      homeGuid,
      homeScore,
      awayTeam,
      awayGuid,
      awayScore,
    });
  }

  return matches;
}

export async function syncRcl(opts: { allFlights?: boolean } = {}): Promise<{
  teams: number;
  matches: number;
  message: string;
}> {
  const db = getDb();
  const league = db.prepare("SELECT * FROM leagues WHERE slug = 'rcl'").get() as unknown as LeagueRow;

  const flights = await discoverRclFlights(Boolean(opts.allFlights));

  const divUpsert = db.prepare(`
    INSERT INTO divisions (league_id, external_id, name, age_group, gender, tier, conference, season, source_url)
    VALUES (?, ?, ?, ?, ?, ?, 'Washington State', '2026-27', ?)
    ON CONFLICT(league_id, external_id) DO UPDATE SET name = excluded.name, tier = excluded.tier
  `);

  const teamUpsert = db.prepare(`
    INSERT INTO teams (slug, club_id, league_id, division_id, external_id, name, age_group, gender, source_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(league_id, division_id, external_id) DO UPDATE SET name = excluded.name, club_id = excluded.club_id
  `);

  const matchUpsert = db.prepare(`
    INSERT INTO matches (
      league_id, division_id, external_id, home_team_id, away_team_id,
      home_team_name, away_team_name, home_club_id, away_club_id,
      home_score, away_score, status, local_date, local_time,
      venue_name, field_name, venue_lat, venue_lng, match_note
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(league_id, external_id) DO UPDATE SET
      home_team_id = excluded.home_team_id,
      away_team_id = excluded.away_team_id,
      home_score = excluded.home_score,
      away_score = excluded.away_score,
      status = excluded.status,
      local_date = excluded.local_date,
      local_time = excluded.local_time,
      venue_name = excluded.venue_name,
      field_name = excluded.field_name,
      venue_lat = excluded.venue_lat,
      venue_lng = excluded.venue_lng
  `);

  const touchedDivisions = new Set<number>();
  const touchedTeams = new Set<number>();
  let totalMatches = 0;

  const batchSize = 5;
  for (let i = 0; i < flights.length; i += batchSize) {
    const batch = flights.slice(i, i + batchSize);
    const fetched = await Promise.all(
      batch.map(async (fl) => {
        const url = `${RCL_BASE}/schedule_results2.asp?sessionguid=&flightguid=${fl.flightGuid}&tournamentguid=${RCL_TOURNAMENT_GUID}`;
        try {
          const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
          if (!res.ok) return { fl, url, matches: [] };
          const html = await res.text();
          return { fl, url, matches: parseRclScheduleHtml(html) };
        } catch {
          return { fl, url, matches: [] };
        }
      })
    );

    db.exec("BEGIN");
    try {
      for (const { fl, url, matches } of fetched) {
        if (matches.length === 0) continue;

        const divName = `RCL ${fl.gender} ${fl.ageGroup} · ${fl.tier}`;
        divUpsert.run(league.id, fl.flightGuid, divName, fl.ageGroup, fl.gender, fl.tier, url);
        const divRow = db
          .prepare("SELECT id FROM divisions WHERE league_id = ? AND external_id = ?")
          .get(league.id, fl.flightGuid) as { id: number };
        touchedDivisions.add(divRow.id);

        for (const m of matches) {
          const hClub = resolveOrCreateClub(m.homeTeam, { defaultIsWa: true, defaultState: "WA" });
          const aClub = resolveOrCreateClub(m.awayTeam, { defaultIsWa: true, defaultState: "WA" });

          const hExt = m.homeGuid || slugify(m.homeTeam);
          const aExt = m.awayGuid || slugify(m.awayTeam);
          const hSlug = slugify(`rcl-${fl.gender}-${fl.ageGroup}-${fl.tier}-${m.homeTeam}-${hExt.slice(0, 6)}`);
          const aSlug = slugify(`rcl-${fl.gender}-${fl.ageGroup}-${fl.tier}-${m.awayTeam}-${aExt.slice(0, 6)}`);

          teamUpsert.run(hSlug, hClub.id, league.id, divRow.id, hExt, m.homeTeam, fl.ageGroup, fl.gender, url);
          teamUpsert.run(aSlug, aClub.id, league.id, divRow.id, aExt, m.awayTeam, fl.ageGroup, fl.gender, url);

          const hTeam = db
            .prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?")
            .get(league.id, divRow.id, hExt) as { id: number };
          const aTeam = db
            .prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?")
            .get(league.id, divRow.id, aExt) as { id: number };
          touchedTeams.add(hTeam.id);
          touchedTeams.add(aTeam.id);

          const isFutureDate = Boolean(m.date && m.date > pacificTodayIso());
          const isFinal = !isFutureDate && m.homeScore !== null && m.awayScore !== null;
          const coords = lookupVenueCoords(m.venue);

          matchUpsert.run(
            league.id,
            divRow.id,
            `rcl-${fl.flightGuid.slice(0, 8)}-${m.gameNum}`,
            hTeam.id,
            aTeam.id,
            m.homeTeam,
            m.awayTeam,
            hClub.id,
            aClub.id,
            isFinal ? m.homeScore : null,
            isFinal ? m.awayScore : null,
            isFinal ? "final" : "scheduled",
            m.date,
            m.time,
            m.venue,
            m.field,
            coords?.lat ?? null,
            coords?.lng ?? null,
            `Game #${m.gameNum}`
          );
          totalMatches++;
        }
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  for (const divId of touchedDivisions) {
    recomputeDivisionStandings(divId);
  }

  const now = new Date().toISOString();
  const scopeLabel = opts.allFlights ? "all flights" : "U12–U19 Div 1 & Div 2";
  const msg = `Synced ${touchedTeams.size} RCL teams and ${totalMatches} matches across ${touchedDivisions.size} flights (${scopeLabel}) from WYS SportsAffinity 26-27.`;
  db.prepare("UPDATE leagues SET last_synced_at = ?, sync_status = 'ok', sync_notes = ? WHERE id = ?").run(
    now,
    msg,
    league.id
  );
  return { teams: touchedTeams.size, matches: totalMatches, message: msg };
}
