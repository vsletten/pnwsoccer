import fs from "node:fs";
import path from "node:path";
import { getDb, type ClubRow } from "./db";
import type { ClubTryoutProfile, LiveTeamSnippet, TryoutClubEntry } from "./tryouts-shared";

const VERIFIED_DATE = "2026-12-10";

/**
 * Curated, strictly factual tryout & club-comparison metadata for WA clubs tracked in wa-soccer.db.
 * - Never editorializes or rates clubs/coaches.
 * - Links directly to official club websites for tryouts, coaching bios, and fee schedules.
 * - Optional local overrides can be dropped into data/tryouts-extra.json (array of Partial<ClubTryoutProfile> with clubSlug).
 */
export const WA_CLUB_TRYOUT_PROFILES: Record<string, ClubTryoutProfile> = {
  "crossfire-premier": {
    clubSlug: "crossfire-premier",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter/Spring (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "~$25 online pre-registration",
    registrationPlatform: "Club Portal / TeamSnap",
    primaryVenues: [
      { name: "60 Acres Park", city: "Redmond, WA", lat: 47.7056, lng: -122.1422 },
      { name: "Marymoor Park", city: "Redmond, WA", lat: 47.6634, lng: -122.1176 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered by Pathway (ECNL / RCL / Select)",
    publishedFeeRange: null,
    feeNotes:
      "Dues vary by tier (ECNL, ECNL RL, RCL, Select). Uniforms, out-of-area tournaments, and showcase travel are billed separately; 501(c)(3) financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL", "ECNL RL", "RCL", "Crossfire Select"],
    officialTryoutUrl: "https://crossfiresoccer.org/",
    officialCoachesUrl: "https://crossfiresoccer.org/",
    officialFeesUrl: "https://crossfiresoccer.org/",
    officialFinancialAidUrl: "https://crossfiresoccer.org/",
    tryoutNotes:
      "Redmond-based Eastside club fielding national ECNL (Boys & Girls), ECNL RL, and RCL pathways out of 60 Acres and Marymoor Park.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "eastside-fc": {
    clubSlug: "eastside-fc",
    tryoutWindowLabel: "Late Apr – May (Main) · Feb/Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "~$25 online pre-registration",
    registrationPlatform: "TeamSnap / PlayMetrics",
    primaryVenues: [
      { name: "Preston Athletic Fields", city: "Preston, WA", lat: 47.5236, lng: -121.9339 },
      { name: "Central Park", city: "Issaquah, WA", lat: 47.5515, lng: -122.0022 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Club Dues + Team Fees",
    publishedFeeRange: null,
    feeNotes:
      "Club dues cover professional coaching, Preston turf complex operations, league registration, and referees; uniforms and team-selected travel/tournaments are separate. Financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL", "ECNL RL", "RCL"],
    officialTryoutUrl: "https://www.eastsidefc.org",
    officialCoachesUrl: "https://www.eastsidefc.org",
    officialFeesUrl: "https://www.eastsidefc.org",
    officialFinancialAidUrl: "https://www.eastsidefc.org",
    tryoutNotes:
      "Issaquah/Preston club operating its own dedicated lit turf complex (Preston Athletic Fields). Offers typically sent within 24–48 hrs after final tryout session.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "seattle-united": {
    clubSlug: "seattle-united",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "~$25 online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Magnuson Park", city: "Seattle, WA", lat: 47.6797, lng: -122.2539 },
      { name: "Lower Woodland", city: "Seattle, WA", lat: 47.6694, lng: -122.3435 },
      { name: "Genesee Playfield", city: "Seattle, WA", lat: 47.5628, lng: -122.2784 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered by Program (ECNL / RCL / Copa)",
    publishedFeeRange: null,
    feeNotes:
      "Competitive arm of SYSA (501(c)(3)). Monthly payment plans available (online card processing fee applies); separate uniform kit and travel/tournament dues. Financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL", "ECNL RL", "RCL", "NPSL"],
    officialTryoutUrl: "https://www.seattleunited.com",
    officialCoachesUrl: "https://www.seattleunited.com",
    officialFeesUrl: "https://www.seattleunited.com",
    officialFinancialAidUrl: "https://www.seattleunited.com",
    tryoutNotes:
      "Seattle's official SYSA premier club fielding deep multi-team ladders across North, Central, and South Seattle turf playfields.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "pacnw-sc": {
    clubSlug: "pacnw-sc",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "~$25 online / $40 walk-up",
    registrationPlatform: "PlayMetrics",
    primaryVenues: [
      { name: "Starfire Sports Complex", city: "Tukwila, WA", lat: 47.4694, lng: -122.2481 },
      { name: "Celebration Park", city: "Federal Way, WA", lat: 47.3095, lng: -122.3204 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered (ECNL / ECNL RL / RCL / NPSL)",
    publishedFeeRange: "~$795 (Select/NPSL) to Premier/ECNL tiers",
    feeNotes:
      "Club fees cover professional coaching, Starfire/complex rentals, league & referee fees, and select local summer events; uniforms ordered via Soccer.com. Financial aid portal available.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL", "ECNL RL", "RCL", "NPSL"],
    officialTryoutUrl: "https://www.pacificnorthwestsoccerclub.org/",
    officialCoachesUrl: "https://www.pacificnorthwestsoccerclub.org/",
    officialFeesUrl: "https://www.pacificnorthwestsoccerclub.org/",
    officialFinancialAidUrl: "https://www.pacificnorthwestsoccerclub.org/",
    tryoutNotes:
      "Based at Starfire Sports Complex in Tukwila (with a Federal Way branch). Publishes coaching assignments by age group ahead of tryouts.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "washington-premier-fc": {
    clubSlug: "washington-premier-fc",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "~$25 online / $35 walk-up",
    registrationPlatform: "PlayMetrics",
    primaryVenues: [
      { name: "Washington Premier Complex", city: "Puyallup, WA", lat: 47.1844, lng: -122.3408 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Club Dues + Team Fees",
    publishedFeeRange: null,
    feeNotes:
      "Club dues cover coaching, Puyallup 39-acre complex maintenance, league registration, and referees; team tournament dues, coach travel, and Capelli kits are separate.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL", "ECNL RL", "RCL"],
    officialTryoutUrl: "https://www.washingtonpremierfc.com",
    officialCoachesUrl: "https://www.washingtonpremierfc.com",
    officialFeesUrl: "https://www.washingtonpremierfc.com",
    officialFinancialAidUrl: "https://www.washingtonpremierfc.com",
    tryoutNotes:
      "South Sound anchor club operating its own dedicated multi-field lit turf & grass complex in Puyallup, fielding ECNL, ECNL RL, and RCL teams.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "seattle-sounders-fc": {
    clubSlug: "seattle-sounders-fc",
    tryoutWindowLabel: "Year-Round Scouting & ID Invitations",
    tryoutWindowStart: "2027-03-01",
    tryoutWindowEnd: "2027-05-31",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "No cost (MLS Academy pathway)",
    registrationPlatform: "Sounders FC Academy Discovery / ID",
    primaryVenues: [
      { name: "Longacres (Sounders Performance Center)", city: "Renton, WA", lat: 47.4605, lng: -122.2415 },
      { name: "Starfire Sports Complex", city: "Tukwila, WA", lat: 47.4694, lng: -122.2481 },
    ],
    feeModel: "academy_funded",
    feeModelLabel: "Fully Funded MLS Pro Academy",
    publishedFeeRange: "$0 (fully funded for selected academy players)",
    feeNotes:
      "MLS Pro Player Pathway academy (Boys U15–U19) is fully funded by Seattle Sounders FC. Note: MLS NEXT Pro Pathway restricts WIAA high school soccer participation.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT Pro Pathway", "Generation adidas Cup"],
    officialTryoutUrl: "https://www.soundersfc.com/academy",
    officialCoachesUrl: "https://www.soundersfc.com/academy",
    officialFeesUrl: "https://www.soundersfc.com/academy",
    officialFinancialAidUrl: null,
    tryoutNotes:
      "Selective MLS academy operating through regional scouting, Discovery Program identification, and invitation-only evaluations rather than open public tryouts.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "seattle-celtic": {
    clubSlug: "seattle-celtic",
    tryoutWindowLabel: "Late Apr – May (Main) · Supplemental Year-Round",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Check Sprocket Sports portal",
    registrationPlatform: "Sprocket Sports",
    primaryVenues: [
      { name: "Magnuson Park", city: "Seattle, WA", lat: 47.6797, lng: -122.2539 },
      { name: "Interbay Athletic Complex", city: "Seattle, WA", lat: 47.6462, lng: -122.3788 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered (MLS NEXT / GA / Premier / Micro)",
    publishedFeeRange: null,
    feeNotes:
      "Spans introductory micro-academies through national Girls Academy (GA) and MLS NEXT Academy Division tracks. Supplemental evaluations available via club staff.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "Girls Academy (GA)", "WPL / PSPL"],
    officialTryoutUrl: "https://www.seattleceltic.com",
    officialCoachesUrl: "https://www.seattleceltic.com",
    officialFeesUrl: "https://www.seattleceltic.com",
    officialFinancialAidUrl: "https://www.seattleceltic.com",
    tryoutNotes:
      "Seattle club based heavily at Magnuson Park, fielding Boys MLS NEXT Academy Division, Girls Academy (GA), and WPL/PSPL teams.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "atletico-fc": {
    clubSlug: "atletico-fc",
    tryoutWindowLabel: "Spring Tryouts & ID Sessions (Apr – May)",
    tryoutWindowStart: "2027-04-20",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Check club registration portal",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Bellevue / Eastside Turf Fields", city: "Bellevue, WA", lat: 47.6101, lng: -122.2015 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered by Academy / Competitive Track",
    publishedFeeRange: null,
    feeNotes:
      "Check official Atletico FC site for current MLS NEXT Academy Division and competitive fee breakdowns, travel schedules, and financial aid.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "WPL"],
    officialTryoutUrl: "https://atleticofutbol.com/",
    officialCoachesUrl: "https://atleticofutbol.com/",
    officialFeesUrl: "https://atleticofutbol.com/",
    officialFinancialAidUrl: "https://atleticofutbol.com/",
    tryoutNotes:
      "Bellevue / Eastside club competing in MLS NEXT (Boys U13–U19) alongside regional competitive programs.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "washington-rush": {
    clubSlug: "washington-rush",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Online pre-registration via PlayMetrics",
    registrationPlatform: "PlayMetrics",
    primaryVenues: [
      { name: "Kasch Park", city: "Everett, WA", lat: 47.9219, lng: -122.2469 },
      { name: "Stocker Fields", city: "Snohomish, WA", lat: 47.9082, lng: -122.0942 },
    ],
    feeModel: "all_inclusive",
    feeModelLabel: "Streamlined Annual Dues + Uniform/Travel",
    publishedFeeRange: null,
    feeNotes:
      "Acceptance typically requires ~$300 initial down payment. Annual dues bundle coaching, league/ref fees, goalkeeper training, game film (Veo/Trace), and baseline local tournaments; uniforms & out-of-state travel extra.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "Girls Academy (GA)", "RCL", "National League"],
    officialTryoutUrl: "https://www.washingtonrush.com",
    officialCoachesUrl: "https://www.washingtonrush.com",
    officialFeesUrl: "https://www.washingtonrush.com",
    officialFinancialAidUrl: "https://www.washingtonrush.com",
    tryoutNotes:
      "North Sound flagship club (Everett / Snohomish County) fielding Boys MLS NEXT, Girls Academy (GA), and RCL tiers.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "snohomish-united": {
    clubSlug: "snohomish-united",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Stocker Fields", city: "Snohomish, WA", lat: 47.9082, lng: -122.0942 },
    ],
    feeModel: "all_inclusive",
    feeModelLabel: "All-Inclusive Club + Team Dues",
    publishedFeeRange: "~$1,650 (U8) · ~$2,700 (U9–U10) · ~$3,425 (U11–U19)",
    feeNotes:
      "All-inclusive model ($400 registration + 10 monthly payments). Uniform kit (~$420 on 2-yr cycle) and ECNL/RL league surcharge (~$100) separate; financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL RL", "RCL"],
    officialTryoutUrl: "https://www.snohomishunited.com",
    officialCoachesUrl: "https://www.snohomishunited.com",
    officialFeesUrl: "https://www.snohomishunited.com",
    officialFinancialAidUrl: "https://www.snohomishunited.com",
    tryoutNotes:
      "Snohomish-based club anchored at Stocker Fields, competing in ECNL Regional League and RCL with transparent all-inclusive tuition.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "sound-fc": {
    clubSlug: "sound-fc",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Free / low-cost online · $30 walk-up",
    registrationPlatform: "Club Portal / PlayMetrics",
    primaryVenues: [
      { name: "Stoddard / Meadowbrook & Edmonds Turf", city: "Edmonds / Shoreline, WA", lat: 47.7854, lng: -122.3458 },
      { name: "60 Acres Park", city: "Redmond, WA", lat: 47.7056, lng: -122.1422 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Club Dues + Team Tournament Fees",
    publishedFeeRange: null,
    feeNotes:
      "Club dues cover coaching, fields, league registration, and referees; team tournament fees and Adidas kits (Soccer.com) billed separately. Financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "Girls Academy (GA)", "RCL"],
    officialTryoutUrl: "https://soundfc.org/",
    officialCoachesUrl: "https://soundfc.org/",
    officialFeesUrl: "https://soundfc.org/",
    officialFinancialAidUrl: "https://soundfc.org/",
    tryoutNotes:
      "Serves South Snohomish County, Shoreline, Edmonds, and Woodinville across MLS NEXT, Girls Academy (GA), and RCL.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "northwest-united": {
    clubSlug: "northwest-united",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "TeamSnap / Club Portal",
    primaryVenues: [
      { name: "Skagit River Park", city: "Burlington, WA", lat: 48.4631, lng: -122.3237 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Club Dues (Installments) + Team Travel",
    publishedFeeRange: null,
    feeNotes:
      "Initial acceptance deposit plus monthly installment plans covering coaching, league fees, and Skagit River Park home fields; uniforms and extra tournament travel separate.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL RL", "RCL"],
    officialTryoutUrl: "https://www.nwunited.org/",
    officialCoachesUrl: "https://www.nwunited.org/",
    officialFeesUrl: "https://www.nwunited.org/",
    officialFinancialAidUrl: "https://www.nwunited.org/",
    tryoutNotes:
      "Skagit Valley competitive club based at Skagit River Park in Burlington, fielding ECNL RL and RCL teams.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "whatcom-fc-rangers": {
    clubSlug: "whatcom-fc-rangers",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Civic Field / Phillips 66 Complex", city: "Bellingham, WA", lat: 48.7519, lng: -122.4567 },
    ],
    feeModel: "all_inclusive",
    feeModelLabel: "Bundled Membership Fee",
    publishedFeeRange: "~$1,745 (U9–U10) · ~$1,945 (U11–U19)",
    feeNotes:
      "Bundled membership wraps training/game fields, referees, league entry, and baseline tournament registrations. Uniform kits (on buy years) and select coach travel are separate.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL RL", "RCL"],
    officialTryoutUrl: "https://whatcomfcrangers.org/",
    officialCoachesUrl: "https://whatcomfcrangers.org/",
    officialFeesUrl: "https://whatcomfcrangers.org/",
    officialFinancialAidUrl: "https://whatcomfcrangers.org/",
    tryoutNotes:
      "Bellingham & Whatcom County's premier RCL and ECNL RL club with straightforward bundled annual membership dues.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "valor-soccer": {
    clubSlug: "valor-soccer",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "$25 online / $35 walk-up",
    registrationPlatform: "PlayMetrics",
    primaryVenues: [
      { name: "Ravensdale Park", city: "Ravensdale, WA", lat: 47.3536, lng: -121.9772 },
      { name: "Wilson Playfields", city: "Kent, WA", lat: 47.3792, lng: -122.1704 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Annual Club Dues + Uniform & Volunteer Hrs",
    publishedFeeRange: "~$3,050/yr (incl. $400 acceptance deposit)",
    feeNotes:
      "Published competitive dues cover Elite/Premier/Select coaching, fields, and league fees. Capelli uniform kit (~$399 on odd-year cycles) and volunteer hours (~8 hrs) apply; financial aid open post-acceptance.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL RL", "RCL", "NPSL"],
    officialTryoutUrl: "https://www.valorsoccer.com",
    officialCoachesUrl: "https://www.valorsoccer.com",
    officialFeesUrl: "https://www.valorsoccer.com",
    officialFinancialAidUrl: "https://www.valorsoccer.com",
    tryoutNotes:
      "Serves Maple Valley, Covington, Kent, and Renton out of Ravensdale Park and Kent turf complexes across ECNL RL, RCL, and NPSL.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "highline-premier-fc": {
    clubSlug: "highline-premier-fc",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Starfire Sports Complex", city: "Tukwila, WA", lat: 47.4694, lng: -122.2481 },
      { name: "Valley Ridge / Highline Turf", city: "SeaTac / Burien, WA", lat: 47.4375, lng: -122.2995 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Published Club Tuition + Modest Team Fees",
    publishedFeeRange: "~$2,000 (U8–U10) · ~$2,975–$3,000 (U11–U19)",
    feeNotes:
      "Published 2026–27 tuition includes coaching and league operations; team treasurers typically collect $100–$350 for extra tournaments and team items. Financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["RCL", "WPL", "EA"],
    officialTryoutUrl: "https://www.highlinepremier.com/",
    officialCoachesUrl: "https://www.highlinepremier.com/",
    officialFeesUrl: "https://www.highlinepremier.com/",
    officialFinancialAidUrl: "https://www.highlinepremier.com/",
    tryoutNotes:
      "Serves Burien, West Seattle, SeaTac, Des Moines, and Normandy Park across RCL, WPL, and Elite Academy pathways.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "cascade-fc": {
    clubSlug: "cascade-fc",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal (SnVYSA)",
    primaryVenues: [
      { name: "Snoqualmie Community Park / Valley Fields", city: "Snoqualmie, WA", lat: 47.5396, lng: -121.8696 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Community Premier Dues + Team Events",
    publishedFeeRange: null,
    feeNotes:
      "Premier competitive branch of SnVYSA serving Snoqualmie, North Bend, Fall City, Carnation, and Duvall. Check official site for seasonal fee schedule and aid.",
    financialAidAvailable: true,
    additionalPlatforms: ["RCL", "NPSL"],
    officialTryoutUrl: "https://www.cascadefc.org/",
    officialCoachesUrl: "https://www.cascadefc.org/",
    officialFeesUrl: "https://www.cascadefc.org/",
    officialFinancialAidUrl: "https://www.cascadefc.org/",
    tryoutNotes:
      "Community-rooted Snoqualmie Valley club fielding RCL and NPSL teams with local Eastside valley training fields.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "harbor-premier": {
    clubSlug: "harbor-premier",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Sehmel Homestead Park", city: "Gig Harbor, WA", lat: 47.3492, lng: -122.6331 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Tiered Premier Dues + Team Tournaments",
    publishedFeeRange: "~$2,045 (U9–U10) scaling for older ages",
    feeNotes:
      "Covers coaching, Sehmel Homestead Park & Peninsula turf rentals, and league registration. Uniform kits ordered separately through Soccer.com; financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["RCL", "WYS Select"],
    officialTryoutUrl: "https://www.harborsoccerclub.com",
    officialCoachesUrl: "https://www.harborsoccerclub.com",
    officialFeesUrl: "https://www.harborsoccerclub.com",
    officialFinancialAidUrl: "https://www.harborsoccerclub.com",
    tryoutNotes:
      "Gig Harbor's premier pathway anchored at Sehmel Homestead Park, competing in Washington Youth Soccer's RCL.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "kitsap-alliance-fc": {
    clubSlug: "kitsap-alliance-fc",
    tryoutWindowLabel: "Feb (HS Boys) · Apr – May (Main)",
    tryoutWindowStart: "2027-04-20",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "PlayMetrics / Club Portal",
    primaryVenues: [
      { name: "Gordon Field / Kitsap Turf", city: "Bremerton / Silverdale, WA", lat: 47.6012, lng: -122.6656 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Published RCL Dues (10-Mo Plan) + Uniform",
    publishedFeeRange: "~$1,838 (7v7) · ~$2,400 (9v9) · ~$2,625 (11v11)",
    feeNotes:
      "Includes $250 non-refundable registration down payment + 10 monthly installments. Uniform kit (~$300 on buy years via Soccer.com) and extra tournaments separate; player grants available.",
    financialAidAvailable: true,
    additionalPlatforms: ["RCL"],
    officialTryoutUrl: "https://www.kitsapalliancefc.com/",
    officialCoachesUrl: "https://www.kitsapalliancefc.com/",
    officialFeesUrl: "https://www.kitsapalliancefc.com/",
    officialFinancialAidUrl: "https://www.kitsapalliancefc.com/",
    tryoutNotes:
      "Kitsap Peninsula's unified premier club serving Silverdale, Bremerton, Poulsbo, and Bainbridge with published 2026–27 fee schedules.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "blackhills-fc": {
    clubSlug: "blackhills-fc",
    tryoutWindowLabel: "Late Apr – May (Main) · Winter (HS)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Free (online pre-registration required)",
    registrationPlatform: "PlayMetrics",
    primaryVenues: [
      { name: "Regional Athletic Complex (RAC)", city: "Lacey, WA", lat: 47.0644, lng: -122.7611 },
    ],
    feeModel: "all_inclusive",
    feeModelLabel: "All-Inclusive Premier Model",
    publishedFeeRange: null,
    feeNotes:
      "All-inclusive model wraps field rentals, licensed coaches, referee fees, RCL registration, equipment, and 2–3 local tournaments. Uniform kit separate; financial aid opens post-tryouts.",
    financialAidAvailable: true,
    additionalPlatforms: ["RCL"],
    officialTryoutUrl: "https://www.blackhillsfc.org",
    officialCoachesUrl: "https://www.blackhillsfc.org",
    officialFeesUrl: "https://www.blackhillsfc.org",
    officialFinancialAidUrl: "https://www.blackhillsfc.org",
    tryoutNotes:
      "Olympia / Tumwater / Lacey premier club based at the Regional Athletic Complex (RAC) with free tryout registration and all-inclusive dues.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "mt-rainier-fc": {
    clubSlug: "mt-rainier-fc",
    tryoutWindowLabel: "Late Apr – May (Main) · Spring ID Sessions",
    tryoutWindowStart: "2027-04-20",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Check club registration portal",
    registrationPlatform: "PlayMetrics / MRAC Portal",
    primaryVenues: [
      { name: "Bonney Lake / Sumner Turf Fields", city: "Bonney Lake, WA", lat: 47.177, lng: -122.1865 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered (MLS NEXT / GA / EA / DPL / WPL)",
    publishedFeeRange: null,
    feeNotes:
      "2–3 training sessions/week depending on Premier vs. Academy track. Check official MRAC/MRFC site for current-season tuition, uniform, and scholarship details.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "Girls Academy (GA)", "EA", "DPL", "WPL"],
    officialTryoutUrl: "https://www.playmrac.com/soccer/",
    officialCoachesUrl: "https://www.playmrac.com/soccer/",
    officialFeesUrl: "https://www.playmrac.com/soccer/",
    officialFinancialAidUrl: "https://www.playmrac.com/soccer/",
    tryoutNotes:
      "East Pierce / South Sound club (Bonney Lake & Sumner) fielding MLS NEXT, Girls Academy, EA, DPL, and WPL teams.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "western-washington-surf": {
    clubSlug: "western-washington-surf",
    tryoutWindowLabel: "Apr – May (Elite & Premier Windows)",
    tryoutWindowStart: "2027-04-20",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "~$25 per tryout session",
    registrationPlatform: "Club Portal / PlayMetrics",
    primaryVenues: [
      { name: "Tacoma / Federal Way / Eastside Hubs", city: "Tacoma / Federal Way, WA", lat: 47.2529, lng: -122.4443 },
      { name: "Celebration Park", city: "Federal Way, WA", lat: 47.3095, lng: -122.3204 },
    ],
    feeModel: "tiered",
    feeModelLabel: "12-Month Installment Plan (Premier / Elite)",
    publishedFeeRange: "~$600–$800 deposit + ~$217–$257+/mo",
    feeNotes:
      "Operates regional Puget Sound pods (Tacoma, Puyallup, Federal Way, Bellevue/Issaquah). Publishes seasonal coaching outlines with license levels by age group.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "WPL", "Surf Nation"],
    officialTryoutUrl: "https://www.westernwasurf.com",
    officialCoachesUrl: "https://www.westernwasurf.com",
    officialFeesUrl: "https://www.westernwasurf.com",
    officialFinancialAidUrl: "https://www.westernwasurf.com",
    tryoutNotes:
      "Multi-hub Surf Nation club spanning South Sound and Eastside with Boys MLS NEXT Academy Division and WPL pathways.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "columbia-premier-sc": {
    clubSlug: "columbia-premier-sc",
    tryoutWindowLabel: "May (Main SW Washington Window)",
    tryoutWindowStart: "2027-05-01",
    tryoutWindowEnd: "2027-05-18",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "PlayMetrics",
    primaryVenues: [
      { name: "Harmony Sports Complex", city: "Vancouver, WA", lat: 45.6358, lng: -122.5176 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered Club Fee + 5% Field Surcharge + Travel",
    publishedFeeRange: "~$995 (Jr Academy) · ~$2,195–$2,695+ (Elite/ECNL/GA)",
    feeNotes:
      "Covers coaching and league operations; standard 5% field maintenance surcharge, uniform kit, showcase/tournament fees, and travel are billed separately.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL", "Girls Academy (GA)", "OYSA / WYS"],
    officialTryoutUrl: "https://www.columbiapremier.com/",
    officialCoachesUrl: "https://www.columbiapremier.com/",
    officialFeesUrl: "https://www.columbiapremier.com/",
    officialFinancialAidUrl: "https://www.columbiapremier.com/",
    tryoutNotes:
      "SW Washington's flagship club (Vancouver / Camas) based at Harmony Sports Complex, competing in Boys ECNL and Girls Academy.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "sozo-fc": {
    clubSlug: "sozo-fc",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "$20 online / $30 walk-up (credited if accepted)",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Sozo Sports Complex", city: "Yakima, WA", lat: 46.5641, lng: -120.5261 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Annual Player Fee + Monthly Coaching Dues",
    publishedFeeRange: "~$1,250–$1,350 base + $40–$55/mo coaching (10 mos)",
    feeNotes:
      "Base annual fee (~$1,250 WPL/RCL; ~$1,350 MLS NEXT) + ~$250 registration + monthly coaching dues collected at team level. Payment plans & financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "RCL", "WPL"],
    officialTryoutUrl: "https://www.sozofc.com/",
    officialCoachesUrl: "https://www.sozofc.com/",
    officialFeesUrl: "https://www.sozofc.com/",
    officialFinancialAidUrl: "https://www.sozofc.com/",
    tryoutNotes:
      "Yakima Valley club based at the premier Sozo Sports Complex, competing in Boys MLS NEXT, RCL, and WPL.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "yakima-united": {
    clubSlug: "yakima-united",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Sozo Sports Complex / Selah Fields", city: "Yakima / Selah, WA", lat: 46.6021, lng: -120.5059 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered (ECNL RL / WPL / Classic)",
    publishedFeeRange: null,
    feeNotes:
      "Central Washington Sounders (CWS) covers Junior Academy through ECNL Regional League and WPL tiers; financial aid/scholarships available via club resources.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL RL", "WPL", "PAL"],
    officialTryoutUrl: "https://www.centralwashingtonsocceracademy.com/",
    officialCoachesUrl: "https://www.centralwashingtonsocceracademy.com/",
    officialFeesUrl: "https://www.centralwashingtonsocceracademy.com/",
    officialFinancialAidUrl: "https://www.centralwashingtonsocceracademy.com/",
    tryoutNotes:
      "Central Washington Sounders (Yakima / Selah / Moses Lake) competing in ECNL Regional League and WPL.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "wenatchee-fc": {
    clubSlug: "wenatchee-fc",
    tryoutWindowLabel: "Late Apr – May (Main)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Walla Walla Point Park / Wenatchee Valley Complex", city: "Wenatchee, WA", lat: 47.4342, lng: -120.3085 },
    ],
    feeModel: "check_club",
    feeModelLabel: "Check Club Portal for Current Tiers",
    publishedFeeRange: null,
    feeNotes:
      "Wenatchee Football Club / Academy serves North Central Washington across ECNL RL and RCL pathways. Check official portal for current fee schedule and scholarships.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL RL", "RCL"],
    officialTryoutUrl: "https://wenatcheefa.org/",
    officialCoachesUrl: "https://wenatcheefa.org/",
    officialFeesUrl: "https://wenatcheefa.org/",
    officialFinancialAidUrl: "https://wenatcheefa.org/",
    tryoutNotes:
      "Primary competitive soccer pathway for the Wenatchee Valley and North Central Washington.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "spokane-sounders": {
    clubSlug: "spokane-sounders",
    tryoutWindowLabel: "May (Inland NW Tryout Window)",
    tryoutWindowStart: "2027-05-01",
    tryoutWindowEnd: "2027-05-18",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "PlayMetrics / Club Portal",
    primaryVenues: [
      { name: "Dwight Merkel Sports Complex", city: "Spokane, WA", lat: 47.7053, lng: -117.4694 },
      { name: "Polo Fields / Plantes Ferry", city: "Spokane Valley, WA", lat: 47.6881, lng: -117.2435 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered (Select / RCL / ECNL)",
    publishedFeeRange: "~$595–$995 (Select/Jr) up to ~$3,100 (Premier/ECNL)",
    feeNotes:
      "Spans local select through ECNL / RCL tiers. Uniform kits (multi-year cycle) and team-selected travel/tournaments billed separately; financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL", "ECNL RL", "RCL"],
    officialTryoutUrl: "https://spokanesounders.org/",
    officialCoachesUrl: "https://spokanesounders.org/",
    officialFeesUrl: "https://spokanesounders.org/",
    officialFinancialAidUrl: "https://spokanesounders.org/",
    tryoutNotes:
      "Spokane / Inland Northwest flagship club (Spokane Sounders / Shadow) anchored at Dwight Merkel and Plantes Ferry.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "three-rivers-sc": {
    clubSlug: "three-rivers-sc",
    tryoutWindowLabel: "May (Tri-Cities Tryout Window)",
    tryoutWindowStart: "2027-05-01",
    tryoutWindowEnd: "2027-05-18",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Online pre-registration",
    registrationPlatform: "Club Portal",
    primaryVenues: [
      { name: "Kamiakin / Tri-Cities Turf Complexes", city: "Kennewick, WA", lat: 46.2015, lng: -119.2022 },
    ],
    feeModel: "club_plus_team",
    feeModelLabel: "Base Club Fee + League Tier Fee + Team Travel",
    publishedFeeRange: "~$425 (Jr) · ~$745 (Copa/WPL) · ~$995 + $550–$1,350 (RCL/ECNL)",
    feeNotes:
      "Transparent split between base club operations fee and league tier fee. Nike uniform kit (~$170), coach travel, and tournaments billed separately; financial aid available.",
    financialAidAvailable: true,
    additionalPlatforms: ["ECNL RL", "RCL", "WPL"],
    officialTryoutUrl: "https://www.3rsc.org",
    officialCoachesUrl: "https://www.3rsc.org",
    officialFeesUrl: "https://www.3rsc.org",
    officialFinancialAidUrl: "https://www.3rsc.org",
    tryoutNotes:
      "Tri-Cities' largest competitive club (Kennewick / Richland / Pasco) fielding ECNL RL, RCL, and WPL squads.",
    lastVerifiedAt: VERIFIED_DATE,
  },
  "washington-east-surf": {
    clubSlug: "washington-east-surf",
    tryoutWindowLabel: "May (Spokane / Palouse / Columbia Basin)",
    tryoutWindowStart: "2027-05-01",
    tryoutWindowEnd: "2027-05-18",
    dateConfidence: "typical_window",
    hasWinterHsWindow: true,
    tryoutFee: "Check branch portal",
    registrationPlatform: "PlayMetrics / Surf Portal",
    primaryVenues: [
      { name: "Plantes Ferry / Dwight Merkel", city: "Spokane, WA", lat: 47.6881, lng: -117.2435 },
    ],
    feeModel: "tiered",
    feeModelLabel: "Tiered by Branch & National Platform",
    publishedFeeRange: null,
    feeNotes:
      "Part of Surf Nation serving Spokane, Palouse, and Columbia Basin across MLS NEXT, Girls Academy (GA), EA, and DPL. Check branch page for exact tuition.",
    financialAidAvailable: true,
    additionalPlatforms: ["MLS NEXT", "Girls Academy (GA)", "EA", "DPL"],
    officialTryoutUrl: "https://www.wesurfsc.com/",
    officialCoachesUrl: "https://www.wesurfsc.com/",
    officialFeesUrl: "https://www.wesurfsc.com/",
    officialFinancialAidUrl: "https://www.wesurfsc.com/",
    tryoutNotes:
      "Inland Northwest Surf Nation club offering national boys (MLS NEXT / EA) and girls (GA / DPL) pathways.",
    lastVerifiedAt: VERIFIED_DATE,
  },
};

function loadOptionalTryoutOverrides(): Record<string, Partial<ClubTryoutProfile>> {
  const extraPath = path.join(process.cwd(), "data", "tryouts-extra.json");
  if (!fs.existsSync(extraPath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(extraPath, "utf8"));
    if (!Array.isArray(parsed)) return {};
    const out: Record<string, Partial<ClubTryoutProfile>> = {};
    for (const item of parsed) {
      if (item && typeof item.clubSlug === "string") {
        out[item.clubSlug] = item;
      }
    }
    return out;
  } catch (err) {
    console.error("[tryouts] Failed reading data/tryouts-extra.json:", err);
    return {};
  }
}

function buildFallbackProfile(club: ClubRow): ClubTryoutProfile {
  const site = club.website || "https://washingtonyouthsoccer.org/";
  return {
    clubSlug: club.slug,
    tryoutWindowLabel: "Late Apr – May (Typical WA Window)",
    tryoutWindowStart: "2027-04-26",
    tryoutWindowEnd: "2027-05-15",
    dateConfidence: "typical_window",
    hasWinterHsWindow: false,
    tryoutFee: "Check official club site",
    registrationPlatform: "Official Club Website",
    primaryVenues: [
      {
        name: club.city || club.region,
        city: `${club.city || club.region}, ${club.state || "WA"}`,
        lat: 47.6062,
        lng: -122.3321,
      },
    ],
    feeModel: "check_club",
    feeModelLabel: "Check Club Site",
    publishedFeeRange: null,
    feeNotes: "Check the club's official website for current season tuition, uniform kit cycle, and financial aid.",
    financialAidAvailable: true,
    additionalPlatforms: [],
    officialTryoutUrl: site,
    officialCoachesUrl: site,
    officialFeesUrl: site,
    officialFinancialAidUrl: site,
    tryoutNotes: `Competitive Washington club based in ${club.city || club.region}. Verify exact tryout dates and coaching assignments directly on the club's official site.`,
    lastVerifiedAt: VERIFIED_DATE,
  };
}

export function getClubTryoutProfile(clubSlug: string): ClubTryoutProfile | null {
  const overrides = loadOptionalTryoutOverrides();
  const base = WA_CLUB_TRYOUT_PROFILES[clubSlug];
  if (!base) return null;
  const ov = overrides[clubSlug];
  return ov ? { ...base, ...ov } : base;
}

export function getTryoutDirectory(): TryoutClubEntry[] {
  const db = getDb();
  const overrides = loadOptionalTryoutOverrides();

  const clubs = db
    .prepare(
      `SELECT * FROM clubs
       WHERE is_wa = 1 AND slug != 'tbd' AND slug != 'wenatcheefa'
       ORDER BY name ASC`
    )
    .all() as unknown as ClubRow[];

  const rawTeams = db
    .prepare(
      `SELECT
        t.id, t.slug, t.club_id, t.name, t.age_group, t.gender,
        t.gp, t.wins, t.draws, t.losses, t.ppm, t.rank,
        l.slug AS league_slug, l.short_name AS league_short_name,
        d.name AS division_name,
        c.slug AS club_slug
       FROM teams t
       JOIN clubs c ON c.id = t.club_id
       JOIN leagues l ON l.id = t.league_id
       JOIN divisions d ON d.id = t.division_id
       WHERE c.is_wa = 1
       ORDER BY t.age_group ASC, t.gender ASC, l.priority ASC, d.name ASC`
    )
    .all() as unknown as Array<LiveTeamSnippet & { club_id: number; club_slug: string }>;

  const teamsByClubSlug = new Map<string, LiveTeamSnippet[]>();
  for (const t of rawTeams) {
    // Merge wenatcheefa duplicate into wenatchee-fc cleanly
    const canonicalSlug = t.club_slug === "wenatcheefa" ? "wenatchee-fc" : t.club_slug;
    const list = teamsByClubSlug.get(canonicalSlug) || [];
    list.push({
      id: t.id,
      slug: t.slug,
      name: t.name,
      age_group: t.age_group,
      gender: t.gender,
      league_slug: t.league_slug,
      league_short_name: t.league_short_name,
      division_name: t.division_name,
      gp: t.gp,
      wins: t.wins,
      draws: t.draws,
      losses: t.losses,
      ppm: t.ppm,
      rank: t.rank,
    });
    teamsByClubSlug.set(canonicalSlug, list);
  }

  const entries: TryoutClubEntry[] = [];
  for (const rawClub of clubs) {
    const club = { ...rawClub };
    const liveTeams = teamsByClubSlug.get(club.slug) || [];
    const baseProfile = WA_CLUB_TRYOUT_PROFILES[club.slug] || buildFallbackProfile(club);
    const ov = overrides[club.slug];
    const profile: ClubTryoutProfile = ov ? { ...baseProfile, ...ov } : baseProfile;

    const liveLeagues = [...new Set(liveTeams.map((t) => t.league_short_name))];
    const liveLeagueSlugs = [...new Set(liveTeams.map((t) => t.league_slug))];
    const liveAgeGroups = [...new Set(liveTeams.map((t) => t.age_group))].sort();
    const liveGenders = [...new Set(liveTeams.map((t) => t.gender))].sort();

    let wins = 0;
    let draws = 0;
    let losses = 0;
    let ppmSum = 0;
    let ppmCount = 0;
    for (const t of liveTeams) {
      wins += t.wins;
      draws += t.draws;
      losses += t.losses;
      if (t.gp > 0) {
        ppmSum += t.ppm;
        ppmCount += 1;
      }
    }

    entries.push({
      clubSlug: club.slug,
      clubName: club.name,
      shortName: club.short_name,
      city: club.city,
      region: club.region,
      state: club.state,
      logoUrl: club.logo_url,
      primaryColor: club.primary_color,
      website: club.website,
      liveTeamCount: liveTeams.length,
      liveLeagues,
      liveLeagueSlugs,
      liveAgeGroups,
      liveGenders,
      liveTotalWins: wins,
      liveTotalDraws: draws,
      liveTotalLosses: losses,
      liveAvgPpm: ppmCount > 0 ? ppmSum / ppmCount : 0,
      liveTeams,
      profile,
    });
  }

  return entries.sort((a, b) => b.liveTeamCount - a.liveTeamCount || a.clubName.localeCompare(b.clubName));
}

export function getTryoutClubBySlug(slug: string): TryoutClubEntry | null {
  const all = getTryoutDirectory();
  return all.find((c) => c.clubSlug === slug) || null;
}
