import fs from "node:fs";
import path from "node:path";
import { getDb, slugify, type LeagueRow } from "../db";
import { resolveOrCreateClub, normalizeAgeGroup } from "../wa-clubs";
import { lookupVenueCoords } from "../venues";
import { pacificTodayIso, recomputeDivisionStandings } from "../standings";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

interface WplImportMatch {
  externalId: string;
  divisionName: string;
  ageGroup: string;
  gender: "Boys" | "Girls";
  tier?: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number | null;
  awayScore?: number | null;
  localDate?: string | null;
  localTime?: string | null;
  venueName?: string | null;
  fieldName?: string | null;
}

const KNOWN_WPL_26_27_EVENTS = [
  { id: "54050", name: "N1 | Northwest District 3 (WPL) 2026-27", tier: "N1 Premier" },
  { id: "55353", name: "2027 WPL Girls HS Western Classic & Copa", tier: "HS Classic / Copa" },
  { id: "55356", name: "2027 WPL Boys HS Winter League", tier: "HS Winter" },
  { id: "55357", name: "2027 Spring WPL Western WA U11-U14 Classic & Copa", tier: "Classic / Copa" },
  { id: "51289", name: "2026 Fall WPL U11-U14 Classic, Copa & Premier", tier: "Fall Premier" },
];

export async function syncWpl(): Promise<{ teams: number; matches: number; message: string }> {
  const db = getDb();
  const league = db.prepare("SELECT * FROM leagues WHERE slug = 'wpl'").get() as unknown as LeagueRow;

  // 1. Check if a user-exported WPL JSON file exists at data/wpl-import.json
  const importPath = path.join(process.cwd(), "data", "wpl-import.json");
  if (fs.existsSync(importPath)) {
    const raw = JSON.parse(fs.readFileSync(importPath, "utf8")) as WplImportMatch[];
    const touchedDivs = new Set<number>();
    const touchedTeams = new Set<number>();

    const divUpsert = db.prepare(`
      INSERT INTO divisions (league_id, external_id, name, age_group, gender, tier, conference, season, source_url)
      VALUES (?, ?, ?, ?, ?, ?, 'Washington State', '2026-27', ?)
      ON CONFLICT(league_id, external_id) DO UPDATE SET name = excluded.name
    `);
    const teamUpsert = db.prepare(`
      INSERT INTO teams (slug, club_id, league_id, division_id, external_id, name, age_group, gender, source_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(league_id, division_id, external_id) DO UPDATE SET name = excluded.name
    `);
    const matchUpsert = db.prepare(`
      INSERT INTO matches (
        league_id, division_id, external_id, home_team_id, away_team_id,
        home_team_name, away_team_name, home_club_id, away_club_id,
        home_score, away_score, status, local_date, local_time,
        venue_name, field_name, venue_lat, venue_lng
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(league_id, external_id) DO UPDATE SET
        home_score = excluded.home_score, away_score = excluded.away_score, status = excluded.status
    `);

    db.exec("BEGIN");
    try {
      for (const m of raw) {
        const ageGroup = normalizeAgeGroup(m.ageGroup);
        const divExt = slugify(`wpl-${m.divisionName}`);
        divUpsert.run(league.id, divExt, m.divisionName, ageGroup, m.gender, m.tier || "WPL", league.source_url);
        const divRow = db
          .prepare("SELECT id FROM divisions WHERE league_id = ? AND external_id = ?")
          .get(league.id, divExt) as { id: number };
        touchedDivs.add(divRow.id);

        const hClub = resolveOrCreateClub(m.homeTeam, { defaultIsWa: true, defaultState: "WA" });
        const aClub = resolveOrCreateClub(m.awayTeam, { defaultIsWa: true, defaultState: "WA" });

        const hExt = slugify(m.homeTeam);
        const aExt = slugify(m.awayTeam);
        teamUpsert.run(slugify(`wpl-${divExt}-${hExt}`), hClub.id, league.id, divRow.id, hExt, m.homeTeam, ageGroup, m.gender, league.source_url);
        teamUpsert.run(slugify(`wpl-${divExt}-${aExt}`), aClub.id, league.id, divRow.id, aExt, m.awayTeam, ageGroup, m.gender, league.source_url);

        const hTeam = db.prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?").get(league.id, divRow.id, hExt) as { id: number };
        const aTeam = db.prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?").get(league.id, divRow.id, aExt) as { id: number };
        touchedTeams.add(hTeam.id);
        touchedTeams.add(aTeam.id);

        const isFutureDate = Boolean(m.localDate && m.localDate > pacificTodayIso());
        const isFinal =
          !isFutureDate &&
          m.homeScore !== null &&
          m.homeScore !== undefined &&
          m.awayScore !== null &&
          m.awayScore !== undefined;
        const coords = lookupVenueCoords(m.venueName);
        matchUpsert.run(
          league.id, divRow.id, m.externalId, hTeam.id, aTeam.id, m.homeTeam, m.awayTeam,
          hClub.id, aClub.id, isFinal ? (m.homeScore ?? null) : null, isFinal ? (m.awayScore ?? null) : null, isFinal ? "final" : "scheduled",
          m.localDate ?? null, m.localTime ?? null, m.venueName ?? null, m.fieldName ?? null,
          coords?.lat ?? null, coords?.lng ?? null
        );
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }

    for (const d of touchedDivs) recomputeDivisionStandings(d);
    const now = new Date().toISOString();
    const msg = `Imported ${touchedTeams.size} WPL teams and ${raw.length} matches from data/wpl-import.json.`;
    db.prepare("UPDATE leagues SET last_synced_at = ?, sync_status = 'ok', sync_notes = ? WHERE id = ?").run(now, msg, league.id);
    return { teams: touchedTeams.size, matches: raw.length, message: msg };
  }

  // 2. Probe GotSport cleanly without bypassing any anti-bot verification prompt
  let gotSportGated = false;
  try {
    const res = await fetch(`https://system.gotsport.com/org_event/events/${KNOWN_WPL_26_27_EVENTS[0].id}/schedules`, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(12000),
    });
    const html = await res.text();
    if (/Please verify to continue/i.test(html) || res.status === 403) {
      gotSportGated = true;
    }
  } catch {
    gotSportGated = true;
  }

  // Register official 2026-27 WPL event directory links so users can jump straight to them
  const divUpsert = db.prepare(`
    INSERT INTO divisions (league_id, external_id, name, age_group, gender, tier, conference, season, source_url)
    VALUES (?, ?, ?, 'U11-U19', 'Coed', ?, 'Washington State', '2026-27', ?)
    ON CONFLICT(league_id, external_id) DO UPDATE SET name = excluded.name, source_url = excluded.source_url
  `);
  for (const ev of KNOWN_WPL_26_27_EVENTS) {
    divUpsert.run(league.id, `gotsport-${ev.id}`, ev.name, ev.tier, `https://system.gotsport.com/org_event/events/${ev.id}`);
  }

  const now = new Date().toISOString();
  const msg = gotSportGated
    ? "GotSport currently gates automated requests with a human verification prompt (respected—never bypassed). Linked 5 active 2026-27 WPL GotSport events; drop a WPL export into data/wpl-import.json or connect an official GotSport API token to ingest live WPL fixtures."
    : "Checked WPL GotSport schedule catalog (5 active 2026-27 events registered).";

  db.prepare("UPDATE leagues SET last_synced_at = ?, sync_status = ?, sync_notes = ? WHERE id = ?").run(
    now,
    gotSportGated ? "gated" : "ok",
    msg,
    league.id
  );
  return { teams: 0, matches: 0, message: msg };
}
