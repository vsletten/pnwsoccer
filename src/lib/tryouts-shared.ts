export interface TryoutVenueRef {
  name: string;
  city: string;
  lat: number;
  lng: number;
}

export type FeeModelType =
  | "all_inclusive"
  | "club_plus_team"
  | "tiered"
  | "academy_funded"
  | "check_club";

export interface ClubTryoutProfile {
  clubSlug: string;
  tryoutWindowLabel: string;
  tryoutWindowStart: string; // YYYY-MM-DD (used for .ics reminder & sorting)
  tryoutWindowEnd: string; // YYYY-MM-DD
  dateConfidence: "confirmed" | "typical_window";
  hasWinterHsWindow: boolean;
  tryoutFee: string;
  registrationPlatform: string;
  primaryVenues: TryoutVenueRef[];
  feeModel: FeeModelType;
  feeModelLabel: string;
  publishedFeeRange: string | null;
  feeNotes: string;
  financialAidAvailable: boolean;
  additionalPlatforms: string[];
  officialTryoutUrl: string;
  officialCoachesUrl: string;
  officialFeesUrl: string;
  officialFinancialAidUrl: string | null;
  tryoutNotes: string;
  lastVerifiedAt: string;
}

export interface LiveTeamSnippet {
  id: number;
  slug: string;
  name: string;
  age_group: string;
  gender: string;
  league_slug: string;
  league_short_name: string;
  division_name: string;
  gp: number;
  wins: number;
  draws: number;
  losses: number;
  ppm: number;
  rank: number | null;
}

export interface TryoutClubEntry {
  clubSlug: string;
  clubName: string;
  shortName: string;
  city: string;
  region: string;
  state: string;
  logoUrl: string | null;
  primaryColor: string;
  website: string | null;
  // Live database aggregates
  liveTeamCount: number;
  liveLeagues: string[];
  liveLeagueSlugs: string[];
  liveAgeGroups: string[];
  liveGenders: string[];
  liveTotalWins: number;
  liveTotalDraws: number;
  liveTotalLosses: number;
  liveAvgPpm: number;
  liveTeams: LiveTeamSnippet[];
  // Curated factual tryout metadata
  profile: ClubTryoutProfile;
}

export interface CommuteArea {
  id: string;
  label: string;
  region: string;
  lat: number;
  lng: number;
}

export const PNW_COMMUTE_AREAS: CommuteArea[] = [
  { id: "north-seattle", label: "North Seattle / Ballard / Greenwood", region: "Greater Seattle", lat: 47.6805, lng: -122.3563 },
  { id: "central-seattle", label: "Central Seattle / Capitol Hill / Madrona", region: "Greater Seattle", lat: 47.6145, lng: -122.3105 },
  { id: "west-seattle", label: "West Seattle / Burien / White Center", region: "South King County", lat: 47.5262, lng: -122.3627 },
  { id: "bellevue", label: "Bellevue / Mercer Island", region: "Eastside", lat: 47.6101, lng: -122.2015 },
  { id: "redmond-kirkland", label: "Redmond / Kirkland / Woodinville", region: "Eastside", lat: 47.674, lng: -122.1215 },
  { id: "issaquah-sammamish", label: "Issaquah / Sammamish", region: "Eastside", lat: 47.5582, lng: -122.0354 },
  { id: "snoqualmie-valley", label: "Snoqualmie / North Bend / Duvall", region: "Eastside", lat: 47.5287, lng: -121.8254 },
  { id: "shoreline-edmonds", label: "Shoreline / Edmonds / Lynnwood", region: "North Sound", lat: 47.7854, lng: -122.3458 },
  { id: "everett-mill-creek", label: "Everett / Mill Creek / Mukilteo", region: "North Sound", lat: 47.9079, lng: -122.2285 },
  { id: "snohomish-lake-stevens", label: "Snohomish / Lake Stevens / Monroe", region: "North Sound", lat: 47.9129, lng: -122.0982 },
  { id: "skagit", label: "Burlington / Mount Vernon / Anacortes", region: "North Sound", lat: 48.445, lng: -122.3342 },
  { id: "bellingham", label: "Bellingham / Whatcom County", region: "North Sound", lat: 48.7519, lng: -122.4787 },
  { id: "renton-tukwila", label: "Renton / Tukwila / Newcastle", region: "South King County", lat: 47.4829, lng: -122.2171 },
  { id: "kent-maple-valley", label: "Kent / Maple Valley / Covington", region: "South King County", lat: 47.3765, lng: -122.0985 },
  { id: "federal-way-auburn", label: "Federal Way / Auburn", region: "South King County", lat: 47.3223, lng: -122.3126 },
  { id: "tacoma-university-place", label: "Tacoma / University Place / Lakewood", region: "South Sound", lat: 47.2529, lng: -122.4443 },
  { id: "puyallup-bonney-lake", label: "Puyallup / Sumner / Bonney Lake", region: "South Sound", lat: 47.1854, lng: -122.2929 },
  { id: "gig-harbor", label: "Gig Harbor / Key Peninsula", region: "Peninsula / South Sound", lat: 47.3293, lng: -122.5801 },
  { id: "kitsap", label: "Silverdale / Bremerton / Poulsbo", region: "Peninsula", lat: 47.6445, lng: -122.6951 },
  { id: "olympia-lacey", label: "Olympia / Lacey / Tumwater", region: "South Sound", lat: 47.0379, lng: -122.9007 },
  { id: "vancouver-camas", label: "Vancouver / Camas / Washougal", region: "SW Washington", lat: 45.6387, lng: -122.6615 },
  { id: "yakima", label: "Yakima / Selah", region: "Central WA", lat: 46.6021, lng: -120.5059 },
  { id: "wenatchee", label: "Wenatchee / East Wenatchee", region: "Central WA", lat: 47.4235, lng: -120.3103 },
  { id: "tri-cities", label: "Tri-Cities (Kennewick / Richland / Pasco)", region: "Eastern WA", lat: 46.2112, lng: -119.1372 },
  { id: "spokane", label: "Spokane / Spokane Valley", region: "Eastern WA", lat: 47.6588, lng: -117.426 },
];

export function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestVenueDistance(
  area: CommuteArea,
  venues: TryoutVenueRef[]
): { miles: number; venueName: string } | null {
  if (!venues || venues.length === 0) return null;
  let best = { miles: Infinity, venueName: venues[0].name };
  for (const v of venues) {
    const miles = haversineMiles(area.lat, area.lng, v.lat, v.lng);
    if (miles < best.miles) {
      best = { miles, venueName: v.name };
    }
  }
  return Number.isFinite(best.miles) ? best : null;
}

export interface AgeGroupCalculation {
  seasonLabel: string;
  uAge: number;
  uLabel: string; // e.g. "U14"
  dbAgeGroups: string[]; // matching values in wa-soccer.db e.g. ["U18/19", "U19"]
  cutoffWindow: string; // e.g. "Aug 1, 2013 – Jul 31, 2014"
  typicalGrade: string;
  epdBirthYearPool: string;
  formatLabel: string; // 7v7, 9v9, 11v11
}

/**
 * Calculates the US Soccer / WYS school-year (Aug 1 – Jul 31) age group
 * for a given birth month (1–12), birth year, and seasonal year end (e.g. 2028 for 2027–28).
 */
export function calculateSchoolYearAgeGroup(
  birthMonth: number,
  birthYear: number,
  seasonEndYear: 2027 | 2028 = 2028
): AgeGroupCalculation {
  const uAge = birthMonth >= 8 ? seasonEndYear - birthYear - 1 : seasonEndYear - birthYear;
  const seasonLabel = `${seasonEndYear - 1}–${String(seasonEndYear).slice(2)}`;
  const windowStartYear = seasonEndYear - uAge - 1;
  const windowEndYear = seasonEndYear - uAge;
  const cutoffWindow = `Aug 1, ${windowStartYear} – Jul 31, ${windowEndYear}`;

  const uLabel = uAge >= 18 ? "U18/19" : `U${uAge}`;
  const dbAgeGroups =
    uAge >= 18 ? ["U18/19", "U19"] : uAge >= 12 ? [`U${uAge}`] : [];

  const gradeMap: Record<number, string> = {
    8: "2nd Grade",
    9: "3rd Grade",
    10: "4th Grade",
    11: "5th Grade",
    12: "6th Grade",
    13: "7th Grade",
    14: "8th Grade",
    15: "9th Grade (Freshman)",
    16: "10th Grade (Sophomore)",
    17: "11th Grade (Junior)",
    18: "12th Grade (Senior)",
    19: "12th Grade / Post-HS",
  };

  const formatLabel =
    uAge <= 10 ? "7v7 Small-Sided" : uAge <= 12 ? "9v9 Transition" : "11v11 Full-Field";

  return {
    seasonLabel,
    uAge,
    uLabel,
    dbAgeGroups,
    cutoffWindow,
    typicalGrade: gradeMap[uAge] || (uAge < 8 ? "Early Elementary" : "High School / U19"),
    epdBirthYearPool: `${birthYear} Birth-Year Pool`,
    formatLabel,
  };
}

export function teamMatchesAgeFilter(teamAge: string, selectedAge: string): boolean {
  if (!selectedAge || selectedAge === "all") return true;
  if (selectedAge === "U18/19") {
    return teamAge === "U18/19" || teamAge === "U19" || teamAge === "U18";
  }
  return teamAge === selectedAge;
}

// === PREFERENCE-BASED PARENT DECISION GUIDE DATA ===

export interface ParentPriorityDef {
  id: string;
  shortTitle: string;
  wantStatement: string;
  tagline: string;
  accent: "emerald" | "cyan" | "amber" | "violet" | "rose" | "sky";
  lookFor: string[];
  askClub: string[];
  watchOutFor: string[];
  relevantFilters?: {
    hint: string;
  };
}

export const PARENT_PRIORITIES: ParentPriorityDef[] = [
  {
    id: "development-playing-time",
    shortTitle: "Development & Playing Time",
    wantStatement: "If you want maximum ball touches, coaching quality, and meaningful game minutes",
    tagline: "Prioritizing long-term skill growth over chasing a top-team bench spot.",
    accent: "emerald",
    lookFor: [
      "A clear multi-team ladder in your kid's age group (e.g., ECNL / RCL D1 / RCL D2 / D3) so they compete at the right level rather than sitting on a roster bubble.",
      "Licensed coaches assigned across 2nd and 3rd teams — not only the top national-platform squad.",
      "Clubs that publish their coaching assignments before tryouts so you know who will actually lead your child's team.",
      "Structured guest-playing or mid-season training-up opportunities between internal club tiers.",
    ],
    askClub: [
      "Who is the exact head coach assigned to the 1st, 2nd, and 3rd teams in this age group, and how long have they been with the club?",
      "What is your club's playing-time philosophy at this age group (especially for U10–U14 vs. U15+)?",
      "How does player movement work if a player develops rapidly mid-season — can they train up or guest-play?",
      "What is the target roster size for this format (e.g., 12–13 for 9v9, 16–18 for 11v11)?",
    ],
    watchOutFor: [
      "Oversized rosters (e.g., 20–22 players for a single 11v11 team) that leave bottom-third players with under 15 minutes a match.",
      "Vague answers like 'we haven't assigned coaches for the second team yet' when asking who will coach your child.",
    ],
    relevantFilters: {
      hint: "In the Club Comparison tool, check how many teams each club fields in your exact age/gender bracket.",
    },
  },
  {
    id: "college-recruiting",
    shortTitle: "College Recruiting & National Exposure",
    wantStatement: "If your player is aiming for college soccer or national-level competition",
    tagline: "Navigating ECNL, MLS NEXT, Girls Academy, showcases, and film support.",
    accent: "cyan",
    lookFor: [
      "Direct access to national showcase platforms (ECNL, MLS NEXT, Girls Academy, or ECNL Regional League) at U15–U19.",
      "Dedicated College Placement Director or structured recruiting workshops starting sophomore year.",
      "Game video capture (Veo / Trace / Hudl) included in club dues or coordinated cleanly at the team level.",
      "Track record of players placing across all college divisions (D1, D2, D3, NAIA, NWAC) — not just a single headline D1 commit.",
    ],
    askClub: [
      "Which out-of-state showcases does this team attend annually (e.g., Las Vegas, Phoenix, San Diego, national playoffs), and what is the typical family travel budget?",
      "Is game film (Veo/Trace) included in club dues, or paid separately by the team?",
      "What hands-on recruiting support does the club provide — highlight review, coach outreach emails, college ID guidance?",
      "Does your club's league platform allow playing WIAA high school soccer, or does it require opting out?",
    ],
    watchOutFor: [
      "Assuming a club's national badge automatically guarantees recruiting — college coaches recruit players who play meaningful minutes and proactively send film, regardless of tier.",
      "Unbudgeted showcase travel costs (flights, hotels, coach travel split) that can add $2,500–$5,000+ per year on top of base dues.",
    ],
  },
  {
    id: "commute-multisport",
    shortTitle: "Commute, Balance & Multi-Sport",
    wantStatement: "If you want manageable weeknight driving and room for school or other sports",
    tagline: "Protecting family sanity in Puget Sound traffic and supporting multi-sport athletes.",
    accent: "amber",
    lookFor: [
      "Primary weeknight training complexes within 15–25 minutes of home or school (remember 5:00 PM I-5, I-405, and SR-520 traffic!).",
      "Lit all-weather turf training fields so winter PNW rain doesn't push practices to distant last-minute backups.",
      "2x/week training options (common in RCL/Select tiers) vs. mandatory 3–4x/week loads.",
      "Explicit written club support for multi-sport athletes at U9–U14.",
    ],
    askClub: [
      "Which exact fields and days/times did this age group train on last fall AND last winter?",
      "How many practices per week are expected, and what is the policy if a player misses a session for basketball, track, swim, or school band?",
      "How far do regular-season league away games typically travel (Puget Sound only vs. Spokane, Tri-Cities, Oregon, or flights)?",
      "Are there carpool groups or regional training pods for families coming from nearby neighborhoods?",
    ],
    watchOutFor: [
      "Clubs whose tryouts happen at a convenient flagship complex, while regular Tuesday/Thursday winter practices actually move 35 minutes away.",
      "Informal penalties (benching) for missing a practice for another sport even when the website says 'multi-sport friendly.'",
    ],
    relevantFilters: {
      hint: "Use the 'Your Area / City' commute selector in the Tryout Hub and Comparison Tool to compare field proximity.",
    },
  },
  {
    id: "budget-transparency",
    shortTitle: "Budget & All-In Cost Clarity",
    wantStatement: "If you want zero surprise bills and clear financial aid timelines",
    tagline: "Comparing all-inclusive dues against base-fee + team-treasurer models.",
    accent: "violet",
    lookFor: [
      "Published fee schedules showing base dues, payment plan installments, and whether local tournaments are bundled.",
      "All-inclusive club models (which bundle field rentals, refs, coaching, and 2–3 tournaments) vs. lower base fees that add team-level assessments later.",
      "Multi-year uniform kit cycles (typically 2-year cycles) so you aren't buying a $350+ kit every single spring.",
      "Clear 501(c)(3) financial aid / scholarship application windows and transparent eligibility criteria.",
    ],
    askClub: [
      "What was the TRUE all-in cost for a family on this exact team last year — including club dues, team tournament fees, coach travel split, uniforms, and winter turf/futsal?",
      "If we apply for financial aid, when will we know our award amount relative to the 24–48 hour offer acceptance deadline and non-refundable deposit?",
      "Are there mandatory volunteer hours, fundraising minimums, or buyout fees per family?",
      "What is the club's refund or injury-credit policy if a player suffers a season-ending injury?",
    ],
    watchOutFor: [
      "Comparing only the 'headline registration fee' — a $1,800 base club fee + $1,400 in team dues/tournaments/coach travel costs more than a $2,800 all-inclusive club.",
      "Non-refundable $300–$600 commitment deposits due within 48 hours of tryouts before financial aid or team tournament budgets are disclosed.",
    ],
  },
  {
    id: "high-school-compatibility",
    shortTitle: "High School Soccer (U15–U19)",
    wantStatement: "If playing WIAA high school soccer matters to your teen",
    tagline: "Understanding Washington's Fall Girls / Spring Boys WIAA calendar rules.",
    accent: "rose",
    lookFor: [
      "Clubs competing in RCL, WPL, ECNL, ECNL RL, or Girls Academy — all of which pause or structure their WA schedules around WIAA high school seasons (Fall for Girls, Spring for Boys).",
      "Winter tryout windows specifically timed around high school schedules (many WA clubs hold February tryouts for HS-age boys/girls).",
      "Coaches who coordinate workload with high school seasons to prevent overuse injuries.",
    ],
    askClub: [
      "Can my player participate in WIAA high school soccer without losing their starting spot or roster standing?",
      "When does the club season pause and resume around WA Girls Fall HS (Aug–Nov) or Boys Spring HS (Feb–May)?",
      "For MLS NEXT clubs: is this team in the MLS NEXT Pro Pathway (restricts HS play) or the MLS NEXT Academy Division (check current WA HS policy)?",
      "Are club dues prorated or adjusted during the months when high school soccer is in session?",
    ],
    watchOutFor: [
      "Signing onto a full-year academy program without checking WIAA high school eligibility restrictions first.",
      "Missing earlier winter/February tryout windows that many WA clubs run specifically for U15–U19 high school brackets.",
    ],
  },
  {
    id: "culture-community",
    shortTitle: "Community, Friends & Sideline Culture",
    wantStatement: "If you want a positive sideline environment and lasting friend groups",
    tagline: "Keeping soccer joyful so your kid still loves the game at 16.",
    accent: "sky",
    lookFor: [
      "Strong local school-community roots where teammates attend nearby schools and stay together across multiple seasons.",
      "Visible sideline conduct standards for both coaches and parents (respecting youth referees, constructive touchline communication).",
      "Clear communication channels from club leadership (PlayMetrics/TeamSnap schedules posted well in advance).",
      "Low year-over-year coach and roster churn in your child's age bracket.",
    ],
    askClub: [
      "Roughly how many players from last year's team in this age group are returning?",
      "How does the club handle parent sideline behavior and coach feedback if a concern comes up mid-season?",
      "Can we observe a spring training session or a league match before tryouts to get a feel for the coach's communication style?",
      "How does the club communicate roster offers — and how do they support kids who aren't placed on their first-choice team?",
    ],
    watchOutFor: [
      "Joystick coaching (coaches screaming every pass from the sideline) during tryouts or games — watching one 20-minute match tells you more than any brochure.",
      "High-pressure recruiting pitches telling a 10-year-old that switching clubs is 'now or never.'",
    ],
  },
];

export interface AllInCostItem {
  id: string;
  category: string;
  label: string;
  typicalWaRange: string;
  oftenHidden: boolean;
  tip: string;
}

export const ALL_IN_COST_ITEMS: AllInCostItem[] = [
  {
    id: "tryout-fee",
    category: "Upfront",
    label: "Tryout Registration Fee",
    typicalWaRange: "$0 – $40",
    oftenHidden: false,
    tip: "Pre-register online before the deadline — walk-up fees are often $10–$15 higher.",
  },
  {
    id: "commitment-deposit",
    category: "Upfront",
    label: "Acceptance / Commitment Deposit",
    typicalWaRange: "$250 – $600 (non-refundable)",
    oftenHidden: false,
    tip: "Usually due within 24–48 hours of accepting a roster offer and credited toward annual dues.",
  },
  {
    id: "club-dues",
    category: "Core Annual",
    label: "Base Club Tuition / Annual Dues",
    typicalWaRange: "$1,250 – $3,600+",
    oftenHidden: false,
    tip: "Varies heavily by region and tier (Select/RCL vs. ECNL/GA/MLS NEXT). Most clubs offer 8–10 month payment plans.",
  },
  {
    id: "uniform-kit",
    category: "Gear",
    label: "Mandatory Uniform & Training Kit",
    typicalWaRange: "$200 – $450 (2-yr cycle)",
    oftenHidden: true,
    tip: "Ask if 2027–28 is a new uniform cycle year — kits (home/away jerseys, shorts, socks, warmups, bag) are almost always billed separately.",
  },
  {
    id: "team-tournament-dues",
    category: "Team-Level",
    label: "Team Dues & Extra Tournaments",
    typicalWaRange: "$150 – $900+",
    oftenHidden: true,
    tip: "Unless the club is all-inclusive, team treasurers collect separate funds for summer cups, State Cup extras, and team gear.",
  },
  {
    id: "coach-travel",
    category: "Travel",
    label: "Coach Travel & Per Diem Split",
    typicalWaRange: "$100 – $600+",
    oftenHidden: true,
    tip: "For out-of-area tournaments (Spokane, Oregon, Las Vegas, Phoenix), families typically split the coach's hotel, mileage/flight, and per diem.",
  },
  {
    id: "family-travel",
    category: "Travel",
    label: "Family Hotels, Gas & Flights",
    typicalWaRange: "$300 (local) – $4,000+ (national)",
    oftenHidden: true,
    tip: "Ask how many overnight trips are required for that specific team before accepting.",
  },
  {
    id: "winter-extras",
    category: "Seasonal",
    label: "Winter Futsal / Indoor / Film (Veo)",
    typicalWaRange: "$0 – $400",
    oftenHidden: true,
    tip: "Check whether winter training, goalkeeper clinics, and game video (Veo/Trace) are bundled into club dues.",
  },
  {
    id: "volunteer-processing",
    category: "Admin",
    label: "Volunteer Hours / Buyout & Card Fees",
    typicalWaRange: "0–10 hrs + ~2.7–3.5% CC fee",
    oftenHidden: true,
    tip: "Some clubs require volunteer shifts at their home tournament (or a buyout fee) and pass through card processing fees.",
  },
];

export interface TryoutTimelineStep {
  phase: string;
  timing: string;
  title: string;
  details: string;
}

export const TRYOUT_TIMELINE_STEPS: TryoutTimelineStep[] = [
  {
    phase: "Phase 1",
    timing: "Jan – Feb",
    title: "High School-Age (U15–U19) Tryouts & Spring Planning",
    details:
      "Several WA clubs hold earlier winter tryouts for HS-age brackets (especially Boys before spring WIAA soccer). Younger families should shortlist 2–3 clubs, attend open ID clinics, and verify their player's Aug 1–Jul 31 school-year U-group.",
  },
  {
    phase: "Phase 2",
    timing: "Mar – Mid Apr",
    title: "Pre-Registration & Coaching Slates Published",
    details:
      "Clubs publish coaching assignments, field locations, and fee schedules. Pre-register online early to avoid walk-up fees and confirm whether financial aid applications open before or right after tryouts.",
  },
  {
    phase: "Phase 3",
    timing: "Late Apr – May",
    title: "Main WA Competitive Tryout Window (U9–U14 & Open Slots)",
    details:
      "Most clubs run 2–3 evaluation nights per age group. Attend every session if possible — coaches evaluate work rate, coachability, and game decisions across multiple formats, not just one drill.",
  },
  {
    phase: "Phase 4",
    timing: "24–48 Hours Post-Tryout",
    title: "Roster Offers & Acceptance Window",
    details:
      "Offers typically arrive by email/PlayMetrics/TeamSnap within 24–48 hours, with a tight acceptance clock. Don't panic if you don't hear on Night 1 — rosters cascade as families accept or decline across clubs. Confirm coach, tier, and fee totals before paying the non-refundable deposit.",
  },
];
