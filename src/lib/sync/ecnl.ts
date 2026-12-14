import { getDb, slugify, type LeagueRow } from "../db";
import { resolveOrCreateClub, normalizeAgeGroup } from "../wa-clubs";
import { lookupVenueCoords } from "../venues";
import { pacificTodayIso, recomputeDivisionStandings } from "../standings";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const ECNL_NW_EVENTS = [
  { eventId: 4284, label: "ECNL Boys Northwest", tier: "ECNL", gender: "Boys" as const },
  { eventId: 4268, label: "ECNL Girls Northwest", tier: "ECNL", gender: "Girls" as const },
  { eventId: 4353, label: "ECNL RL Boys Northwest", tier: "ECNL RL", gender: "Boys" as const },
  { eventId: 4311, label: "ECNL RL Girls Northwest", tier: "ECNL RL", gender: "Girls" as const },
];

interface TgsFlight {
  divisionID: number;
  flightID: number;
  flightName: string;
  teamsCount?: number;
  hasActiveSchedule?: boolean;
}

interface TgsDivEntry {
  divisionID: number;
  divisionName: string;
  flightList?: TgsFlight[];
}

interface TgsMatch {
  matchID: number;
  gameDate?: string;
  gameTimeText?: string;
  complex?: string;
  venue?: string;
  zip?: string;
  division?: string;
  flight?: string;
  hometeamID?: number;
  homeTeam?: string;
  homeTeamClub?: string;
  homeClubLogo?: string;
  awayteamID?: number;
  awayTeam?: string;
  awayTeamClub?: string;
  awayClubLogo?: string;
  hometeamscore?: number | null;
  awayteamscore?: number | null;
  status?: string;
  flagText?: string;
  publicNote?: string | null;
}

function validClubLogo(url?: string | null): string | null {
  if (!url || !url.startsWith("http")) return null;
  if (/blank-logo|PlayerImage/i.test(url)) return null;
  return url;
}

function isWaClubName(name: string): boolean {
  return /seattle|crossfire|eastside|pacnw|washington premier|washington rush|spokane|3rsc|three rivers|harbor|snohomish|blackhills|valor|whatcom|kitsap|bainbridge|cascad|highline|nortac|tacoma|sounders|reign|washington timbers|washington east|greater seattle|yakima|wenatchee/i.test(
    name
  );
}

export async function syncEcnl(): Promise<{ teams: number; matches: number; message: string }> {
  const db = getDb();
  const league = db.prepare("SELECT * FROM leagues WHERE slug = 'ecnl'").get() as unknown as LeagueRow;

  const divUpsert = db.prepare(`
    INSERT INTO divisions (league_id, external_id, name, age_group, gender, tier, conference, season, source_url)
    VALUES (?, ?, ?, ?, ?, ?, 'Northwest Conference', '2026-27', ?)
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
      home_score, away_score, status, kickoff_utc, local_date, local_time,
      venue_name, field_name, venue_address, venue_lat, venue_lng, match_note
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      venue_lng = excluded.venue_lng,
      match_note = excluded.match_note
  `);

  const touchedDivisions = new Set<number>();
  const touchedTeams = new Set<number>();
  let totalMatches = 0;
  let eventsSynced = 0;

  for (const cfg of ECNL_NW_EVENTS) {
    const metaRes = await fetch(
      `https://api.athleteone.com/api/Event/get-event-schedule-or-standings/${cfg.eventId}`,
      { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) }
    );
    if (!metaRes.ok) continue;
    const metaJson = (await metaRes.json()) as {
      data?: { boysDivAndFlightList?: TgsDivEntry[]; girlsDivAndFlightList?: TgsDivEntry[] };
    };

    const divEntries: TgsDivEntry[] = [
      ...(metaJson.data?.boysDivAndFlightList || []),
      ...(metaJson.data?.girlsDivAndFlightList || []),
    ];

    if (divEntries.length === 0) continue;
    eventsSynced++;

    // Fetch all flight schedules for this event with gentle concurrency (4 at a time)
    const flightTasks: Array<{ div: TgsDivEntry; flight: TgsFlight }> = [];
    for (const d of divEntries) {
      for (const fl of d.flightList || []) {
        if (fl.hasActiveSchedule !== false) {
          flightTasks.push({ div: d, flight: fl });
        }
      }
    }

    const batchSize = 4;
    for (let i = 0; i < flightTasks.length; i += batchSize) {
      const batch = flightTasks.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map(async ({ div, flight }) => {
          const url = `https://api.athleteone.com/api/Event/get-schedules-by-flight/${cfg.eventId}/${flight.flightID}/${div.divisionID}`;
          const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) });
          if (!res.ok) return { div, flight, matches: [] as TgsMatch[] };
          const json = (await res.json()) as { data?: TgsMatch[] };
          return { div, flight, matches: json.data || [] };
        })
      );

      db.exec("BEGIN");
      try {
        for (const { div, flight, matches } of results) {
          if (matches.length === 0) continue;

          const ageGroup = normalizeAgeGroup(div.divisionName);
          const gender = /^G/i.test(div.divisionName) ? "Girls" : /^B/i.test(div.divisionName) ? "Boys" : cfg.gender;
          const divExtId = `ecnl-${cfg.eventId}-${div.divisionID}-${flight.flightID}`;
          const flightSuffix = flight.flightName && !/^ecnl$/i.test(flight.flightName.trim()) ? ` · ${flight.flightName.trim()}` : "";
          const divName = `${cfg.tier} ${gender} ${ageGroup}${flightSuffix}`;
          const sourceUrl = `https://public.totalglobalsports.com/public/event/${cfg.eventId}/schedules-standings`;

          divUpsert.run(league.id, divExtId, divName, ageGroup, gender, cfg.tier, sourceUrl);
          const divRow = db
            .prepare("SELECT id FROM divisions WHERE league_id = ? AND external_id = ?")
            .get(league.id, divExtId) as { id: number };
          touchedDivisions.add(divRow.id);

          for (const m of matches) {
            if (!m.homeTeam || !m.awayTeam) continue;
            const hClubName = m.homeTeamClub || m.homeTeam;
            const aClubName = m.awayTeamClub || m.awayTeam;

            const hClub = resolveOrCreateClub(hClubName, {
              logoUrl: validClubLogo(m.homeClubLogo),
              defaultIsWa: isWaClubName(hClubName),
            });
            const aClub = resolveOrCreateClub(aClubName, {
              logoUrl: validClubLogo(m.awayClubLogo),
              defaultIsWa: isWaClubName(aClubName),
            });

            const hExt = String(m.hometeamID || slugify(m.homeTeam));
            const aExt = String(m.awayteamID || slugify(m.awayTeam));
            const hSlug = slugify(`ecnl-${cfg.eventId}-${hClub.slug}-${gender}-${ageGroup}-${hExt}`);
            const aSlug = slugify(`ecnl-${cfg.eventId}-${aClub.slug}-${gender}-${ageGroup}-${aExt}`);

            teamUpsert.run(hSlug, hClub.id, league.id, divRow.id, hExt, m.homeTeam.trim(), ageGroup, gender, sourceUrl);
            teamUpsert.run(aSlug, aClub.id, league.id, divRow.id, aExt, m.awayTeam.trim(), ageGroup, gender, sourceUrl);

            const hTeam = db
              .prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?")
              .get(league.id, divRow.id, hExt) as { id: number };
            const aTeam = db
              .prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?")
              .get(league.id, divRow.id, aExt) as { id: number };
            touchedTeams.add(hTeam.id);
            touchedTeams.add(aTeam.id);

            const localDate = m.gameDate ? m.gameDate.slice(0, 10) : null;
            const localTime = m.gameTimeText?.trim() || null;
            const hasScores =
              m.hometeamscore !== null &&
              m.hometeamscore !== undefined &&
              m.awayteamscore !== null &&
              m.awayteamscore !== undefined;

            // TGS sometimes stores 0-0 for future matches; never treat future dates as final
            const isFutureDate = Boolean(localDate && localDate > pacificTodayIso());
            const matchDateObj = localDate ? new Date(`${localDate}T23:59:59Z`) : null;
            const isPast = matchDateObj ? matchDateObj.getTime() <= Date.now() : false;
            const isFinal =
              !isFutureDate &&
              hasScores &&
              (isPast || (m.hometeamscore ?? 0) > 0 || (m.awayteamscore ?? 0) > 0 || /final|box score/i.test(m.flagText || ""));

            const status = /postponed/i.test(m.status || "")
              ? "postponed"
              : /cancel/i.test(m.status || "")
                ? "cancelled"
                : isFinal
                  ? "final"
                  : "scheduled";

            const venueName = m.complex?.trim() || null;
            const fieldName = m.venue?.trim() || null;
            const coords = lookupVenueCoords(venueName);

            matchUpsert.run(
              league.id,
              divRow.id,
              String(m.matchID),
              hTeam.id,
              aTeam.id,
              m.homeTeam.trim(),
              m.awayTeam.trim(),
              hClub.id,
              aClub.id,
              isFinal ? (m.hometeamscore ?? null) : null,
              isFinal ? (m.awayteamscore ?? null) : null,
              status,
              null,
              localDate,
              localTime,
              venueName,
              fieldName,
              m.zip ? `ZIP ${m.zip}` : null,
              coords?.lat ?? null,
              coords?.lng ?? null,
              m.publicNote || cfg.label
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
  }

  for (const divId of touchedDivisions) {
    recomputeDivisionStandings(divId);
  }

  const now = new Date().toISOString();
  const msg = `Synced ${touchedTeams.size} ECNL/RL Northwest teams and ${totalMatches} matches across ${eventsSynced} events (${touchedDivisions.size} divisions).`;
  db.prepare("UPDATE leagues SET last_synced_at = ?, sync_status = 'ok', sync_notes = ? WHERE id = ?").run(
    now,
    msg,
    league.id
  );
  return { teams: touchedTeams.size, matches: totalMatches, message: msg };
}
