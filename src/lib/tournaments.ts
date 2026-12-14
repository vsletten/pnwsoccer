import fs from "node:fs";
import path from "node:path";
import { getDb } from "./db";
import type { EnrichedMatch } from "./queries";

export interface TournamentRow {
  id: number;
  slug: string;
  name: string;
  host_name: string;
  host_club_slug: string | null;
  venue_name: string;
  city: string;
  region: string;
  state: string;
  is_starfire: number;
  start_date: string;
  end_date: string;
  date_confidence: "confirmed" | "typical_window";
  age_groups: string;
  genders: string;
  level: string;
  sanctioning: string;
  summary: string;
  website_url: string | null;
  schedule_url: string | null;
  last_verified_at: string;
}

type TournamentSeed = Omit<TournamentRow, "id" | "last_verified_at">;

const VERIFIED_AT = "2026-12-08";

/**
 * Curated 2026–27 Pacific Northwest & Starfire Sports tournament catalog.
 * Updated monthly from WYS Sanctioned Tournaments, Starfire Sports, and WA club pages.
 * Additional events can also be dropped into data/tournaments-extra.json.
 */
export const PNW_TOURNAMENTS_SEED: TournamentSeed[] = [
  {
    slug: "harbor-frost-cup-2026",
    name: "Harbor Frost Cup",
    host_name: "Harbor Premier / Harbor SC",
    host_club_slug: "harbor-premier",
    venue_name: "Gig Harbor High School & Peninsula Turf",
    city: "Gig Harbor",
    region: "Peninsula / South Sound",
    state: "WA",
    is_starfire: 0,
    start_date: "2026-12-11",
    end_date: "2026-12-13",
    date_confidence: "confirmed",
    age_groups: "U8–U12",
    genders: "Boys & Girls",
    level: "Select / Competitive",
    sanctioning: "WYS Sanctioned",
    summary: "Annual winter turf cup in Gig Harbor for younger competitive and select squads closing out the fall season.",
    website_url: "https://www.harborsoccerclub.com/",
    schedule_url: "https://www.harborsoccerclub.com/",
  },
  {
    slug: "washington-rush-next-gen-cup-2026",
    name: "Washington Rush Next Gen Cup",
    host_name: "Washington Rush",
    host_club_slug: "washington-rush",
    venue_name: "Kasch Park & Phil Johnson Ballfields",
    city: "Everett",
    region: "North Sound",
    state: "WA",
    is_starfire: 0,
    start_date: "2026-12-12",
    end_date: "2026-12-13",
    date_confidence: "confirmed",
    age_groups: "U8–U12",
    genders: "Boys & Girls",
    level: "Select / Competitive / Rec",
    sanctioning: "WYS Sanctioned",
    summary: "All-turf December weekend tournament in Everett open to U8–U12 competitive, select, and recreational teams.",
    website_url: "https://www.washingtonrush.com/",
    schedule_url: "https://www.washingtonrush.com/",
  },
  {
    slug: "wys-recreational-cup-2026",
    name: "WYS Washington Recreational Cup",
    host_name: "Washington Youth Soccer",
    host_club_slug: null,
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2026-12-12",
    end_date: "2026-12-13",
    date_confidence: "confirmed",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "State Cup / Recreational",
    sanctioning: "WYS State Cup",
    summary: "Statewide championship weekend hosted at Starfire Sports celebrating Washington's youth recreational soccer community.",
    website_url: "https://washingtonyouthsoccer.org/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "pacnw-winter-classic-w1-2027",
    name: "PacNW Winter Classic (Weekend 1)",
    host_name: "PacNW Soccer Club",
    host_club_slug: "pacnw-sc",
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-01-08",
    end_date: "2027-01-10",
    date_confidence: "confirmed",
    age_groups: "U10–U15",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "WYS Sanctioned",
    summary: "18th Annual PacNW Winter Classic opening weekend at Starfire Sports — one of the largest winter tournaments in the PNW (600+ teams across both weekends).",
    website_url: "https://www.pacificnorthwestsoccerclub.org/winter-classic",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "pacnw-winter-classic-showcase-2027",
    name: "PacNW Winter Classic & College Showcase (Weekend 2)",
    host_name: "PacNW Soccer Club",
    host_club_slug: "pacnw-sc",
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-01-15",
    end_date: "2027-01-18",
    date_confidence: "confirmed",
    age_groups: "U16–U19",
    genders: "Boys & Girls",
    level: "College Showcase / Premier",
    sanctioning: "WYS Sanctioned",
    summary: "MLK Weekend high-school showcase at Starfire Sports drawing collegiate coaches from across the West Coast and top PNW/Canadian clubs.",
    website_url: "https://www.pacificnorthwestsoccerclub.org/winter-classic",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "starfire-copa-surf-2027",
    name: "Copa Surf Tournament (Presidents' Day)",
    host_name: "Starfire Sports / Surf",
    host_club_slug: "western-washington-surf",
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-02-12",
    end_date: "2027-02-15",
    date_confidence: "confirmed",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "Starfire Sports",
    summary: "Presidents' Day Weekend turf tournament at Starfire Sports; top Platinum bracket champions earn pathways toward San Diego Surf Cup.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "wys-boys-hs-state-championships-2027",
    name: "WYS Boys High School State Championships",
    host_name: "Washington Youth Soccer",
    host_club_slug: null,
    venue_name: "Starfire Sports Complex & Regional Sites",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-02-20",
    end_date: "2027-03-14",
    date_confidence: "typical_window",
    age_groups: "U15–U19",
    genders: "Boys",
    level: "State Cup / Premier",
    sanctioning: "WYS State Cup",
    summary: "Annual winter-to-spring Washington State Championship bracket for Boys U15–U19 leading into USYS Far West Regionals.",
    website_url: "https://washingtonyouthsoccer.org/",
    schedule_url: "https://washingtonyouthsoccer.org/",
  },
  {
    slug: "wys-presidents-founders-cup-2027",
    name: "WYS Presidents Cup & Founders Cup",
    host_name: "Washington Youth Soccer",
    host_club_slug: null,
    venue_name: "Regional WA Sites & Starfire Sports Finals",
    city: "Tukwila / Statewide",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-03-06",
    end_date: "2027-05-02",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "State Cup / Competitive",
    sanctioning: "WYS State Cup",
    summary: "Washington's largest statewide spring cup series for competitive and NPSL/select teams, culminating in finals weekend at Starfire Sports.",
    website_url: "https://washingtonyouthsoccer.org/",
    schedule_url: "https://washingtonyouthsoccer.org/",
  },
  {
    slug: "wys-state-championships-spring-2027",
    name: "WYS Washington State Championships (U12–U19)",
    host_name: "Washington Youth Soccer",
    host_club_slug: null,
    venue_name: "Regional WA Sites & Starfire Sports Finals",
    city: "Tukwila / Statewide",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-04-10",
    end_date: "2027-05-16",
    date_confidence: "typical_window",
    age_groups: "U12–U19",
    genders: "Boys & Girls",
    level: "State Cup / Premier",
    sanctioning: "WYS State Cup",
    summary: "Premier USYS State Championship crowning Washington's qualifiers for the Far West Regional Championships.",
    website_url: "https://washingtonyouthsoccer.org/",
    schedule_url: "https://washingtonyouthsoccer.org/",
  },
  {
    slug: "sozo-yak-attack-5v5-2027",
    name: "Yak Attack 5v5 Soccer Tournament",
    host_name: "Sozo FC / Sozo Sports",
    host_club_slug: "sozo-fc",
    venue_name: "Sozo Sports Complex",
    city: "Yakima",
    region: "Central WA",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-05-15",
    end_date: "2027-05-16",
    date_confidence: "confirmed",
    age_groups: "U8–U19",
    genders: "Boys & Girls",
    level: "Small-Sided 5v5 / Open",
    sanctioning: "WYS Sanctioned",
    summary: "Fast-paced annual spring 5v5 festival held since 2003 at Yakima's sunny Sozo Sports Complex.",
    website_url: "https://www.sozosports.net/",
    schedule_url: "https://www.sozofc.com/",
  },
  {
    slug: "starfire-evergreen-challenge-2027",
    name: "Starfire Evergreen Challenge (Memorial Day Indoor)",
    host_name: "Starfire Sports",
    host_club_slug: null,
    venue_name: "Starfire Sports Indoor Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-05-29",
    end_date: "2027-05-31",
    date_confidence: "confirmed",
    age_groups: "U8–U19",
    genders: "Boys & Girls",
    level: "Indoor / Open",
    sanctioning: "Starfire Sports",
    summary: "Memorial Day weekend indoor tournament inside Starfire's climate-controlled turf arenas.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "starfire-spring-classic-2027",
    name: "Starfire Spring Classic",
    host_name: "Starfire Sports",
    host_club_slug: null,
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-06-11",
    end_date: "2027-06-13",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "Starfire Sports",
    summary: "Kickoff to Starfire's summer outdoor tournament series on the 12-field Tukwila complex.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "tc-jamboree-2027",
    name: "Thurston County Jamboree",
    host_name: "Thurston County United",
    host_club_slug: "blackhills-fc",
    venue_name: "Regional Athletic Complex (Lacey / Tumwater)",
    city: "Lacey / Tumwater",
    region: "South Sound",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-06-13",
    end_date: "2027-06-13",
    date_confidence: "confirmed",
    age_groups: "U14–U19",
    genders: "Boys & Girls",
    level: "Jamboree / Preseason",
    sanctioning: "WYS Sanctioned",
    summary: "One-day early-summer jamboree for U14–U19 boys and girls squads in the South Sound.",
    website_url: "https://www.blackhillsfc.org/",
    schedule_url: "https://www.blackhillsfc.org/",
  },
  {
    slug: "rainier-challenge-girls-2027",
    name: "Rainier Challenge — Girls Weekend (35th Annual)",
    host_name: "Washington Premier FC",
    host_club_slug: "washington-premier-fc",
    venue_name: "Washington Premier FC Complex",
    city: "Puyallup",
    region: "South Sound",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-06-19",
    end_date: "2027-06-22",
    date_confidence: "confirmed",
    age_groups: "U9–U19",
    genders: "Girls",
    level: "Premier / Select",
    sanctioning: "WYS Sanctioned",
    summary: "35th Anniversary Girls Weekend at WPFC's dedicated Puyallup complex — one of Washington's marquee summer premier tournaments (~400 teams across both weekends).",
    website_url: "https://www.washingtonpremierfc.com/tournaments/rainier-challenge/",
    schedule_url: "https://www.washingtonpremierfc.com/tournaments/rainier-challenge/",
  },
  {
    slug: "rainier-challenge-boys-2027",
    name: "Rainier Challenge — Boys Weekend (35th Annual)",
    host_name: "Washington Premier FC",
    host_club_slug: "washington-premier-fc",
    venue_name: "Washington Premier FC Complex",
    city: "Puyallup",
    region: "South Sound",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-06-25",
    end_date: "2027-06-28",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys",
    level: "Premier / Select",
    sanctioning: "WYS Sanctioned",
    summary: "35th Anniversary Boys Weekend following Girls Weekend at Washington Premier FC Complex in Puyallup.",
    website_url: "https://www.washingtonpremierfc.com/tournaments/rainier-challenge/",
    schedule_url: "https://www.washingtonpremierfc.com/tournaments/rainier-challenge/",
  },
  {
    slug: "starfire-tukwila-cup-2027",
    name: "Starfire Tukwila Cup",
    host_name: "Starfire Sports",
    host_club_slug: null,
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-06-25",
    end_date: "2027-06-27",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Select / Competitive",
    sanctioning: "Starfire Sports",
    summary: "Annual late-June outdoor tournament hosted on the turf and grass pitches of Starfire Sports.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "starfire-cup-2027",
    name: "Starfire Cup",
    host_name: "Starfire Sports",
    host_club_slug: null,
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-07-09",
    end_date: "2027-07-11",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "Starfire Sports",
    summary: "Flagship mid-July Starfire Sports summer tournament drawing clubs from across WA, OR, ID, and BC.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "valor-kent-cornucopia-2027",
    name: "Valor Kent Cornucopia Tournament",
    host_name: "Valor Soccer",
    host_club_slug: "valor-soccer",
    venue_name: "Kent Area Fields & Wilson Playfields",
    city: "Kent / Maple Valley",
    region: "South King County",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-07-09",
    end_date: "2027-07-18",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Select / Competitive",
    sanctioning: "WYS Sanctioned",
    summary: "Long-running mid-July South King County tournament hosted by Valor Soccer across Boys and Girls weekends.",
    website_url: "https://www.valorsoccer.com/",
    schedule_url: "https://www.valorsoccer.com/",
  },
  {
    slug: "snohomish-bigfoot-2027",
    name: "Snohomish United Bigfoot Tournament",
    host_name: "Snohomish United",
    host_club_slug: "snohomish-united",
    venue_name: "Stocker Fields",
    city: "Snohomish",
    region: "North Sound",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-07-16",
    end_date: "2027-07-25",
    date_confidence: "typical_window",
    age_groups: "U10–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "WYS Sanctioned",
    summary: "Nearly 50-year PNW tradition on Snohomish's 50-acre grass Stocker Fields complex hosting 280+ teams across mid/late July weekends.",
    website_url: "https://www.snohomishunited.com/",
    schedule_url: "https://www.snohomishunited.com/",
  },
  {
    slug: "crossfire-select-cup-2027",
    name: "Crossfire Select Cup",
    host_name: "Crossfire Premier",
    host_club_slug: "crossfire-premier",
    venue_name: "60 Acres Soccer Park",
    city: "Redmond",
    region: "Eastside",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-07-23",
    end_date: "2027-07-25",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "WYS Sanctioned",
    summary: "Massive Eastside summer staple at Redmond's 60 Acres Park drawing hundreds of PNW and Canadian clubs.",
    website_url: "https://crossfiresoccer.org/",
    schedule_url: "https://crossfiresoccer.org/",
  },
  {
    slug: "starfire-celtic-cup-2027",
    name: "Starfire Celtic Cup",
    host_name: "Starfire Sports / Seattle Celtic",
    host_club_slug: "seattle-celtic",
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-07-23",
    end_date: "2027-07-25",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Select / Competitive",
    sanctioning: "Starfire Sports",
    summary: "Late-July summer cup hosted at Starfire Sports Complex in Tukwila.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "washington-rush-cup-2027",
    name: "Washington Rush Cup",
    host_name: "Washington Rush",
    host_club_slug: "washington-rush",
    venue_name: "Skagit River Park Sports Complex",
    city: "Burlington",
    region: "North Sound",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-07-30",
    end_date: "2027-08-01",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "WYS Sanctioned",
    summary: "Unrestricted North Sound summer tournament at Skagit River Park drawing clubs from WA, OR, and British Columbia.",
    website_url: "https://www.washingtonrush.com/",
    schedule_url: "https://www.washingtonrush.com/",
  },
  {
    slug: "spokane-northwest-cup-2027",
    name: "Spokane Shadow Northwest Cup (33rd Annual)",
    host_name: "Spokane Sounders / Shadow",
    host_club_slug: "spokane-sounders",
    venue_name: "Spokane Polo Fields",
    city: "Spokane",
    region: "Eastern WA",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-08-06",
    end_date: "2027-08-08",
    date_confidence: "typical_window",
    age_groups: "U8–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "WYS Sanctioned",
    summary: "Eastern Washington's flagship summer tournament at Spokane Polo Fields drawing teams from across the Inland Northwest, Idaho, and Montana.",
    website_url: "https://spokanesounders.org/",
    schedule_url: "https://spokanesounders.org/",
  },
  {
    slug: "starfire-xtreme-cup-2027",
    name: "Starfire Xtreme Cup",
    host_name: "Starfire Sports",
    host_club_slug: null,
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-08-13",
    end_date: "2027-08-15",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Select / Competitive",
    sanctioning: "Starfire Sports",
    summary: "Mid-August pre-fall tune-up tournament at Starfire Sports Complex.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
  {
    slug: "eastside-fc-cup-2027",
    name: "Eastside FC Cup (Youngers & Olders)",
    host_name: "Eastside FC",
    host_club_slug: "eastside-fc",
    venue_name: "Starfire Sports Complex & Preston Fields",
    city: "Tukwila / Issaquah",
    region: "Eastside",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-08-20",
    end_date: "2027-08-30",
    date_confidence: "typical_window",
    age_groups: "U8–U19",
    genders: "Boys & Girls",
    level: "Premier / ECNL / RCL",
    sanctioning: "WYS Sanctioned",
    summary: "Premier late-August preseason tournament hosted by Eastside FC across Youngers and Olders weekends at Starfire and Eastside turf fields.",
    website_url: "https://www.eastsidefc.org/",
    schedule_url: "https://www.eastsidefc.org/",
  },
  {
    slug: "columbia-premier-summer-slam-2027",
    name: "Columbia Premier Summer Slam",
    host_name: "Columbia Premier SC",
    host_club_slug: "columbia-premier-sc",
    venue_name: "Harmony Sports Complex",
    city: "Vancouver, WA",
    region: "SW Washington",
    state: "WA",
    is_starfire: 0,
    start_date: "2027-08-27",
    end_date: "2027-08-29",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Select / Competitive",
    sanctioning: "WYS Sanctioned",
    summary: "Final pre-Labor Day tune-up in Southwest Washington at Harmony Sports Complex for WA and Oregon clubs.",
    website_url: "https://www.columbiapremier.com/",
    schedule_url: "https://www.columbiapremier.com/",
  },
  {
    slug: "starfire-labor-day-cup-2027",
    name: "Starfire Labor Day Cup",
    host_name: "Starfire Sports",
    host_club_slug: null,
    venue_name: "Starfire Sports Complex",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    is_starfire: 1,
    start_date: "2027-09-03",
    end_date: "2027-09-06",
    date_confidence: "typical_window",
    age_groups: "U9–U19",
    genders: "Boys & Girls",
    level: "Premier / Select",
    sanctioning: "Starfire Sports",
    summary: "Classic Labor Day weekend tournament capping off the summer season at Starfire Sports before fall leagues kick off.",
    website_url: "https://www.starfiresports.com/",
    schedule_url: "https://www.starfiresports.com/",
  },
];

let seeded = false;

function plain<T>(row: unknown): T {
  if (!row || typeof row !== "object") return row as T;
  return { ...(row as Record<string, unknown>) } as T;
}

export function ensureTournamentsSeeded(force = false): number {
  if (seeded && !force) return 0;
  const db = getDb();

  let items: TournamentSeed[] = [...PNW_TOURNAMENTS_SEED];
  const extraPath = path.join(process.cwd(), "data", "tournaments-extra.json");
  if (fs.existsSync(extraPath)) {
    try {
      const extra = JSON.parse(fs.readFileSync(extraPath, "utf8"));
      if (Array.isArray(extra)) items = [...items, ...extra];
    } catch {
      // ignore invalid optional override
    }
  }

  const upsert = db.prepare(`
    INSERT INTO tournaments (
      slug, name, host_name, host_club_slug, venue_name, city, region, state,
      is_starfire, start_date, end_date, date_confidence, age_groups, genders,
      level, sanctioning, summary, website_url, schedule_url, last_verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      host_name = excluded.host_name,
      host_club_slug = excluded.host_club_slug,
      venue_name = excluded.venue_name,
      city = excluded.city,
      region = excluded.region,
      state = excluded.state,
      is_starfire = excluded.is_starfire,
      start_date = excluded.start_date,
      end_date = excluded.end_date,
      date_confidence = excluded.date_confidence,
      age_groups = excluded.age_groups,
      genders = excluded.genders,
      level = excluded.level,
      sanctioning = excluded.sanctioning,
      summary = excluded.summary,
      website_url = excluded.website_url,
      schedule_url = excluded.schedule_url,
      last_verified_at = excluded.last_verified_at
  `);

  for (const t of items) {
    upsert.run(
      t.slug,
      t.name,
      t.host_name,
      t.host_club_slug,
      t.venue_name,
      t.city,
      t.region,
      t.state,
      t.is_starfire,
      t.start_date,
      t.end_date,
      t.date_confidence,
      t.age_groups,
      t.genders,
      t.level,
      t.sanctioning,
      t.summary,
      t.website_url,
      t.schedule_url,
      VERIFIED_AT
    );
  }

  seeded = true;
  return items.length;
}

export function getAllTournaments(): TournamentRow[] {
  ensureTournamentsSeeded();
  const db = getDb();
  return db
    .prepare("SELECT * FROM tournaments ORDER BY start_date ASC, name ASC")
    .all()
    .map((r) => plain<TournamentRow>(r));
}

export function getTournamentBySlug(slug: string): TournamentRow | null {
  ensureTournamentsSeeded();
  const db = getDb();
  const row = db.prepare("SELECT * FROM tournaments WHERE slug = ?").get(slug);
  return row ? plain<TournamentRow>(row) : null;
}

export function getStarfireHubData() {
  ensureTournamentsSeeded();
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);

  const tournaments = db
    .prepare("SELECT * FROM tournaments WHERE is_starfire = 1 ORDER BY start_date ASC")
    .all()
    .map((r) => plain<TournamentRow>(r));

  const baseMatchSql = `
    SELECT
      m.*,
      l.slug AS league_slug,
      l.short_name AS league_short_name,
      d.name AS division_name,
      hc.slug AS home_club_slug,
      ac.slug AS away_club_slug,
      hc.logo_url AS home_club_logo,
      ac.logo_url AS away_club_logo,
      hc.primary_color AS home_club_color,
      ac.primary_color AS away_club_color,
      ht.slug AS home_team_slug,
      at.slug AS away_team_slug,
      ht.rank AS home_rank,
      at.rank AS away_rank,
      CASE WHEN ht.id IS NOT NULL THEN ht.wins || '-' || ht.draws || '-' || ht.losses ELSE NULL END AS home_record,
      CASE WHEN at.id IS NOT NULL THEN at.wins || '-' || at.draws || '-' || at.losses ELSE NULL END AS away_record
    FROM matches m
    JOIN leagues l ON l.id = m.league_id
    JOIN divisions d ON d.id = m.division_id
    LEFT JOIN clubs hc ON hc.id = m.home_club_id
    LEFT JOIN clubs ac ON ac.id = m.away_club_id
    LEFT JOIN teams ht ON ht.id = m.home_team_id
    LEFT JOIN teams at ON at.id = m.away_team_id
    WHERE lower(COALESCE(m.venue_name, '')) LIKE '%starfire%'
  `;

  const upcomingMatches = db
    .prepare(`${baseMatchSql} AND m.status = 'scheduled' AND (m.local_date IS NULL OR m.local_date >= ?) ORDER BY COALESCE(m.local_date, '9999-12-31') ASC, m.local_time ASC LIMIT 24`)
    .all(today)
    .map((r) => plain<EnrichedMatch>(r));

  const recentResults = db
    .prepare(`${baseMatchSql} AND m.status = 'final' AND (m.local_date IS NULL OR m.local_date <= ?) ORDER BY m.local_date DESC, m.id DESC LIMIT 20`)
    .all(today)
    .map((r) => plain<EnrichedMatch>(r));

  const counts = db
    .prepare(`SELECT COUNT(*) AS total FROM matches WHERE lower(COALESCE(venue_name, '')) LIKE '%starfire%'`)
    .get() as unknown as { total: number };

  return {
    tournaments,
    upcomingTournaments: tournaments.filter((t) => t.end_date >= today),
    upcomingMatches,
    recentResults,
    totalTrackedMatches: Number(counts?.total || 0),
  };
}
