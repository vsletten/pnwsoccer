import fs from "node:fs";
import path from "node:path";

type SqliteModule = typeof import("node:sqlite");
type DatabaseSyncType = InstanceType<SqliteModule["DatabaseSync"]>;

export interface LeagueRow {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  priority: number;
  tier: string;
  platform: string;
  source_url: string;
  season: string;
  last_synced_at: string | null;
  sync_status: string;
  sync_notes: string | null;
}

export interface ClubRow {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  city: string;
  region: string;
  state: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  website: string | null;
  is_wa: number;
}

export interface DivisionRow {
  id: number;
  league_id: number;
  external_id: string;
  name: string;
  age_group: string;
  gender: string;
  tier: string;
  conference: string;
  season: string;
  source_url: string | null;
}

export interface TeamRow {
  id: number;
  slug: string;
  club_id: number;
  league_id: number;
  division_id: number;
  external_id: string;
  name: string;
  age_group: string;
  gender: string;
  gp: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  ppm: number;
  rank: number | null;
  form: string;
  source_url: string | null;
}

export interface MatchRow {
  id: number;
  league_id: number;
  division_id: number;
  external_id: string;
  home_team_id: number | null;
  away_team_id: number | null;
  home_team_name: string;
  away_team_name: string;
  home_club_id: number | null;
  away_club_id: number | null;
  home_score: number | null;
  away_score: number | null;
  status: string; // 'final' | 'scheduled' | 'postponed' | 'cancelled'
  kickoff_utc: string | null;
  local_date: string | null;
  local_time: string | null;
  venue_name: string | null;
  field_name: string | null;
  venue_address: string | null;
  venue_lat: number | null;
  venue_lng: number | null;
  match_note: string | null;
}

export interface SyncRunRow {
  id: number;
  league_slug: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  teams_synced: number;
  matches_synced: number;
  message: string | null;
}

const DB_PATH =
  process.env.WA_SOCCER_DB_PATH ||
  path.join(process.cwd(), "data", "wa-soccer.db");

let _db: DatabaseSyncType | null = null;

function loadSqlite(): SqliteModule {
  const mod = (process as unknown as { getBuiltinModule?: (id: string) => SqliteModule }).getBuiltinModule?.("node:sqlite");
  if (!mod) {
    throw new Error("Node 22+ built-in node:sqlite is required.");
  }
  return mod;
}

export function getDb(): DatabaseSyncType {
  if (_db) return _db;

  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const { DatabaseSync } = loadSqlite();
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");

  initSchema(db);
  seedLeagues(db);

  _db = db;
  return db;
}

function initSchema(db: DatabaseSyncType) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS leagues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      priority INTEGER NOT NULL DEFAULT 10,
      tier TEXT NOT NULL DEFAULT 'Premier',
      platform TEXT NOT NULL,
      source_url TEXT NOT NULL,
      season TEXT NOT NULL DEFAULT '2026-27',
      last_synced_at TEXT,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      sync_notes TEXT
    );

    CREATE TABLE IF NOT EXISTS clubs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT 'Washington',
      state TEXT NOT NULL DEFAULT 'WA',
      logo_url TEXT,
      primary_color TEXT NOT NULL DEFAULT '#10b981',
      secondary_color TEXT NOT NULL DEFAULT '#0f172a',
      website TEXT,
      is_wa INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS divisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      league_id INTEGER NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
      external_id TEXT NOT NULL,
      name TEXT NOT NULL,
      age_group TEXT NOT NULL,
      gender TEXT NOT NULL,
      tier TEXT NOT NULL DEFAULT '',
      conference TEXT NOT NULL DEFAULT 'Northwest',
      season TEXT NOT NULL DEFAULT '2026-27',
      source_url TEXT,
      UNIQUE(league_id, external_id)
    );

    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      club_id INTEGER NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
      league_id INTEGER NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
      division_id INTEGER NOT NULL REFERENCES divisions(id) ON DELETE CASCADE,
      external_id TEXT NOT NULL,
      name TEXT NOT NULL,
      age_group TEXT NOT NULL,
      gender TEXT NOT NULL,
      gp INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      draws INTEGER NOT NULL DEFAULT 0,
      losses INTEGER NOT NULL DEFAULT 0,
      gf INTEGER NOT NULL DEFAULT 0,
      ga INTEGER NOT NULL DEFAULT 0,
      gd INTEGER NOT NULL DEFAULT 0,
      points INTEGER NOT NULL DEFAULT 0,
      ppm REAL NOT NULL DEFAULT 0,
      rank INTEGER,
      form TEXT NOT NULL DEFAULT '',
      source_url TEXT,
      UNIQUE(league_id, division_id, external_id)
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      league_id INTEGER NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
      division_id INTEGER NOT NULL REFERENCES divisions(id) ON DELETE CASCADE,
      external_id TEXT NOT NULL,
      home_team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
      away_team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
      home_team_name TEXT NOT NULL,
      away_team_name TEXT NOT NULL,
      home_club_id INTEGER REFERENCES clubs(id) ON DELETE SET NULL,
      away_club_id INTEGER REFERENCES clubs(id) ON DELETE SET NULL,
      home_score INTEGER,
      away_score INTEGER,
      status TEXT NOT NULL DEFAULT 'scheduled',
      kickoff_utc TEXT,
      local_date TEXT,
      local_time TEXT,
      venue_name TEXT,
      field_name TEXT,
      venue_address TEXT,
      venue_lat REAL,
      venue_lng REAL,
      match_note TEXT,
      UNIQUE(league_id, external_id)
    );

    CREATE TABLE IF NOT EXISTS sync_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      league_slug TEXT NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT,
      status TEXT NOT NULL DEFAULT 'running',
      teams_synced INTEGER NOT NULL DEFAULT 0,
      matches_synced INTEGER NOT NULL DEFAULT 0,
      message TEXT
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      category TEXT NOT NULL,
      page_url TEXT,
      sender_name TEXT,
      sender_contact TEXT,
      message TEXT NOT NULL,
      amx_task TEXT,
      email_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS page_views_daily (
      day TEXT NOT NULL,
      path_group TEXT NOT NULL,
      region TEXT NOT NULL DEFAULT '',
      club_slug TEXT NOT NULL DEFAULT '',
      views INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, path_group, region, club_slug)
    );

    CREATE TABLE IF NOT EXISTS daily_visitors (
      day TEXT NOT NULL,
      visitor_hash TEXT NOT NULL,
      PRIMARY KEY (day, visitor_hash)
    );

    CREATE TABLE IF NOT EXISTS sponsors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      cta_label TEXT NOT NULL DEFAULT 'Learn More',
      logo_url TEXT,
      target_url TEXT NOT NULL,
      regions TEXT NOT NULL DEFAULT '*',
      slot TEXT NOT NULL DEFAULT 'club_banner',
      accent_color TEXT NOT NULL DEFAULT '#10b981',
      active INTEGER NOT NULL DEFAULT 1,
      starts_at TEXT,
      ends_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sponsor_events_daily (
      day TEXT NOT NULL,
      sponsor_id INTEGER NOT NULL REFERENCES sponsors(id) ON DELETE CASCADE,
      impressions INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, sponsor_id)
    );

    CREATE TABLE IF NOT EXISTS sponsor_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      business_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT,
      region TEXT NOT NULL DEFAULT 'All PNW',
      tier TEXT NOT NULL DEFAULT 'Regional Hub Presenter',
      notes TEXT,
      amx_task TEXT,
      email_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      host_name TEXT NOT NULL,
      host_club_slug TEXT,
      venue_name TEXT NOT NULL,
      city TEXT NOT NULL,
      region TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'WA',
      is_starfire INTEGER NOT NULL DEFAULT 0,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      date_confidence TEXT NOT NULL DEFAULT 'confirmed',
      age_groups TEXT NOT NULL DEFAULT 'U9–U19',
      genders TEXT NOT NULL DEFAULT 'Boys & Girls',
      level TEXT NOT NULL DEFAULT 'Competitive / Select',
      sanctioning TEXT NOT NULL DEFAULT 'WYS Sanctioned',
      summary TEXT NOT NULL DEFAULT '',
      website_url TEXT,
      schedule_url TEXT,
      last_verified_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tournament_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      tournament_name TEXT NOT NULL,
      host_org TEXT NOT NULL,
      start_date TEXT,
      end_date TEXT,
      venue_city TEXT,
      website_url TEXT,
      contact_email TEXT,
      notes TEXT,
      amx_task TEXT,
      email_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS tryout_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      club_name TEXT NOT NULL,
      club_slug TEXT,
      tryout_dates TEXT,
      tryout_location TEXT,
      fee_summary TEXT,
      tryout_url TEXT,
      coaches_url TEXT,
      contact_email TEXT,
      notes TEXT,
      amx_task TEXT,
      email_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE INDEX IF NOT EXISTS idx_tournaments_dates ON tournaments(start_date, end_date);
    CREATE INDEX IF NOT EXISTS idx_tournaments_starfire ON tournaments(is_starfire, start_date);

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT NOT NULL,
      provider_sub TEXT NOT NULL,
      email TEXT,
      display_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_login_at TEXT NOT NULL,
      UNIQUE(provider, provider_sub)
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_watchlist (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, team_id)
    );

    CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_watchlist_user ON user_watchlist(user_id);

    CREATE INDEX IF NOT EXISTS idx_teams_club ON teams(club_id);
    CREATE INDEX IF NOT EXISTS idx_teams_league ON teams(league_id);
    CREATE INDEX IF NOT EXISTS idx_teams_division ON teams(division_id);
    CREATE INDEX IF NOT EXISTS idx_matches_division ON matches(division_id);
    CREATE INDEX IF NOT EXISTS idx_matches_home ON matches(home_team_id);
    CREATE INDEX IF NOT EXISTS idx_matches_away ON matches(away_team_id);
    CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(local_date);
  `);
}

function seedLeagues(db: DatabaseSyncType) {
  const leagues = [
    {
      slug: "mls-next",
      name: "MLS NEXT",
      short_name: "MLS NEXT",
      priority: 1,
      tier: "National Academy",
      platform: "Kitman / MLS Assist JSON",
      source_url: "https://www.mlssoccer.com/mlsnext/schedule/all/",
      season: "2026-27",
    },
    {
      slug: "ecnl",
      name: "ECNL Northwest",
      short_name: "ECNL",
      priority: 2,
      tier: "National Elite",
      platform: "TotalGlobalSports / AthleteOne API",
      source_url: "https://public.totalglobalsports.com/public/event/4284/schedules-standings",
      season: "2026-27",
    },
    {
      slug: "rcl",
      name: "Regional Club League (RCL)",
      short_name: "RCL",
      priority: 3,
      tier: "WA State Premier",
      platform: "WYS SportsAffinity",
      source_url:
        "https://wys-2026rcl.sportsaffinity.com/tour/public/info/accepted_list.asp?sessionguid=&tournamentguid=6DBB3AF6-DEC3-4341-8D25-2DC23F01177B",
      season: "2026-27",
    },
    {
      slug: "wpl",
      name: "Washington Premier League (WPL)",
      short_name: "WPL",
      priority: 4,
      tier: "WA State Premier",
      platform: "GotSport",
      source_url: "https://wpl-soccer.com/schedules/",
      season: "2026-27",
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO leagues (slug, name, short_name, priority, tier, platform, source_url, season)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      short_name = excluded.short_name,
      priority = excluded.priority,
      tier = excluded.tier,
      platform = excluded.platform,
      source_url = excluded.source_url,
      season = excluded.season
  `);

  for (const l of leagues) {
    stmt.run(l.slug, l.name, l.short_name, l.priority, l.tier, l.platform, l.source_url, l.season);
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}
