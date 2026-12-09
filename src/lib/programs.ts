export interface EliteProgramDef {
  slug: string;
  name: string;
  shortName: string;
  sanctioning: string;
  accent: "emerald" | "violet";
  tagline: string;
  cadence: string;
  ageMatrix: string;
  tryoutWindow: string;
  regionalEvents: string;
  highlights: string[];
  officialUrl: string;
  secondaryUrl?: { label: string; href: string };
}

export interface ShowcaseEventDef {
  slug: string;
  name: string;
  program: "epd" | "wpl-academy" | "mls-next" | "ecnl";
  programLabel: string;
  startDate: string;
  endDate: string;
  dateConfidence: "confirmed" | "typical_window";
  venue: string;
  city: string;
  state: string;
  inWashington?: boolean;
  ages: string;
  summary: string;
  officialUrl: string;
}

export const ELITE_PROGRAMS: EliteProgramDef[] = [
  {
    slug: "wys-epd",
    name: "Washington Youth Soccer EPD",
    shortName: "WYS EPD (ODP)",
    sanctioning: "US Youth Soccer (USYS) · Olympic Development Program",
    accent: "emerald",
    tagline:
      "Washington's official state-level Olympic Development Program (ODP) — supplemental monthly training pools and state selection teams competing at the USYS ODP Far West Championships.",
    cadence: "Monthly supplemental training (~1x/mo, Sep–May) + I-5 Scrimmages",
    ageMatrix: "Calendar birth years (2009–2015 pools + 2016 dev cycle)",
    tryoutWindow: "August annually (open state pool trials across WA)",
    regionalEvents: "USYS ODP Far West Championships (Mesa, AZ · Jan) & Spring Showcases",
    highlights: [
      "Players remain with their home club full-time — EPD runs on top of RCL, ECNL, or WPL schedules.",
      "Operates on a calendar-year birth-year structure (unlike standard club soccer's school-year Aug 1–Jul 31 matrix).",
      "Top pool performers earn invitations to USYS West Region ID camps and national ODP pools.",
    ],
    officialUrl: "https://washingtonyouthsoccer.org/elite-player-development/epd-camp/",
    secondaryUrl: { label: "WYS Main Hub", href: "https://washingtonyouthsoccer.org/" },
  },
  {
    slug: "wpl-academy",
    name: "WPL Academy & US Club id2 / PDP",
    shortName: "WPL Academy",
    sanctioning: "US Club Soccer · Washington Premier League",
    accent: "violet",
    tagline:
      "Supplemental elite training, regional travel squads, and the official Northwest scouting pipeline into US Club Soccer's Player Development Program (PDP) and national id2 Player Camps.",
    cadence: "Monthly / seasonal supplemental training cycles + West Coast showcases",
    ageMatrix: "Multi-age competitive pools (U12–U19) + id2 target birth years",
    tryoutWindow: "Club DOC recommendations, WPL/NPL scouting & seasonal ID sessions",
    regionalEvents: "US Club Soccer Northwest PDP / id2 Selection Events & National Showcases",
    highlights: [
      "Built as a supplemental college-prep & high-level competition platform alongside club soccer (evolved from WA Surf/WPL elite ID pathways).",
      "Direct scouting funnel into US Club Soccer's fully-funded national id2 Player Camps staffed by U.S. National Team and pro/college scouts.",
      "High visibility for players across WPL, NPL, and US Club Soccer member clubs throughout Washington.",
    ],
    officialUrl: "https://www.wplacademy.com/",
    secondaryUrl: { label: "WPL League Site", href: "https://wpl-soccer.com/" },
  },
];

export const SHOWCASE_EVENTS_2026_27: ShowcaseEventDef[] = [
  {
    slug: "mls-next-fest-2026",
    name: "MLS NEXT Fest",
    program: "mls-next",
    programLabel: "MLS NEXT",
    startDate: "2026-12-02",
    endDate: "2026-12-13",
    dateConfidence: "confirmed",
    venue: "Arizona Athletic Grounds & RedMountain Park",
    city: "Mesa",
    state: "AZ",
    ages: "U13–U19 Boys",
    summary:
      "North America's premier winter boys youth soccer showcase featuring 1,000+ MLS NEXT Pro Pathway and Academy Division teams — including Washington's Sounders FC, Atletico FC, Seattle Celtic, WA Rush, Sound FC, Sozo FC, Mt. Rainier FC, and Surf squads.",
    officialUrl: "https://www.mlssoccer.com/mlsnext/",
  },
  {
    slug: "wys-epd-december-training-2026",
    name: "WYS EPD Winter Pool Training Session",
    program: "epd",
    programLabel: "WYS EPD",
    startDate: "2026-12-13",
    endDate: "2026-12-13",
    dateConfidence: "confirmed",
    venue: "Puget Sound Regional Turf Sites",
    city: "Tukwila / Puget Sound",
    state: "WA",
    inWashington: true,
    ages: "2009–2016 Birth Years",
    summary:
      "Final pre-championship monthly pool training and I-5 scrimmage prep before Washington's EPD travel squads depart for the Far West Championships in Mesa.",
    officialUrl: "https://washingtonyouthsoccer.org/elite-player-development/epd-camp/",
  },
  {
    slug: "usys-odp-far-west-championships-2027",
    name: "USYS ODP Far West Championships",
    program: "epd",
    programLabel: "WYS EPD / ODP",
    startDate: "2027-01-08",
    endDate: "2027-01-11",
    dateConfidence: "confirmed",
    venue: "Arizona Athletic Grounds",
    city: "Mesa",
    state: "AZ",
    ages: "U12–U17 Boys & Girls",
    summary:
      "Flagship 4-day West Region state-vs-state championship where Washington EPD selection teams face Cal South, Cal North, Oregon, Utah, Colorado, Arizona, and Nevada in front of regional & national scouts.",
    officialUrl: "https://washingtonyouthsoccer.org/elite-player-development/epd-camp/",
  },
  {
    slug: "ecnl-boys-las-vegas-2027",
    name: "ECNL Boys Las Vegas National Event",
    program: "ecnl",
    programLabel: "ECNL Boys",
    startDate: "2027-01-22",
    endDate: "2027-01-24",
    dateConfidence: "confirmed",
    venue: "Kellogg Zaher Sports Complex",
    city: "Las Vegas",
    state: "NV",
    ages: "U16–U19 Boys",
    summary:
      "Major winter college recruiting showcase for ECNL Boys Northwest clubs including Crossfire Premier, Eastside FC, PacNW SC, Seattle United, and Washington Premier FC.",
    officialUrl: "https://theecnl.com/",
  },
  {
    slug: "generation-adidas-cup-2027",
    name: "Generation adidas Cup",
    program: "mls-next",
    programLabel: "MLS NEXT",
    startDate: "2027-03-25",
    endDate: "2027-04-02",
    dateConfidence: "confirmed",
    venue: "IMG Academy",
    city: "Bradenton",
    state: "FL",
    ages: "U15 & U17 MLS Academies",
    summary:
      "International youth championship featuring MLS academies (including Seattle Sounders FC Academy) competing against top international pro club academies.",
    officialUrl: "https://www.mlssoccer.com/mlsnext/",
  },
  {
    slug: "wpl-academy-pdp-id2-spring-2027",
    name: "WPL Academy / US Club Soccer Northwest PDP & id2 ID",
    program: "wpl-academy",
    programLabel: "WPL Academy",
    startDate: "2027-04-10",
    endDate: "2027-04-11",
    dateConfidence: "typical_window",
    venue: "Puget Sound Regional Complex",
    city: "Seattle / Tukwila",
    state: "WA",
    inWashington: true,
    ages: "Target Birth Years & U13–U18",
    summary:
      "Spring Northwest Player Development Program (PDP) and id2 identification sessions evaluating WPL and US Club Soccer standouts for national id2 camp invitations.",
    officialUrl: "https://www.wplacademy.com/",
  },
  {
    slug: "wys-epd-spring-showcases-2027",
    name: "WYS EPD Spring Showcases & Friendship Cups",
    program: "epd",
    programLabel: "WYS EPD",
    startDate: "2027-04-17",
    endDate: "2027-05-16",
    dateConfidence: "typical_window",
    venue: "Regional PNW & International Venues",
    city: "Pacific Northwest / Select Sites",
    state: "WA",
    inWashington: true,
    ages: "U12–U17 Boys & Girls",
    summary:
      "Post-championship spring training sessions, regional Friendship Cup fixtures, and select international showcase trips (such as IberCup) for EPD cohorts.",
    officialUrl: "https://washingtonyouthsoccer.org/elite-player-development/epd-camp/",
  },
  {
    slug: "mls-next-flex-2027",
    name: "MLS NEXT Flex",
    program: "mls-next",
    programLabel: "MLS NEXT",
    startDate: "2027-04-29",
    endDate: "2027-05-04",
    dateConfidence: "confirmed",
    venue: "Arthur M. Blank U.S. Soccer National Training Center",
    city: "Atlanta",
    state: "GA",
    ages: "U15–U19 Boys",
    summary:
      "High-stakes spring qualifier at U.S. Soccer's new National Training Center awarding automatic berths into the MLS NEXT Cup Playoffs.",
    officialUrl: "https://www.mlssoccer.com/mlsnext/",
  },
  {
    slug: "mls-next-cup-2027",
    name: "MLS NEXT Cup Playoffs & Showcase",
    program: "mls-next",
    programLabel: "MLS NEXT",
    startDate: "2027-06-05",
    endDate: "2027-06-13",
    dateConfidence: "confirmed",
    venue: "Voice of America Park, Warren County & TQL Stadium",
    city: "Cincinnati",
    state: "OH",
    ages: "U15–U19 Boys",
    summary:
      "National championship finale of the 2026–27 MLS NEXT season featuring single-elimination knockout brackets and college showcase matches.",
    officialUrl: "https://www.mlssoccer.com/mlsnext/",
  },
  {
    slug: "ecnl-boys-national-playoffs-seattle-2027",
    name: "ECNL Boys National Playoffs (Hosted in Seattle!)",
    program: "ecnl",
    programLabel: "ECNL Boys",
    startDate: "2027-06-25",
    endDate: "2027-07-02",
    dateConfidence: "confirmed",
    venue: "60 Acres Soccer Park & Greater Seattle Complexes",
    city: "Seattle / Redmond",
    state: "WA",
    inWashington: true,
    ages: "U13–U19 Boys",
    summary:
      "The entire nation's ECNL Boys National Playoffs come to Washington in June 2027 — top teams nationwide battling on Puget Sound turf and grass for national final berths.",
    officialUrl: "https://theecnl.com/",
  },
  {
    slug: "ecnl-girls-national-playoffs-2027",
    name: "ECNL Girls National Playoffs",
    program: "ecnl",
    programLabel: "ECNL Girls",
    startDate: "2027-06-25",
    endDate: "2027-07-02",
    dateConfidence: "confirmed",
    venue: "Surf Cup Sports Park & San Diego Venues",
    city: "San Diego",
    state: "CA",
    ages: "U13–U19 Girls",
    summary:
      "National postseason championships and college showcase for ECNL Girls Northwest qualifiers from Washington, Oregon, and across the U.S.",
    officialUrl: "https://theecnl.com/",
  },
  {
    slug: "wys-epd-tryouts-2027",
    name: "WYS EPD State Pool Tryouts (2027–28 Cycle)",
    program: "epd",
    programLabel: "WYS EPD",
    startDate: "2027-08-07",
    endDate: "2027-08-22",
    dateConfidence: "typical_window",
    venue: "Starfire Sports & Regional WA Sites",
    city: "Tukwila / Statewide",
    state: "WA",
    inWashington: true,
    ages: "U12–U17 Boys & Girls",
    summary:
      "Annual August open evaluation sessions selecting Washington's 2027–28 EPD training pools across Western, Central, and Eastern Washington.",
    officialUrl: "https://washingtonyouthsoccer.org/elite-player-development/epd-camp/",
  },
];

export const WA_PYRAMID_TIERS = [
  {
    tier: "Tier 1 · National Pro & Elite Club Platforms",
    accent: "emerald",
    items: [
      {
        name: "MLS NEXT (Pro Pathway & Academy Division)",
        scope: "Boys U13–U19 · National & PNW Divisions",
        desc: "MLS academies (Sounders FC) plus WA's top boys clubs across Pro Player Pathway and Academy Division tiers.",
        href: "/leagues?league=mls-next",
      },
      {
        name: "ECNL & ECNL Regional League (Northwest)",
        scope: "Boys & Girls U13–U19 · WA / OR / ID / UT",
        desc: "Premier college-recruiting national league featuring Crossfire, Eastside FC, PacNW, Seattle United, WPFC, WA Premier, and Snohomish.",
        href: "/leagues?league=ecnl",
      },
    ],
  },
  {
    tier: "Tier 2 · Washington Statewide Premier Leagues",
    accent: "cyan",
    items: [
      {
        name: "Regional Club League (RCL)",
        scope: "Boys & Girls U10–U19 · WYS / USYS",
        desc: "Washington Youth Soccer's flagship multi-division statewide league spanning D1–D5 across 20+ WA member clubs.",
        href: "/leagues?league=rcl",
      },
      {
        name: "Washington Premier League (WPL)",
        scope: "Boys & Girls U9–U19 · US Club Soccer",
        desc: "Statewide US Club Soccer league featuring Super League, Classic, and Copa brackets with direct NPL & Surf Cup pathways.",
        href: "/leagues?league=wpl",
      },
    ],
  },
  {
    tier: "Parallel · Supplemental State Selection & ID Programs",
    accent: "violet",
    items: [
      {
        name: "WYS EPD (Olympic Development Program)",
        scope: "Monthly Supplemental · Calendar Birth Years",
        desc: "Statewide player pools training ~1x/month alongside club play and representing Washington at the January ODP Far West Championships.",
        href: "#wys-epd",
      },
      {
        name: "WPL Academy & US Club id2 / PDP",
        scope: "Supplemental Elite ID · Regional & National",
        desc: "US Club Soccer's supplemental academy & scouting track feeding top WA players into regional PDP events and national id2 Player Camps.",
        href: "#wpl-academy",
      },
    ],
  },
];

export function getShowcaseEventBySlug(slug: string): ShowcaseEventDef | null {
  return SHOWCASE_EVENTS_2026_27.find((e) => e.slug === slug) || null;
}
