import { getDb, slugify, type LeagueRow } from "../db";
import { resolveOrCreateClub, normalizeAgeGroup } from "../wa-clubs";
import { lookupVenueCoords } from "../venues";
import { pacificTodayIso, recomputeDivisionStandings } from "../standings";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// Note: Kitman/MLS Assist updates standings/*.json every ~10 minutes (including the full
// competition_season.events array with live scores & schedules), whereas schedule/*.json is stale.
const HOMEGROWN_STANDINGS_URL =
  "https://mls-assist.theintelligenceplatform.com/data/standings/mls-next-league-26-27.json";

const AD_STANDINGS_URL =
  "https://mls-assist.theintelligenceplatform.com/data/standings/mls-next-2-academy-division-26-27.json";

const WA_HOMEGROWN_ORG_IDS = new Set([1380]); // Seattle Sounders FC
const PNW_HOMEGROWN_NAMES = /seattle|sounders|portland timbers|vancouver whitecaps/i;

const WA_AD_ORG_IDS = new Set([
  1779, // Atletico FC
  2080, // Atletico Azul
  1781, // Mt. Rainier Futbol Club
  1784, // Seattle Celtic
  2081, // Seattle Celtic Green
  1786, // Sound FC
  1787, // Sozo FC
  1789, // Washington East Surf SC
  1790, // Washington Rush
  1791, // Western Washington Surf SC
]);

interface MlsNormalizedEvent {
  id: number;
  start_time?: string;
  local_timezone?: string;
  home_squad_id?: number;
  away_squad_id?: number;
  home_squad_name?: string;
  away_squad_name?: string;
  competition_id?: number;
  competition_bracket_id?: number | null;
  completed?: boolean;
  home_organisation_id?: number;
  away_organisation_id?: number;
  home_score?: number | null;
  away_score?: number | null;
  event_location_id?: number | null;
}

interface MlsStandingsJson {
  synced_at?: string;
  competition_season?: {
    organisations?: Array<{ id: number; name: string; logo_url?: string }>;
    competitions?: Array<{ id: number; name: string }>;
    event_locations?: Array<{ id: number; name: string }>;
    age_groups?: Array<{ id: number; name: string }>;
    events?: MlsNormalizedEvent[];
    competition_season_stages?: Array<{
      id: number;
      name: string;
      competition_brackets?: Array<{
        id: number;
        name: string;
        age_group_id: number;
        standings?: Array<{
          position?: number;
          organisation_id: number;
          squad_id: number;
          squad_name?: string;
          name?: string;
          logo_url?: string;
        }>;
      }>;
    }>;
  };
}

function toPacificDateTime(isoUtc?: string): { localDate: string | null; localTime: string | null } {
  if (!isoUtc) return { localDate: null, localTime: null };
  const d = new Date(isoUtc);
  if (Number.isNaN(d.getTime())) return { localDate: null, localTime: null };
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const da = parts.find((p) => p.type === "day")?.value;
  const localTime = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
  return { localDate: y && m && da ? `${y}-${m}-${da}` : null, localTime };
}

export async function syncMlsNext(): Promise<{ teams: number; matches: number; message: string }> {
  const db = getDb();
  const league = db.prepare("SELECT * FROM leagues WHERE slug = 'mls-next'").get() as unknown as LeagueRow;

  const [hgRes, adRes] = await Promise.all([
    fetch(HOMEGROWN_STANDINGS_URL, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(25000) }),
    fetch(AD_STANDINGS_URL, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(25000) }),
  ]);

  if (!hgRes.ok) throw new Error(`MLS NEXT Homegrown feed HTTP ${hgRes.status}`);
  if (!adRes.ok) throw new Error(`MLS NEXT Academy Division feed HTTP ${adRes.status}`);

  const hgJson = (await hgRes.json()) as MlsStandingsJson;
  const adJson = (await adRes.json()) as MlsStandingsJson;

  const hgCs = hgJson.competition_season;
  const adCs = adJson.competition_season;
  if (!hgCs || !adCs) throw new Error("Unexpected MLS Assist JSON structure");

  const buildLookups = (cs: NonNullable<MlsStandingsJson["competition_season"]>) => {
    const orgs = new Map<number, { id: number; name: string; logo_url?: string }>();
    for (const o of cs.organisations || []) orgs.set(o.id, o);
    const comps = new Map<number, string>();
    for (const c of cs.competitions || []) comps.set(c.id, c.name);
    const locs = new Map<number, string>();
    for (const l of cs.event_locations || []) locs.set(l.id, l.name);
    for (const stage of cs.competition_season_stages || []) {
      for (const b of stage.competition_brackets || []) {
        for (const r of b.standings || []) {
          const existing = orgs.get(r.organisation_id);
          if (existing && r.logo_url && !existing.logo_url) existing.logo_url = r.logo_url;
          if (!existing && r.name) {
            orgs.set(r.organisation_id, { id: r.organisation_id, name: r.name, logo_url: r.logo_url });
          }
        }
      }
    }
    return { orgs, comps, locs };
  };

  const hgLookups = buildLookups(hgCs);
  const adLookups = buildLookups(adCs);

  // 1. Discover Pacific Northwest Academy Division brackets & orgs
  const adPnwBracketIds = new Set<number>();
  const adPnwOrgIds = new Set<number>([...WA_AD_ORG_IDS]);
  for (const stage of adCs.competition_season_stages || []) {
    for (const b of stage.competition_brackets || []) {
      if (/pacific northwest/i.test(b.name || "")) {
        adPnwBracketIds.add(b.id);
        for (const r of b.standings || []) adPnwOrgIds.add(r.organisation_id);
      }
    }
  }

  // 2. Discover West Pro Player Pathway / Northwest Homegrown brackets containing Sounders FC
  const hgTargetBracketIds = new Set<number>();
  const hgPoolOrgs = new Set<number>([...WA_HOMEGROWN_ORG_IDS]);
  for (const stage of hgCs.competition_season_stages || []) {
    if (!/league/i.test(stage.name || "")) continue;
    for (const b of stage.competition_brackets || []) {
      const hasWa = (b.standings || []).some(
        (r) => WA_HOMEGROWN_ORG_IDS.has(r.organisation_id) || PNW_HOMEGROWN_NAMES.test(r.name || "")
      );
      if (hasWa) {
        hgTargetBracketIds.add(b.id);
        for (const r of b.standings || []) hgPoolOrgs.add(r.organisation_id);
      }
    }
  }

  // Also include Sounders U13/U14 matches even if no bracket_id
  const hgEvents = (hgCs.events || []).filter((ev) => {
    const hId = ev.home_organisation_id;
    const aId = ev.away_organisation_id;
    if (!hId || !aId) return false;
    if (ev.competition_bracket_id && hgTargetBracketIds.has(ev.competition_bracket_id)) return true;
    const touchesWa = WA_HOMEGROWN_ORG_IDS.has(hId) || WA_HOMEGROWN_ORG_IDS.has(aId);
    const compName = ev.competition_id ? hgLookups.comps.get(ev.competition_id) || "" : "";
    // Exclude Flex/Fest duplicate brackets from regular league table unless touches WA in League
    if (/flex|fest/i.test(compName)) return false;
    return touchesWa || (hgPoolOrgs.has(hId) && hgPoolOrgs.has(aId));
  });

  const adEvents = (adCs.events || []).filter((ev) => {
    const hId = ev.home_organisation_id;
    const aId = ev.away_organisation_id;
    if (!hId || !aId) return false;
    if (ev.competition_bracket_id && adPnwBracketIds.has(ev.competition_bracket_id)) return true;
    return adPnwOrgIds.has(hId) && adPnwOrgIds.has(aId);
  });

  const divUpsert = db.prepare(`
    INSERT INTO divisions (league_id, external_id, name, age_group, gender, tier, conference, season, source_url)
    VALUES (?, ?, ?, ?, 'Boys', ?, ?, '2026-27', ?)
    ON CONFLICT(league_id, external_id) DO UPDATE SET name = excluded.name, tier = excluded.tier, conference = excluded.conference
  `);

  const teamUpsert = db.prepare(`
    INSERT INTO teams (slug, club_id, league_id, division_id, external_id, name, age_group, gender, source_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Boys', ?)
    ON CONFLICT(league_id, division_id, external_id) DO UPDATE SET name = excluded.name, club_id = excluded.club_id
  `);

  const matchUpsert = db.prepare(`
    INSERT INTO matches (
      league_id, division_id, external_id, home_team_id, away_team_id,
      home_team_name, away_team_name, home_club_id, away_club_id,
      home_score, away_score, status, kickoff_utc, local_date, local_time,
      venue_name, field_name, venue_lat, venue_lng, match_note
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(league_id, external_id) DO UPDATE SET
      home_team_id = excluded.home_team_id,
      away_team_id = excluded.away_team_id,
      home_team_name = excluded.home_team_name,
      away_team_name = excluded.away_team_name,
      home_club_id = excluded.home_club_id,
      away_club_id = excluded.away_club_id,
      home_score = excluded.home_score,
      away_score = excluded.away_score,
      status = excluded.status,
      kickoff_utc = excluded.kickoff_utc,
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
  let matchCount = 0;

  function ingestBatch(
    events: MlsNormalizedEvent[],
    lookups: ReturnType<typeof buildLookups>,
    mode: "homegrown" | "academy"
  ) {
    for (const ev of events) {
      const hOrg = ev.home_organisation_id ? lookups.orgs.get(ev.home_organisation_id) : undefined;
      const aOrg = ev.away_organisation_id ? lookups.orgs.get(ev.away_organisation_id) : undefined;
      if (!hOrg || !aOrg) continue;

      const ageGroup = normalizeAgeGroup(ev.home_squad_name || ev.away_squad_name || "U17");
      const compName =
        (ev.competition_id ? lookups.comps.get(ev.competition_id) : null) ||
        (mode === "academy" ? "Academy Division" : "MLS NEXT League");
      const tier =
        mode === "academy"
          ? "Academy Division"
          : /Pro Player Pathway/i.test(compName)
            ? "Pro Player Pathway"
            : "Homegrown";
      const conference = mode === "academy" ? "Pacific Northwest" : "West / Northwest";
      const sourceUrl =
        mode === "academy"
          ? "https://www.mlssoccer.com/mlsnext/schedule/academy_division/"
          : "https://www.mlssoccer.com/mlsnext/schedule/homegrown-division/";

      const divExtId = `mlsnext-${slugify(tier)}-${slugify(conference)}-${slugify(ageGroup)}`;
      const divName =
        mode === "academy"
          ? `MLS NEXT Academy Division · PNW ${ageGroup}`
          : `MLS NEXT ${tier} ${ageGroup}`;

      divUpsert.run(league.id, divExtId, divName, ageGroup, tier, conference, sourceUrl);
      const divRow = db
        .prepare("SELECT id FROM divisions WHERE league_id = ? AND external_id = ?")
        .get(league.id, divExtId) as { id: number };
      touchedDivisions.add(divRow.id);

      const hIsWa = WA_HOMEGROWN_ORG_IDS.has(hOrg.id) || WA_AD_ORG_IDS.has(hOrg.id);
      const aIsWa = WA_HOMEGROWN_ORG_IDS.has(aOrg.id) || WA_AD_ORG_IDS.has(aOrg.id);

      const hClub = resolveOrCreateClub(hOrg.name, {
        logoUrl: hOrg.logo_url || null,
        defaultIsWa: hIsWa,
        defaultState: hIsWa ? "WA" : "OR",
      });
      const aClub = resolveOrCreateClub(aOrg.name, {
        logoUrl: aOrg.logo_url || null,
        defaultIsWa: aIsWa,
        defaultState: aIsWa ? "WA" : "OR",
      });

      const hTeamExt = String(ev.home_squad_id || `${hOrg.id}-${ageGroup}`);
      const aTeamExt = String(ev.away_squad_id || `${aOrg.id}-${ageGroup}`);

      const suffix = mode === "academy" ? `${ageGroup} AD` : ageGroup;
      const hTeamName = `${hOrg.name.replace(/\s*Soccer Club$/i, " SC").replace(/\s*Futbol Club$/i, " FC")} ${suffix}`;
      const aTeamName = `${aOrg.name.replace(/\s*Soccer Club$/i, " SC").replace(/\s*Futbol Club$/i, " FC")} ${suffix}`;

      const hSlug = slugify(`mls-next-${hOrg.name}-${tier}-${ageGroup}-${hTeamExt}`);
      const aSlug = slugify(`mls-next-${aOrg.name}-${tier}-${ageGroup}-${aTeamExt}`);

      teamUpsert.run(hSlug, hClub.id, league.id, divRow.id, hTeamExt, hTeamName, ageGroup, sourceUrl);
      teamUpsert.run(aSlug, aClub.id, league.id, divRow.id, aTeamExt, aTeamName, ageGroup, sourceUrl);

      const hTeam = db
        .prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?")
        .get(league.id, divRow.id, hTeamExt) as { id: number };
      const aTeam = db
        .prepare("SELECT id FROM teams WHERE league_id = ? AND division_id = ? AND external_id = ?")
        .get(league.id, divRow.id, aTeamExt) as { id: number };
      touchedTeams.add(hTeam.id);
      touchedTeams.add(aTeam.id);

      const { localDate, localTime } = toPacificDateTime(ev.start_time);
      const isFutureDate = Boolean(localDate && localDate > pacificTodayIso());
      const hasScore =
        !isFutureDate &&
        Boolean(ev.completed) &&
        ev.home_score !== null &&
        ev.home_score !== undefined &&
        ev.away_score !== null &&
        ev.away_score !== undefined;
      const status = hasScore ? "final" : "scheduled";

      const rawLoc = ev.event_location_id ? lookups.locs.get(ev.event_location_id) || null : null;
      let venueName = rawLoc;
      let fieldName: string | null = null;
      if (rawLoc && rawLoc.includes(" - ")) {
        const parts = rawLoc.split(" - ");
        venueName = parts[0].trim();
        fieldName = parts.slice(1).join(" - ").trim();
      }
      const coords = lookupVenueCoords(venueName);

      matchUpsert.run(
        league.id,
        divRow.id,
        String(ev.id),
        hTeam.id,
        aTeam.id,
        hTeamName,
        aTeamName,
        hClub.id,
        aClub.id,
        hasScore ? (ev.home_score ?? null) : null,
        hasScore ? (ev.away_score ?? null) : null,
        status,
        ev.start_time || null,
        localDate,
        localTime,
        venueName,
        fieldName,
        coords?.lat ?? null,
        coords?.lng ?? null,
        compName
      );
      matchCount++;
    }
  }

  db.exec("BEGIN");
  try {
    ingestBatch(hgEvents, hgLookups, "homegrown");
    ingestBatch(adEvents, adLookups, "academy");
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  for (const divId of touchedDivisions) {
    recomputeDivisionStandings(divId);
  }

  const now = new Date().toISOString();
  const feedTs = adJson.synced_at || hgJson.synced_at || now;
  const msg = `Synced ${touchedTeams.size} MLS NEXT teams (Pro Player Pathway + Academy Division PNW) and ${matchCount} matches across ${touchedDivisions.size} divisions from live MLS Assist feeds (upstream ${feedTs.slice(0, 16)}Z).`;
  db.prepare("UPDATE leagues SET last_synced_at = ?, sync_status = 'ok', sync_notes = ? WHERE id = ?").run(
    now,
    msg,
    league.id
  );
  return { teams: touchedTeams.size, matches: matchCount, message: msg };
}
