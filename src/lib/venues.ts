export interface VenueCoords {
  name: string;
  city: string;
  lat: number;
  lng: number;
  patterns: RegExp[];
}

export type VenueSurface = "All-Weather Turf" | "Natural Grass" | "Turf & Grass Mix";

export interface PnwVenueGuide {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  region: string;
  state: string;
  address: string;
  lat: number;
  lng: number;
  surface: VenueSurface;
  litFields: boolean;
  fieldCountLabel: string;
  homeClubs: Array<{ slug: string; name: string }>;
  parkingTip: string;
  fieldTips: string;
  foodAndRestrooms: string;
  officialUrl: string;
  patterns: RegExp[];
}

export const PNW_VENUES: PnwVenueGuide[] = [
  {
    slug: "starfire",
    name: "Starfire Sports Complex",
    shortName: "Starfire Sports",
    city: "Tukwila, WA",
    region: "South King County",
    state: "WA",
    address: "14800 Starfire Way, Tukwila, WA 98188",
    lat: 47.4694,
    lng: -122.2481,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "12 outdoor fields (stadium + turf) + 2 indoor turf",
    homeClubs: [
      { slug: "pacnw-sc", name: "PacNW SC" },
      { slug: "seattle-sounders-fc", name: "Sounders FC" },
      { slug: "highline-premier-fc", name: "Highline Premier" },
    ],
    parkingTip:
      "Paid parking applies on major tournament & State Cup weekends (~$5–$10). Arrive 35–45 minutes early on Saturday mornings — the main lot fills quickly and overflow parking crosses the pedestrian bridge.",
    fieldTips:
      "Molded cleats or turf shoes recommended on Fields 1–12. Check field numbers before walking out — Fields 6–12 sit across the paved campus spine toward the Green River trail.",
    foodAndRestrooms:
      "Permanent restrooms inside the main Athletic Center and near Field 1/Stadium. Watershed Pub & Kitchen sits on-site; Westfield Southcenter and coffee shops are 5 minutes away.",
    officialUrl: "https://www.starfiresports.com/",
    patterns: [/starfire/i],
  },
  {
    slug: "preston-athletic-fields",
    name: "Preston Athletic Fields",
    shortName: "Preston Park",
    city: "Preston / Issaquah, WA",
    region: "Eastside",
    state: "WA",
    address: "30825 SE 82nd St, Preston, WA 98050",
    lat: 47.5236,
    lng: -121.9339,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "3 full-size lit synthetic turf fields",
    homeClubs: [{ slug: "eastside-fc", name: "Eastside FC" }],
    parkingTip:
      "Right off I-90 Exit 22 (Preston/Fall City). Main lot turns over sharply on the hour between back-to-back ECNL/RCL games — arrive 25 min early on busy Saturdays.",
    fieldTips:
      "Dedicated soccer-only turf complex owned/operated by Eastside FC. Valley corridor can run 3–5°F cooler and breezier than Bellevue/Seattle — bring an extra sideline layer.",
    foodAndRestrooms:
      "On-site restrooms available near the central pavilion. Limited food right at the exit; Issaquah Highlands and downtown Issaquah dining/coffee are ~10 minutes west on I-90.",
    officialUrl: "https://www.eastsidefc.org/",
    patterns: [/preston/i],
  },
  {
    slug: "wpfc-complex",
    name: "Washington Premier Complex",
    shortName: "WPFC Complex",
    city: "Puyallup, WA",
    region: "South Sound",
    state: "WA",
    address: "5702 44th St E, Puyallup, WA 98371",
    lat: 47.1844,
    lng: -122.3408,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "39+ acre complex (lit turf & natural grass fields)",
    homeClubs: [{ slug: "washington-premier-fc", name: "Washington Premier FC" }],
    parkingTip:
      "Large on-site gravel/paved lots with one primary entry/exit off 44th St E. Expect a 5–10 minute exit queue right after noon and 2 PM game waves.",
    fieldTips:
      "Bring both firm-ground cleats and rain gear — open valley floor has little windbreak. Confirm whether your match is on the lit turf pods or back grass fields before walking.",
    foodAndRestrooms:
      "Restrooms and seasonal concessions near the central clubhouse area. River Road / Puyallup grocery, coffee, and quick-bite options are 5–8 minutes away.",
    officialUrl: "https://www.washingtonpremierfc.com/",
    patterns: [/wpfc/i, /washington premier/i, /riverside.*puyallup/i],
  },
  {
    slug: "marymoor-park",
    name: "Marymoor Park",
    shortName: "Marymoor Park",
    city: "Redmond, WA",
    region: "Eastside",
    state: "WA",
    address: "6046 West Lake Sammamish Pkwy NE, Redmond, WA 98052",
    lat: 47.6634,
    lng: -122.1176,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "Lit synthetic turf (Fields 1–4) + grass pitches",
    homeClubs: [{ slug: "crossfire-premier", name: "Crossfire Premier" }],
    parkingTip:
      "King County Parks charges a small daily parking fee (typically $1/day at kiosks or via app). Enter via the Eastside/SR-520 Marymoor Way entrance and follow signs for Lots G/H near the soccer fields.",
    fieldTips:
      "Fields 1–4 are high-grade lit synthetic turf used heavily for ECNL and RCL matches year-round. Open park setting gets brisk wind off Lake Sammamish.",
    foodAndRestrooms:
      "Permanent park restrooms near the soccer field pavilion. Redmond Town Center and Whole Foods/coffee shops are right across SR-520 (5 minutes away).",
    officialUrl: "https://kingcounty.gov/en/dept/dnrp/nature-recreation/parks-recreation/king-county-parks/parks/marymoor",
    patterns: [/marymoor/i],
  },
  {
    slug: "60-acres-park",
    name: "60 Acres Park",
    shortName: "60 Acres Park",
    city: "Redmond, WA",
    region: "Eastside",
    state: "WA",
    address: "15200 116th St NE, Redmond, WA 98052",
    lat: 47.7056,
    lng: -122.1422,
    surface: "Natural Grass",
    litFields: false,
    fieldCountLabel: "16+ full-size natural grass soccer fields (North & South)",
    homeClubs: [
      { slug: "crossfire-premier", name: "Crossfire Premier" },
      { slug: "sound-fc", name: "Sound FC" },
    ],
    parkingTip:
      "Check whether your field is in 60 Acres NORTH or SOUTH before driving in — they use separate entrances off 116th St NE and NE 124th St! Big summer tournament weekends charge parking and fill fast.",
    fieldTips:
      "Iconic PNW natural grass soccer complex (home to Crossfire Challenge & major spring/summer events). Zero tree shade on sunny summer weekends — bring a canopy/umbrella and folding chairs.",
    foodAndRestrooms:
      "Portable restrooms distributed between field pods. Woodinville and Redmond Town Center coffee/restaurants are 6–10 minutes away.",
    officialUrl: "https://lwsoccer.org/",
    patterns: [/60\s*acres/i, /sixty\s*acres/i],
  },
  {
    slug: "phillips-66-soccer-park",
    name: "Phillips 66 Soccer Park",
    shortName: "Phillips 66 Park",
    city: "Bellingham, WA",
    region: "North Sound",
    state: "WA",
    address: "5238 Northwest Dr, Bellingham, WA 98226",
    lat: 48.8075,
    lng: -122.5236,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "Dedicated multi-field complex (turf + grass)",
    homeClubs: [{ slug: "whatcom-fc-rangers", name: "Whatcom FC Rangers" }],
    parkingTip:
      "Easy access off I-5 Exit 260 (Slater Rd) north of Bellingham. Dedicated complex lot right next to the fields; allow extra travel buffer if driving north past Everett/Marysville on Saturday mornings.",
    fieldTips:
      "Open Whatcom County plain can be noticeably windier and colder than Seattle — pack windproof sideline coats and warm gloves for winter RCL/ECNL RL matches.",
    foodAndRestrooms:
      "On-site complex restrooms and seasonal concessions. Ferndale and Bellingham Guide Meridian food/coffee corridors are ~10 minutes away.",
    officialUrl: "https://whatcomfcrangers.org/",
    patterns: [/phillips 66/i, /civic field.*bellingham/i, /whatcom.*soccer park/i],
  },
  {
    slug: "skagit-valley-college",
    name: "Skagit Valley College & Skagit River Park",
    shortName: "Skagit / SVC",
    city: "Mount Vernon / Burlington, WA",
    region: "North Sound",
    state: "WA",
    address: "2405 E College Way, Mount Vernon, WA 98273",
    lat: 48.4383,
    lng: -122.3099,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "College lit turf + Skagit River Park multi-field pods",
    homeClubs: [{ slug: "northwest-united", name: "Northwest United FC" }],
    parkingTip:
      "Confirm on the schedule whether your match is at Skagit Valley College (Mount Vernon, off College Way) or Skagit River Park (Burlington, off S. Burlington Blvd) — they are 10 minutes apart.",
    fieldTips:
      "SVC turf plays fast in wet winter conditions; Skagit River Park grass fields are wide open for spring/summer tournaments (pack chairs and shade).",
    foodAndRestrooms:
      "Campus/park restrooms on-site. Plenty of quick lunch and coffee stops along College Way and Burlington's I-5 Exit 230.",
    officialUrl: "https://www.nwunited.org/",
    patterns: [/skagit/i],
  },
  {
    slug: "harmony-sports-complex",
    name: "Harmony Sports Complex",
    shortName: "Harmony Complex",
    city: "Vancouver, WA",
    region: "SW Washington",
    state: "WA",
    address: "1500 NE 192nd Ave, Vancouver, WA 98684",
    lat: 45.6358,
    lng: -122.5176,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "Multi-field premier complex (turf + grass)",
    homeClubs: [{ slug: "columbia-premier-sc", name: "Columbia Premier SC" }],
    parkingTip:
      "East Vancouver near Camas (SR-14 / 192nd Ave). Large complex lots can congest on ECNL/GA multi-game weekends — give yourself 20 minutes to park and walk to the outer pitches.",
    fieldTips:
      "Columbia Gorge east wind can whip across Harmony in fall/winter, dropping the wind chill significantly even on dry days.",
    foodAndRestrooms:
      "On-site restrooms near central fields; 192nd Ave shopping plaza right next door has abundant coffee, groceries, and quick meals between games.",
    officialUrl: "https://www.columbiapremier.com/",
    patterns: [/harmony/i],
  },
  {
    slug: "kasch-park",
    name: "Kasch Park Sports Complex",
    shortName: "Kasch Park",
    city: "Everett, WA",
    region: "North Sound",
    state: "WA",
    address: "8811 Airport Rd, Everett, WA 98204",
    lat: 47.9219,
    lng: -122.2469,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "4 full-size lit synthetic turf athletic fields",
    homeClubs: [{ slug: "washington-rush", name: "Washington Rush" }],
    parkingTip:
      "Located right off Airport Rd near Paine Field. Free lot parking right above the fields; during tournament weekends, overflow parking stretches along the upper drive.",
    fieldTips:
      "All-weather lit turf keeps winter MLS NEXT and RCL schedules running cleanly in rain. Bleachers sit beside the main turf pods.",
    foodAndRestrooms:
      "Permanent park restrooms between fields. Coffee stands and lunch options sit 3–5 minutes away along Airport Rd and Highway 99.",
    officialUrl: "https://www.everettwa.gov/",
    patterns: [/kasch/i],
  },
  {
    slug: "petrovitsky-park",
    name: "Petrovitsky Park",
    shortName: "Petrovitsky Park",
    city: "Renton, WA",
    region: "South King County",
    state: "WA",
    address: "16400 SE Petrovitsky Rd, Renton, WA 98058",
    lat: 47.4469,
    lng: -122.1211,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "Lit synthetic turf athletic fields + baseball/multi-use",
    homeClubs: [
      { slug: "pacnw-sc", name: "PacNW SC" },
      { slug: "valor-soccer", name: "Valor Soccer" },
    ],
    parkingTip:
      "Accessible off SE Petrovitsky Rd between Renton and Fairwood. Main lot fills fast during Saturday RCL blocks; arrive 20 minutes early.",
    fieldTips:
      "Heavy weekend RCL/ECNL RL host site in South King County. Elevated spectator areas give good sightlines across the turf fields.",
    foodAndRestrooms:
      "Park restrooms on-site; Fairwood shopping center (Safeway, coffee, quick bites) is 3 minutes east on Petrovitsky Rd.",
    officialUrl: "https://kingcounty.gov/",
    patterns: [/petrovitsky/i],
  },
  {
    slug: "sozo-sports-complex",
    name: "Sozo Sports Complex",
    shortName: "Sozo Sports",
    city: "Yakima, WA",
    region: "Central WA",
    state: "WA",
    address: "2200 S 36th Ave, Yakima, WA 98903",
    lat: 46.5641,
    lng: -120.5261,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "Premier multi-field destination complex (lit turf + grass)",
    homeClubs: [
      { slug: "sozo-fc", name: "Sozo FC" },
      { slug: "yakima-united", name: "Central WA Sounders" },
    ],
    parkingTip:
      "Huge dedicated complex parking off S 36th Ave. Major tournament & cross-state RCL/MLS NEXT weekends may charge event parking.",
    fieldTips:
      "Central WA weather swings widely — dry 90°F+ heat in late summer/early fall (hydrate early + check AQI during wildfire season) and crisp sunny mornings in winter/spring.",
    foodAndRestrooms:
      "Modern permanent restrooms and seasonal concessions on-site. Yakima Valley dining and hotels are 5–10 minutes away.",
    officialUrl: "https://sozosports.net/",
    patterns: [/sozo/i],
  },
  {
    slug: "chesterly-park",
    name: "Chesterly Park",
    shortName: "Chesterly Park",
    city: "Yakima, WA",
    region: "Central WA",
    state: "WA",
    address: "40th Ave & River Rd, Yakima, WA 98908",
    lat: 46.6152,
    lng: -120.5632,
    surface: "Natural Grass",
    litFields: false,
    fieldCountLabel: "Multi-field natural grass soccer park",
    homeClubs: [{ slug: "yakima-united", name: "Central WA Sounders" }],
    parkingTip:
      "Free perimeter park lots off N 40th Ave and River Rd. Straightforward parking even on busy RCL / ECNL RL matchdays.",
    fieldTips:
      "Open natural grass fields — bring folding chairs, shade umbrellas in warm months, and plenty of water for Central WA sun.",
    foodAndRestrooms:
      "Park restrooms on-site; West Yakima coffee shops and restaurants are 5 minutes away along Summitview / 40th Ave.",
    officialUrl: "https://yakimaparks.com/",
    patterns: [/chesterly/i],
  },
  {
    slug: "spokane-polo-fields",
    name: "Spokane Shadow Polo Fields / Plantes Ferry",
    shortName: "Polo Fields / Plantes Ferry",
    city: "Spokane Valley, WA",
    region: "Eastern WA",
    state: "WA",
    address: "12320 E Upriver Dr, Spokane Valley, WA 99206",
    lat: 47.6881,
    lng: -117.2435,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "15+ field regional soccer hub along Spokane River",
    homeClubs: [
      { slug: "spokane-sounders", name: "Spokane Sounders" },
      { slug: "washington-east-surf", name: "WA East Surf" },
    ],
    parkingTip:
      "Large complex parking along Upriver Dr; big Spokane Cup / ECNL weekends back up at the entrance 30 min before kickoff — plan extra arrival time.",
    fieldTips:
      "Check field map carefully — Polo Fields and Plantes Ferry span a wide riverfront footprint. Bring shade in summer and layers for crisp Inland NW mornings.",
    foodAndRestrooms:
      "Complex restrooms and tournament food trucks on major weekends. Spokane Valley Mall and Trent Ave dining are ~10 minutes away.",
    officialUrl: "https://spokanesounders.org/",
    patterns: [/plantes ferry/i, /polo fields/i, /spokane shadow/i],
  },
  {
    slug: "dwight-merkel",
    name: "Dwight Merkel Sports Complex",
    shortName: "Dwight Merkel",
    city: "Spokane, WA",
    region: "Eastern WA",
    state: "WA",
    address: "5701 N Assembly St, Spokane, WA 99205",
    lat: 47.7053,
    lng: -117.4694,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "Lit synthetic turf soccer fields + multi-sport complex",
    homeClubs: [
      { slug: "spokane-sounders", name: "Spokane Sounders" },
      { slug: "washington-east-surf", name: "WA East Surf" },
    ],
    parkingTip:
      "Northwest Spokane off Assembly St with dedicated free lots right adjacent to the soccer turf fields.",
    fieldTips:
      "Lit all-weather turf handles Eastern WA shoulder seasons cleanly. Bring warm sideline blankets in late fall and early spring.",
    foodAndRestrooms:
      "Permanent park restrooms and seasonal concessions on-site; Indian Trail / Shadle shopping corridors are 5–8 minutes away.",
    officialUrl: "https://my.spokanecity.org/",
    patterns: [/dwight merkel/i, /\bmerkel\b/i],
  },
  {
    slug: "valley-ridge-park",
    name: "Valley Ridge Park",
    shortName: "Valley Ridge Park",
    city: "SeaTac, WA",
    region: "South King County",
    state: "WA",
    address: "4644 S 188th St, SeaTac, WA 98188",
    lat: 47.4342,
    lng: -122.2756,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "4 lit synthetic turf fields (soccer & multi-sport)",
    homeClubs: [{ slug: "highline-premier-fc", name: "Highline Premier FC" }],
    parkingTip:
      "Just east of Sea-Tac Airport off S 188th St. Free parking lots sit directly alongside the turf fields; note airport corridor traffic near International Blvd.",
    fieldTips:
      "Elevated hillside turf with reliable drainage in heavy Puget Sound rain. Spectator seating runs along the walkways above/between fields.",
    foodAndRestrooms:
      "Permanent park restrooms on-site; SeaTac / Tukwila coffee and restaurants are 5 minutes away.",
    officialUrl: "https://www.seatacwa.gov/",
    patterns: [/valley ridge/i],
  },
  {
    slug: "jeanne-hansen-park",
    name: "Jeanne Hansen Park",
    shortName: "Jeanne Hansen Park",
    city: "Snoqualmie, WA",
    region: "Eastside",
    state: "WA",
    address: "34226 SE Jacobia St, Snoqualmie, WA 98065",
    lat: 47.5295,
    lng: -121.8835,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "Lit synthetic turf soccer fields on Snoqualmie Ridge",
    homeClubs: [{ slug: "cascade-fc", name: "Cascade FC" }],
    parkingTip:
      "On Snoqualmie Ridge off I-90 Exit 25 (Snoqualmie Pkwy). Main lot fills quickly during back-to-back Saturday RCL matches; street parking is available along Jacobia St.",
    fieldTips:
      "Higher ridge elevation means noticeably cooler temps, fog, and mountain breeze compared to Bellevue/Seattle — always pack rain shells and warm layers.",
    foodAndRestrooms:
      "Permanent restrooms on-site; Snoqualmie Ridge Town Center (coffee, pizza, grocery) is 3 minutes away.",
    officialUrl: "https://www.snoqualmiewa.gov/",
    patterns: [/jeanne hansen/i, /snoqualmie.*community/i],
  },
  {
    slug: "magnuson-park",
    name: "Magnuson Park",
    shortName: "Magnuson Park",
    city: "Seattle, WA",
    region: "Greater Seattle",
    state: "WA",
    address: "7400 Sand Point Way NE, Seattle, WA 98115",
    lat: 47.6797,
    lng: -122.2539,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "Multiple lit synthetic turf soccer fields (Fields 5–7 & north pods)",
    homeClubs: [
      { slug: "seattle-united", name: "Seattle United" },
      { slug: "seattle-celtic", name: "Seattle Celtic" },
    ],
    parkingTip:
      "Enter off Sand Point Way NE (NE 65th or NE 74th St) depending on your field number — Magnuson is huge! Park in Lot E2/E3 for the main soccer turf pods.",
    fieldTips:
      "Right on Lake Washington — famously breezy and chilly off the water even when downtown Seattle feels mild.",
    foodAndRestrooms:
      "Park restrooms near the athletic fields; Magnuson Cafe & Brewery sits right inside the park, and Sand Point / U-Village are 5–10 minutes away.",
    officialUrl: "https://www.seattle.gov/parks",
    patterns: [/magnuson/i],
  },
  {
    slug: "lower-woodland",
    name: "Lower Woodland Playfield",
    shortName: "Lower Woodland",
    city: "Seattle, WA",
    region: "Greater Seattle",
    state: "WA",
    address: "5500 Phinney Ave N, Seattle, WA 98103",
    lat: 47.6694,
    lng: -122.3435,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "Lit synthetic turf soccer fields (#2 & #7) by Green Lake",
    homeClubs: [{ slug: "seattle-united", name: "Seattle United" }],
    parkingTip:
      "Right off Aurora Ave N / N 50th St beside Green Lake. Parking lots fill VERY fast on sunny weekends (shared with Green Lake walkers & Zoo visitors) — arrive 25–30 minutes early.",
    fieldTips:
      "Field #2 and Field #7 sit on separate terraces — check the exact field number before unloading chairs.",
    foodAndRestrooms:
      "Park restrooms on-site; Green Lake Village coffee shops and bakeries are a short walk across the street.",
    officialUrl: "https://www.seattle.gov/parks",
    patterns: [/woodland/i],
  },
  {
    slug: "ravensdale-park",
    name: "Ravensdale Park",
    shortName: "Ravensdale Park",
    city: "Ravensdale / Maple Valley, WA",
    region: "South King County",
    state: "WA",
    address: "27200 SE Kent-Kangley Rd, Ravensdale, WA 98051",
    lat: 47.3536,
    lng: -121.9772,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "Lit synthetic turf athletic fields",
    homeClubs: [{ slug: "valor-soccer", name: "Valor Soccer" }],
    parkingTip:
      "East of Maple Valley off Kent-Kangley Rd (SR-516). Free park lot adjacent to fields; allow extra time on single-lane SR-516 during weekend peak hours.",
    fieldTips:
      "Wooded rural park setting with great all-weather turf drainage; tends to be several degrees cooler than the valley floor.",
    foodAndRestrooms:
      "Park restrooms on-site; Maple Valley Four Corners (coffee, groceries, lunch) is 5 minutes west.",
    officialUrl: "https://kingcounty.gov/",
    patterns: [/ravensdale/i],
  },
  {
    slug: "regional-athletic-complex",
    name: "Regional Athletic Complex (RAC)",
    shortName: "RAC Lacey",
    city: "Lacey / Olympia, WA",
    region: "South Sound",
    state: "WA",
    address: "8345 Steilacoom Rd SE, Lacey, WA 98513",
    lat: 47.0644,
    lng: -122.7611,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "6+ full-size premier soccer fields (turf + tournament grass)",
    homeClubs: [{ slug: "blackhills-fc", name: "Blackhills FC" }],
    parkingTip:
      "Large free lots off Steilacoom Rd SE (I-5 Exit 111 / Marvin Rd). Watch JBLM I-5 southbound congestion on Saturday mornings if driving from Tacoma/Seattle — add 20–30 minutes!",
    fieldTips:
      "One of South Sound's cleanest tournament complexes with wide spectator sidelines and playground areas for younger siblings.",
    foodAndRestrooms:
      "Clean permanent restrooms and seasonal concessions on-site. Hawks Prairie (Marvin Rd) has every major coffee/food option 5 minutes north.",
    officialUrl: "https://cityoflacey.org/",
    patterns: [/regional athletic/i, /\brac\b/i, /lacey.*complex/i],
  },
  {
    slug: "sehmel-homestead-park",
    name: "Sehmel Homestead Park",
    shortName: "Sehmel Homestead",
    city: "Gig Harbor, WA",
    region: "Peninsula / South Sound",
    state: "WA",
    address: "10123 78th Ave NW, Gig Harbor, WA 98332",
    lat: 47.3492,
    lng: -122.6331,
    surface: "All-Weather Turf",
    litFields: true,
    fieldCountLabel: "Lit synthetic turf athletic field + park amenities",
    homeClubs: [{ slug: "harbor-premier", name: "Harbor Premier" }],
    parkingTip:
      "Remember the Tacoma Narrows Bridge eastbound toll when returning toward Tacoma/Seattle! Free park lots sit close to the turf field.",
    fieldTips:
      "Family-friendly complex with trails and playground right beside the pitch — great for siblings during weekend RCL matches.",
    foodAndRestrooms:
      "Permanent restrooms on-site; Gig Harbor North / Uptown coffee and dining are 7–10 minutes away.",
    officialUrl: "https://www.penmetparks.org/",
    patterns: [/sehmel/i],
  },
  {
    slug: "celebration-park",
    name: "Celebration Park",
    shortName: "Celebration Park",
    city: "Federal Way, WA",
    region: "South King County",
    state: "WA",
    address: "1095 S 324th St, Federal Way, WA 98003",
    lat: 47.3095,
    lng: -122.3204,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "4+ tournament-grade athletic fields (lit turf & grass)",
    homeClubs: [
      { slug: "pacnw-sc", name: "PacNW SC" },
      { slug: "western-washington-surf", name: "WW Surf" },
    ],
    parkingTip:
      "Just off I-5 Exit 142B (S 320th St). Generous free parking around the sports complex loop.",
    fieldTips:
      "Central South King County hub used for RCL, WPL, and summer cup events. Wide walkways make rolling wagons/chairs easy.",
    foodAndRestrooms:
      "Permanent restrooms on-site; Federal Way Commons dining and coffee options are 3 minutes north on 320th St.",
    officialUrl: "https://www.cityoffederalway.com/",
    patterns: [/celebration park/i],
  },
  {
    slug: "stocker-fields",
    name: "Stocker Fields & Snohomish Turf",
    shortName: "Stocker Fields",
    city: "Snohomish, WA",
    region: "North Sound",
    state: "WA",
    address: "8300 Airport Way, Snohomish, WA 98296",
    lat: 47.9082,
    lng: -122.0942,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "Multi-field Snohomish Valley soccer complex + HS stadium turf",
    homeClubs: [
      { slug: "snohomish-united", name: "Snohomish United" },
      { slug: "washington-rush", name: "Washington Rush" },
    ],
    parkingTip:
      "Check whether your game is at Stocker Fields (Airport Way) or Snohomish High School Stadium — both host heavy Snohomish United RCL/ECNL RL slates and sit 5 minutes apart.",
    fieldTips:
      "Valley floor fields at Stocker can be foggy on fall mornings and breezy in spring — pack waterproof footwear for grass sidelines.",
    foodAndRestrooms:
      "Restrooms on-site; Historic Downtown Snohomish (coffee shops, bakeries, restaurants) is 5 minutes away.",
    officialUrl: "https://www.snohomishunited.com/",
    patterns: [/stocker/i, /snohomish high school/i],
  },
  {
    slug: "longacres-sounders",
    name: "Longacres (Sounders Performance Center)",
    shortName: "Longacres",
    city: "Renton, WA",
    region: "Greater Seattle",
    state: "WA",
    address: "1901 Oakesdale Ave SW, Renton, WA 98057",
    lat: 47.4605,
    lng: -122.2415,
    surface: "Turf & Grass Mix",
    litFields: true,
    fieldCountLabel: "4 pro-grade training pitches (2 turf, 2 grass)",
    homeClubs: [{ slug: "seattle-sounders-fc", name: "Sounders FC" }],
    parkingTip:
      "Minutes from Starfire Sports off I-405 / SW 16th St. Follow MLS NEXT matchday visitor parking signs upon entering the Longacres campus.",
    fieldTips:
      "Primary home venue for Seattle Sounders FC Academy MLS NEXT matches. Spectator viewing areas are designated along the outer touchlines.",
    foodAndRestrooms:
      "Visitor facilities on campus; Westfield Southcenter and Renton Landing are 5–8 minutes away.",
    officialUrl: "https://www.soundersfc.com/academy",
    patterns: [/longacres/i, /sounders.*performance/i, /providence swedish/i],
  },
];

// Keep WA_VENUES export backwards-compatible for sync & coordinate lookups
export const WA_VENUES: VenueCoords[] = [
  ...PNW_VENUES.map((v) => ({
    name: v.name,
    city: v.city,
    lat: v.lat,
    lng: v.lng,
    patterns: v.patterns,
  })),
  { name: "Genesee Playfield", city: "Seattle, WA", lat: 47.5628, lng: -122.2784, patterns: [/genesee/i] },
  { name: "Interbay Athletic Complex", city: "Seattle, WA", lat: 47.6462, lng: -122.3788, patterns: [/interbay/i] },
  { name: "Delridge Playfield", city: "Seattle, WA", lat: 47.5624, lng: -122.3627, patterns: [/delridge/i] },
  { name: "Loyal Heights", city: "Seattle, WA", lat: 47.6844, lng: -122.3849, patterns: [/loyal heights/i] },
  { name: "Stoddard / Meadowbrook", city: "Seattle, WA", lat: 47.7058, lng: -122.2927, patterns: [/meadowbrook/i, /shoreline/i] },
  { name: "Renton Memorial Stadium", city: "Renton, WA", lat: 47.4793, lng: -122.2121, patterns: [/renton memorial/i] },
  { name: "French Field", city: "Kent, WA", lat: 47.3812, lng: -122.2165, patterns: [/french field/i] },
  { name: "Wilson Playfields", city: "Kent, WA", lat: 47.3792, lng: -122.1704, patterns: [/wilson playfield/i] },
  { name: "Kamiakin High School", city: "Kennewick, WA", lat: 46.2015, lng: -119.2022, patterns: [/kamiakin/i, /kennewick/i, /tri-cities/i] },
  { name: "Kitsap / Gordon Field", city: "Bremerton, WA", lat: 47.6012, lng: -122.6656, patterns: [/gordon field/i, /kitsap/i, /silverdale/i] },
  { name: "Providence Park / Beaverton", city: "Portland, OR", lat: 45.5216, lng: -122.6917, patterns: [/providence park/i, /beaverton/i, /thprd/i, /portland/i] },
];

export function lookupVenueCoords(venueName?: string | null): { lat: number; lng: number; city: string } | null {
  if (!venueName) return null;
  for (const v of WA_VENUES) {
    if (v.patterns.some((p) => p.test(venueName))) {
      return { lat: v.lat, lng: v.lng, city: v.city };
    }
  }
  return null;
}

export function lookupVenueGuide(venueName?: string | null): PnwVenueGuide | null {
  if (!venueName) return null;
  for (const v of PNW_VENUES) {
    if (v.patterns.some((p) => p.test(venueName))) {
      return v;
    }
  }
  return null;
}

export function getVenueGuideBySlug(slug: string): PnwVenueGuide | null {
  return PNW_VENUES.find((v) => v.slug === slug) || null;
}

export function googleMapsUrl(venueName?: string | null, fieldName?: string | null, address?: string | null): string | null {
  const parts = [venueName, fieldName, address].filter((x) => x && x.trim().length > 0);
  if (parts.length === 0) return null;
  const query = parts.join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query + (/\bWA\b|Washington|OR\b|CA\b|BC\b/i.test(query) ? "" : " Washington"))}`;
}

export interface VenueLogistics {
  parkingFee: string;
  overflowParking: string;
  restrooms: string;
  foodNearby: string;
}

const VENUE_LOGISTICS_OVERRIDES: Record<string, Partial<VenueLogistics>> = {
  starfire: {
    parkingFee: "$5–$10 on major tournament & State Cup weekends (card/tap or cash at lot entry; regular weekday league evenings typically free or $5)",
    overflowParking: "Fort Dent / Eastside overflow lot across the Green River pedestrian bridge (add 8–10 min walk to Fields 6–12)",
    restrooms: "Permanent flush restrooms inside the main Athletic Center and near Field 1 / Stadium, plus portable units along Fields 6–12 on tournament weekends",
    foodNearby: "Watershed Pub & Kitchen on-site; Westfield Southcenter dining & coffee shops 5 min south",
  },
  "marymoor-park": {
    parkingFee: "$1/day King County Parks parking pass (pay-station kiosk or mobile app; enforced year-round)",
    overflowParking: "Lot G / East Meadow lots along Marymoor Way (5–8 min walk to turf Fields 1–4)",
    restrooms: "Permanent park restrooms near the central turf cluster and Velodrome area",
    foodNearby: "Redmond Town Center & Bear Creek coffee/grocery options 5 min north on SR-520/Redmond Way",
  },
  "60-acres": {
    parkingFee: "Free for regular league play; $5–$10 tournament weekend parking fee (cash/card at entrance)",
    overflowParking: "South grass overflow along 116th St NE when North/South main lots fill on tournament mornings",
    restrooms: "Portable restrooms staged between North and South field pods (no indoor clubhouse)",
    foodNearby: "Redmond / Totem Lake coffee, bakeries & grocery stores 6–8 min away",
  },
  "preston-athletic-fields": {
    parkingFee: "Free on-site paved parking off I-90 Exit 22",
    overflowParking: "No street overflow; arrive 25 min early on Saturday hour-change waves when lots turn over",
    restrooms: "Permanent restrooms at the central Eastside FC pavilion between turf fields",
    foodNearby: "Limited food at Exit 22; Issaquah Highlands & downtown Issaquah coffee/lunch 10 min west on I-90",
  },
  "wpfc-complex": {
    parkingFee: "Free for league matches; tournament weekends may charge a per-car entry fee at 44th St E",
    overflowParking: "Back gravel perimeter lots near grass fields (single entry/exit creates a 5–10 min exit queue after noon waves)",
    restrooms: "Permanent restrooms near central clubhouse plus seasonal portables by outer fields",
    foodNearby: "Seasonal on-site concessions; River Road & downtown Puyallup coffee/groceries 5–8 min away",
  },
  "rac-lacey": {
    parkingFee: "Free city complex parking across North and South lots",
    overflowParking: "East trailhead / Steilacoom Rd auxiliary lots during multi-field tournaments",
    restrooms: "Permanent brick restroom buildings near both turf and baseball/soccer hubs",
    foodNearby: "Marvin Rd / Hawks Prairie coffee, fast-casual & grocery stores 5 min north",
  },
  "sozo-sports": {
    parkingFee: "Free for league days; $5–$10/day on major showcase/tournament weekends (card/cash)",
    overflowParking: "Upper gravel lots off S 16th Ave — short downhill walk to lower turf pods",
    restrooms: "Permanent restrooms near the central plaza and tournament HQ",
    foodNearby: "Seasonal food trucks & concessions on-site; Yakima Valley dining & coffee 8 min north",
  },
  "harmony-sports": {
    parkingFee: "Free for regular league play; $5–$10/day during multi-state tournaments",
    overflowParking: "Split East/West complex lots off NE 18th St — confirm field # before choosing lot",
    restrooms: "Permanent restrooms near central concessions plus portable banks near outer grass fields",
    foodNearby: "NE 162nd Ave / East Vancouver coffee, grocery & quick-bite options 5 min east",
  },
};

export function getVenueLogistics(
  venue: Pick<PnwVenueGuide, "slug" | "parkingTip" | "foodAndRestrooms">
): VenueLogistics {
  const custom = VENUE_LOGISTICS_OVERRIDES[venue.slug];
  const mentionsPaid = /paid|\$\d/i.test(venue.parkingTip);
  return {
    parkingFee:
      custom?.parkingFee ??
      (mentionsPaid
        ? "Paid parking applies on major events — bring card/tap or small bills (see arrival notes below)"
        : "Free public/complex parking for standard league matches (confirm tournament-day fees with host)"),
    overflowParking:
      custom?.overflowParking ??
      "Arrive 20–30 minutes ahead of Saturday wave turnovers; obey posted neighborhood no-parking zones near complex entries.",
    restrooms: custom?.restrooms ?? venue.foodAndRestrooms,
    foodNearby: custom?.foodNearby ?? venue.foodAndRestrooms,
  };
}
