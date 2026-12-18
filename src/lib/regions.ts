export interface SoccerRegionHub {
  slug: string;
  name: string;
  shortName: string;
  citiesLabel: string;
  cities: string[];
  matchRegions: string[];
  headline: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  parentNote: string;
}

export const SOCCER_REGIONS: SoccerRegionHub[] = [
  {
    slug: "eastside",
    name: "Eastside (Bellevue, Redmond, Kirkland & Issaquah)",
    shortName: "Eastside",
    citiesLabel: "Bellevue · Redmond · Kirkland · Issaquah · Sammamish · Woodinville",
    cities: ["Bellevue", "Redmond", "Kirkland", "Issaquah", "Sammamish", "Woodinville"],
    matchRegions: ["Eastside"],
    headline: "Eastside Washington Youth Soccer Hub",
    seoTitle: "Eastside Youth Soccer Clubs, Venues & Tournaments (Bellevue, Redmond, Issaquah)",
    seoDescription:
      "Complete 2026–27 Eastside WA youth soccer guide for Bellevue, Redmond, Kirkland, Issaquah & Sammamish: Crossfire Premier, Eastside FC, Bellevue United, Marymoor Park, 60 Acres, Preston Fields, schedules & tryouts.",
    intro:
      "The Eastside is one of the deepest competitive youth soccer corridors in the Pacific Northwest, anchored by Crossfire Premier (Redmond), Eastside FC (Preston/Issaquah), and local select clubs across MLS NEXT, ECNL, ECNL RL, RCL, and WPL.",
    parentNote:
      "Most Eastside matchdays rotate through Marymoor Park (Redmond), 60 Acres Park (Redmond), and Preston Athletic Fields (I-90 Exit 22). Arrive 25–35 minutes early for Saturday morning turf waves and keep a $1 King County Parks parking pass handy for Marymoor.",
  },
  {
    slug: "seattle",
    name: "Seattle & South King County (Seattle, Tukwila & Shoreline)",
    shortName: "Seattle & South King",
    citiesLabel: "Seattle · Shoreline · Tukwila · Burien · Renton · Kent",
    cities: ["Seattle", "Shoreline", "Tukwila", "Burien", "Renton", "Kent"],
    matchRegions: ["Greater Seattle", "South King County"],
    headline: "Seattle & South King County Youth Soccer Hub",
    seoTitle: "Seattle & Tukwila Youth Soccer Clubs, Starfire Tournaments & Field Guides",
    seoDescription:
      "2026–27 Seattle & South King County youth soccer hub: Seattle United, PacNW SC, Sounders FC Academy, Highline Premier, Starfire Sports tournaments, Magnuson & Interbay field guides, standings & tryouts.",
    intro:
      "Seattle and South King County form the tournament and academy heartbeat of Washington soccer — home to Seattle United, PacNW SC, Highline Premier, Sounders FC Academy, and Tukwila's 12-field Starfire Sports Complex.",
    parentNote:
      "Starfire Sports hosts the majority of Washington's winter classics and WYS State Cup weekends. Budget $5–$10 for major-event parking and plan 35–45 minutes before kickoff on tournament Saturdays.",
  },
  {
    slug: "north-sound",
    name: "North Sound (Everett, Snohomish, Lynnwood & Bellingham)",
    shortName: "North Sound",
    citiesLabel: "Everett · Snohomish · Lynnwood · Edmonds · Bellingham · Mount Vernon",
    cities: ["Everett", "Snohomish", "Lynnwood", "Edmonds", "Bellingham", "Mount Vernon"],
    matchRegions: ["North Sound"],
    headline: "North Sound Youth Soccer Hub",
    seoTitle: "North Sound Youth Soccer Clubs, Fields & Tournaments (Everett, Snohomish, Bellingham)",
    seoDescription:
      "2026–27 North Sound youth soccer directory for Snohomish County & Whatcom County: Washington Rush, Snohomish United, NW United, Whatcom FC Rangers, Kasch Park, Stocker Fields, schedules & tryouts.",
    intro:
      "From Lynnwood and Everett north to Mount Vernon and Bellingham, North Sound clubs field competitive RCL, ECNL RL, and WPL teams with strong community roots and all-weather turf complexes along the I-5 corridor.",
    parentNote:
      "I-5 northbound/southbound backups near Everett and Marysville can add 20+ minutes on Saturday mornings. Stocker Fields (Snohomish) and Kasch Park (Everett) are the primary tournament hubs.",
  },
  {
    slug: "south-sound",
    name: "South Sound & Peninsula (Tacoma, Puyallup, Gig Harbor & Olympia)",
    shortName: "South Sound",
    citiesLabel: "Tacoma · Puyallup · Federal Way · Gig Harbor · Olympia · Lacey · Kitsap",
    cities: ["Tacoma", "Puyallup", "Federal Way", "Gig Harbor", "Olympia", "Lacey", "Bremerton"],
    matchRegions: ["South Sound", "Peninsula", "Peninsula / South Sound"],
    headline: "South Sound & Kitsap Peninsula Youth Soccer Hub",
    seoTitle: "South Sound Youth Soccer Clubs, Complexes & Tournaments (Tacoma, Puyallup, Olympia)",
    seoDescription:
      "2026–27 South Sound & Peninsula youth soccer guide: Washington Premier FC, Blackhills FC, Harbor Premier, Tacoma Defiance/Nortac, WPFC Puyallup Complex, RAC Lacey, schedules & tryouts.",
    intro:
      "South Sound and the Kitsap Peninsula anchor Washington's southern Puget Sound pyramid, featuring Washington Premier FC's 39-acre Puyallup complex, Blackhills FC in Thurston County, and Harbor Premier on the Gig Harbor peninsula.",
    parentNote:
      "WPFC Complex (Puyallup) and Regional Athletic Complex (Lacey) both handle heavy Saturday wave turnover — expect a 5–10 minute exit queue right after noon and 2 PM matches.",
  },
  {
    slug: "eastern-wa",
    name: "Spokane & Eastern Washington",
    shortName: "Spokane / Eastern WA",
    citiesLabel: "Spokane · Spokane Valley · Cheney · Liberty Lake · Coeur d'Alene Corridor",
    cities: ["Spokane", "Spokane Valley", "Cheney", "Liberty Lake"],
    matchRegions: ["Eastern WA"],
    headline: "Spokane & Eastern Washington Youth Soccer Hub",
    seoTitle: "Spokane & Eastern WA Youth Soccer Clubs, Fields & Tournaments (2026–27)",
    seoDescription:
      "2026–27 Spokane & Eastern Washington youth soccer hub: Spokane Sounders, Spokane Shadow, Plante's Ferry, Spokane Polo Fields, ECNL RL & RCL schedules, tryouts & regional tournaments.",
    intro:
      "Spokane and Eastern Washington bring together competitive ECNL RL, RCL, and WPL clubs that host major regional travel weekends at Plante's Ferry Sports Complex and the Spokane Polo Fields.",
    parentNote:
      "Check Open-Meteo smoke AQI forecasts in August–September and pack shade tents for summer showcases — Eastern WA complexes have minimal sideline tree cover.",
  },
  {
    slug: "central-wa",
    name: "Central Washington (Yakima, Tri-Cities & Wenatchee)",
    shortName: "Central WA",
    citiesLabel: "Yakima · Kennewick · Pasco · Richland · Wenatchee · Moses Lake",
    cities: ["Yakima", "Kennewick", "Pasco", "Richland", "Wenatchee"],
    matchRegions: ["Central WA"],
    headline: "Central Washington Youth Soccer Hub",
    seoTitle: "Central WA Youth Soccer Clubs, Sozo Complex & Tournaments (Yakima, Tri-Cities)",
    seoDescription:
      "2026–27 Central Washington youth soccer directory for Yakima, Tri-Cities & Wenatchee: Three Rivers SC, Yakima United, Sozo Sports Complex, RCL/MLS NEXT schedules, venues & tryouts.",
    intro:
      "Central Washington connects clubs across Yakima, Tri-Cities (Kennewick/Pasco/Richland), and Wenatchee — with Yakima's Sozo Sports Complex serving as a premier statewide crossover site between Western and Eastern WA.",
    parentNote:
      "Crossing Snoqualmie Pass (I-90) or White Pass in winter? Check WSDOT pass cameras the night before early-morning kickoffs, and watch wind/heat advisories at Sozo Sports in late spring.",
  },
  {
    slug: "sw-washington",
    name: "Vancouver & Southwest Washington",
    shortName: "SW Washington",
    citiesLabel: "Vancouver · Camas · Washougal · Battle Ground · Clark County",
    cities: ["Vancouver", "Camas", "Washougal", "Battle Ground"],
    matchRegions: ["SW Washington"],
    headline: "Vancouver & SW Washington Youth Soccer Hub",
    seoTitle: "Vancouver WA & Clark County Youth Soccer Clubs, Fields & Tournaments",
    seoDescription:
      "2026–27 Southwest Washington youth soccer hub for Vancouver & Clark County: Washington Timbers FC, Harmony Sports Complex, ECNL/RCL schedules, standings, tournaments & tryouts.",
    intro:
      "Southwest Washington (Vancouver and Clark County) bridges the Washington and Portland metro youth soccer ecosystems, anchored by Washington Timbers FC and the 18-field Harmony Sports Complex.",
    parentNote:
      "Harmony Sports Complex in Vancouver hosts large multi-state tournaments across both turf and grass fields — check field assignments ahead of time since parking lots are split across the complex.",
  },
];

export function getRegionBySlug(slug: string): SoccerRegionHub | null {
  return SOCCER_REGIONS.find((r) => r.slug === slug) ?? null;
}
