import { getDb, slugify, type ClubRow } from "./db";

export interface CanonicalClubDef {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  region: string;
  state: string;
  isWa: boolean;
  primaryColor: string;
  secondaryColor: string;
  website?: string;
  patterns: RegExp[];
}

export const CANONICAL_CLUBS: CanonicalClubDef[] = [
  // === WASHINGTON CLUBS ===
  {
    slug: "atletico-santa-rosa",
    name: "Atletico Santa Rosa",
    shortName: "Atletico SR",
    city: "Santa Rosa",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#DC2626",
    secondaryColor: "#111827",
    patterns: [/\batletico santa rosa\b/i],
  },
  {
    slug: "atletico-fc",
    name: "Atletico FC (WA)",
    shortName: "Atletico FC",
    city: "Bellevue",
    region: "Eastside",
    state: "WA",
    isWa: true,
    primaryColor: "#1D4ED8",
    secondaryColor: "#F59E0B",
    website: "https://atleticofutbol.com/",
    patterns: [/\batletico\s*fc\b/i, /\batletico\s*azul\b/i, /\batletico\s*oro\b/i, /\balbion sc washington\b/i],
  },
  {
    slug: "mt-rainier-fc",
    name: "Mt. Rainier FC",
    shortName: "Mt. Rainier FC",
    city: "Bonney Lake / Sumner",
    region: "South Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#0F766E",
    secondaryColor: "#0F172A",
    website: "https://www.playmrac.com/soccer/",
    patterns: [/\bmt\.?\s*rainier\b/i, /\bmount rainier\b/i],
  },
  {
    slug: "western-washington-surf",
    name: "Western Washington Surf SC",
    shortName: "WW Surf",
    city: "Tacoma / Federal Way",
    region: "South Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#0284C7",
    secondaryColor: "#0F172A",
    website: "https://www.westernwasurf.com",
    patterns: [/\bwestern washington surf\b/i, /\bww surf\b/i],
  },
  {
    slug: "sozo-fc",
    name: "Sozo FC",
    shortName: "Sozo FC",
    city: "Yakima",
    region: "Central WA",
    state: "WA",
    isWa: true,
    primaryColor: "#16A34A",
    secondaryColor: "#0F172A",
    website: "https://www.sozofc.com/",
    patterns: [/\bsozo\b/i],
  },
  {
    slug: "seattle-sounders-fc",
    name: "Seattle Sounders FC",
    shortName: "Sounders FC",
    city: "Renton / Tukwila",
    region: "Greater Seattle",
    state: "WA",
    isWa: true,
    primaryColor: "#5D9732",
    secondaryColor: "#005595",
    website: "https://www.soundersfc.com/academy",
    patterns: [/\bseattle sounders\b/i, /\bsounders fc\b/i, /\bsounders academy\b/i],
  },
  {
    slug: "crossfire-premier",
    name: "Crossfire Premier",
    shortName: "Crossfire",
    city: "Redmond",
    region: "Eastside",
    state: "WA",
    isWa: true,
    primaryColor: "#DC2626",
    secondaryColor: "#111827",
    website: "https://crossfiresoccer.org/",
    patterns: [/\bcrossfire\b/i, /\bxf\b/i],
  },
  {
    slug: "seattle-united",
    name: "Seattle United",
    shortName: "Seattle United",
    city: "Seattle",
    region: "Greater Seattle",
    state: "WA",
    isWa: true,
    primaryColor: "#1D4ED8",
    secondaryColor: "#38BDF8",
    website: "https://www.seattleunited.com",
    patterns: [/\bseattle united\b/i, /\bseattle utd\b/i],
  },
  {
    slug: "eastside-fc",
    name: "Eastside FC",
    shortName: "Eastside FC",
    city: "Preston / Issaquah",
    region: "Eastside",
    state: "WA",
    isWa: true,
    primaryColor: "#B91C1C",
    secondaryColor: "#F8FAFC",
    website: "https://www.eastsidefc.org",
    patterns: [/\beastside\s*f\.?c\.?\b/i, /\befc\b/i],
  },
  {
    slug: "pacnw-sc",
    name: "PacNW Soccer Club",
    shortName: "PacNW",
    city: "Tukwila",
    region: "South King County",
    state: "WA",
    isWa: true,
    primaryColor: "#0284C7",
    secondaryColor: "#0F172A",
    website: "https://www.pacificnorthwestsoccerclub.org/",
    patterns: [/\bpacnw\b/i, /\bpac\s*nw\b/i, /\bpacific northwest\b/i],
  },
  {
    slug: "washington-premier-fc",
    name: "Washington Premier FC",
    shortName: "WPFC",
    city: "Puyallup",
    region: "South Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#0F172A",
    secondaryColor: "#EAB308",
    website: "https://www.washingtonpremierfc.com",
    patterns: [/\bwashington premier\b/i, /\bwpfc\b/i, /\bwa premier\b/i],
  },
  {
    slug: "washington-rush",
    name: "Washington Rush",
    shortName: "WA Rush",
    city: "Everett / Snohomish",
    region: "North Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#2563EB",
    secondaryColor: "#FACC15",
    website: "https://www.washingtonrush.com",
    patterns: [/\bwashington rush\b/i, /\bwa rush\b/i],
  },
  {
    slug: "harbor-premier",
    name: "Harbor Premier",
    shortName: "Harbor Premier",
    city: "Gig Harbor",
    region: "Peninsula / South Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#0E7490",
    secondaryColor: "#1E293B",
    website: "https://www.harborsoccerclub.com",
    patterns: [/\bharbor premier\b/i, /\bgig harbor\b/i, /\bharbor sc\b/i],
  },
  {
    slug: "spokane-sounders",
    name: "Spokane Sounders / Shadow",
    shortName: "Spokane Sounders",
    city: "Spokane",
    region: "Eastern WA",
    state: "WA",
    isWa: true,
    primaryColor: "#16A34A",
    secondaryColor: "#1E3A8A",
    website: "https://spokanesounders.org/",
    patterns: [/\bspokane sounders\b/i, /\bspokane shadow\b/i, /\bspokane sc\b/i],
  },
  {
    slug: "three-rivers-sc",
    name: "Three Rivers SC (3RSC)",
    shortName: "3RSC",
    city: "Tri-Cities (Kennewick)",
    region: "Eastern WA",
    state: "WA",
    isWa: true,
    primaryColor: "#0369A1",
    secondaryColor: "#F97316",
    website: "https://www.3rsc.org",
    patterns: [/\b3rsc\b/i, /\bthree rivers\b/i],
  },
  {
    slug: "blackhills-fc",
    name: "Blackhills FC",
    shortName: "Blackhills FC",
    city: "Olympia / Tumwater",
    region: "South Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#18181B",
    secondaryColor: "#10B981",
    website: "https://www.blackhillsfc.org",
    patterns: [/\bblackhills\b/i, /\bblack hills\b/i],
  },
  {
    slug: "snohomish-united",
    name: "Snohomish United",
    shortName: "Snohomish Utd",
    city: "Snohomish",
    region: "North Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#DC2626",
    secondaryColor: "#0F172A",
    website: "https://www.snohomishunited.com",
    patterns: [/\bsnohomish united\b/i, /\bsnohomish youth\b/i, /\bsnohomish\b/i],
  },
  {
    slug: "valor-soccer",
    name: "Valor Soccer",
    shortName: "Valor",
    city: "Maple Valley / Covington",
    region: "South King County",
    state: "WA",
    isWa: true,
    primaryColor: "#7C3AED",
    secondaryColor: "#F8FAFC",
    website: "https://www.valorsoccer.com",
    patterns: [/\bvalor soccer\b/i, /\bvalor\b/i],
  },
  {
    slug: "whatcom-fc-rangers",
    name: "Whatcom FC Rangers",
    shortName: "WFC Rangers",
    city: "Bellingham",
    region: "North Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#1E40AF",
    secondaryColor: "#EF4444",
    website: "https://whatcomfcrangers.org/",
    patterns: [/\bwhatcom\b/i, /\bwfc rangers\b/i],
  },
  {
    slug: "seattle-celtic",
    name: "Seattle Celtic",
    shortName: "Seattle Celtic",
    city: "Seattle",
    region: "Greater Seattle",
    state: "WA",
    isWa: true,
    primaryColor: "#15803D",
    secondaryColor: "#F8FAFC",
    website: "https://www.seattleceltic.com",
    patterns: [/\bseattle celtic\b/i],
  },
  {
    slug: "xf-seattle",
    name: "XF Seattle",
    shortName: "XF Seattle",
    city: "Seattle",
    region: "Greater Seattle",
    state: "WA",
    isWa: true,
    primaryColor: "#EF4444",
    secondaryColor: "#0F172A",
    patterns: [/\bxf seattle\b/i],
  },
  {
    slug: "cascade-fc",
    name: "Cascade FC",
    shortName: "Cascade FC",
    city: "Snoqualmie Valley",
    region: "Eastside",
    state: "WA",
    isWa: true,
    primaryColor: "#0D9488",
    secondaryColor: "#0F172A",
    website: "https://www.cascadefc.org/",
    patterns: [/\bcascade fc\b/i, /\bcascade foothills\b/i],
  },
  {
    slug: "highline-premier-fc",
    name: "Highline Premier FC",
    shortName: "Highline Premier",
    city: "Burien / Des Moines",
    region: "South King County",
    state: "WA",
    isWa: true,
    primaryColor: "#1D4ED8",
    secondaryColor: "#F59E0B",
    website: "https://www.highlinepremier.com/",
    patterns: [/\bhighline premier\b/i, /\bhighline\b/i, /\bhpfc\b/i],
  },
  {
    slug: "kitsap-alliance-fc",
    name: "Kitsap Alliance FC",
    shortName: "Kitsap Alliance",
    city: "Silverdale / Bremerton",
    region: "Peninsula",
    state: "WA",
    isWa: true,
    primaryColor: "#047857",
    secondaryColor: "#0F172A",
    website: "https://www.kitsapalliancefc.com/",
    patterns: [/\bkitsap alliance\b/i, /\bkitsap\b/i],
  },
  {
    slug: "bainbridge-island-fc",
    name: "Bainbridge Island FC",
    shortName: "BIFC",
    city: "Bainbridge Island",
    region: "Peninsula",
    state: "WA",
    isWa: true,
    primaryColor: "#1E3A8A",
    secondaryColor: "#FACC15",
    patterns: [/\bbainbridge island\b/i, /\bbifc\b/i],
  },
  {
    slug: "nortac-sparta",
    name: "Nortac Sparta",
    shortName: "Nortac Sparta",
    city: "Tacoma",
    region: "South Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#991B1B",
    secondaryColor: "#F8FAFC",
    patterns: [/\bnortac\b/i, /\bsparta\b/i],
  },
  {
    slug: "northwest-united",
    name: "Northwest United FC",
    shortName: "NW United",
    city: "Burlington / Skagit Valley",
    region: "North Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#0284C7",
    secondaryColor: "#16A34A",
    website: "https://www.nwunited.org/",
    patterns: [/\bnorthwest united\b/i, /\bnw united\b/i, /\bnwu\b/i],
  },
  {
    slug: "greater-seattle-surf",
    name: "Greater Seattle Surf",
    shortName: "Seattle Surf",
    city: "Kirkland / Bothell",
    region: "Eastside",
    state: "WA",
    isWa: true,
    primaryColor: "#06B6D4",
    secondaryColor: "#0F172A",
    patterns: [/\bgreater seattle surf\b/i, /\bseattle surf\b/i],
  },
  {
    slug: "washington-east-surf",
    name: "Washington East Surf",
    shortName: "WA East Surf",
    city: "Spokane",
    region: "Eastern WA",
    state: "WA",
    isWa: true,
    primaryColor: "#0891B2",
    secondaryColor: "#1E293B",
    website: "https://www.wesurfsc.com/",
    patterns: [/\bwashington east\b/i, /\bwa east\b/i],
  },
  {
    slug: "washington-timbers",
    name: "Washington Timbers FC",
    shortName: "WA Timbers",
    city: "Vancouver, WA",
    region: "SW Washington",
    state: "WA",
    isWa: true,
    primaryColor: "#166534",
    secondaryColor: "#EAB308",
    patterns: [/\bwashington timbers\b/i, /\bwa timbers\b/i],
  },
  {
    slug: "pacific-fc-wa",
    name: "Pacific FC",
    shortName: "Pacific FC",
    city: "Vancouver, WA",
    region: "SW Washington",
    state: "WA",
    isWa: true,
    primaryColor: "#2563EB",
    secondaryColor: "#10B981",
    patterns: [/\bpacific fc\b/i],
  },
  {
    slug: "wenatchee-fc",
    name: "Wenatchee FC",
    shortName: "Wenatchee FC",
    city: "Wenatchee",
    region: "Central WA",
    state: "WA",
    isWa: true,
    primaryColor: "#DC2626",
    secondaryColor: "#1E293B",
    website: "https://wenatcheefa.org/",
    patterns: [/\bwenatchee/i],
  },
  {
    slug: "yakima-united",
    name: "Central Washington Sounders / Yakima",
    shortName: "CWSA / Yakima",
    city: "Yakima",
    region: "Central WA",
    state: "WA",
    isWa: true,
    primaryColor: "#16A34A",
    secondaryColor: "#0F172A",
    website: "https://www.centralwashingtonsocceracademy.com/",
    patterns: [/\byakima\b/i, /\bcentral washington\b/i, /\bcwsa\b/i],
  },
  {
    slug: "columbia-premier-sc",
    name: "Columbia Premier SC",
    shortName: "Columbia Premier",
    city: "Vancouver, WA",
    region: "SW Washington",
    state: "WA",
    isWa: true,
    primaryColor: "#1D4ED8",
    secondaryColor: "#FACC15",
    website: "https://www.columbiapremier.com/",
    patterns: [/\bcolumbia premier\b/i],
  },
  {
    slug: "sound-fc",
    name: "Sound FC",
    shortName: "Sound FC",
    city: "Edmonds / Shoreline",
    region: "North Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#0EA5E9",
    secondaryColor: "#0F172A",
    website: "https://soundfc.org/",
    patterns: [/\bsound fc\b/i],
  },
  {
    slug: "fushion-fc",
    name: "Fusion FC / Federal Way",
    shortName: "Federal Way",
    city: "Federal Way",
    region: "South King County",
    state: "WA",
    isWa: true,
    primaryColor: "#2563EB",
    secondaryColor: "#DC2626",
    patterns: [/\bfederal way\b/i, /\bfwfc\b/i],
  },
  {
    slug: "isc-gunners",
    name: "Issaquah SC Gunners",
    shortName: "ISC Gunners",
    city: "Issaquah",
    region: "Eastside",
    state: "WA",
    isWa: true,
    primaryColor: "#B91C1C",
    secondaryColor: "#F8FAFC",
    patterns: [/\bisc gunners\b/i, /\bissaquah\b/i],
  },
  {
    slug: "rainier-valley-slammers",
    name: "Rainier Valley / Puyallup",
    shortName: "Rainier Valley",
    city: "Seattle / Rainier Valley",
    region: "Greater Seattle",
    state: "WA",
    isWa: true,
    primaryColor: "#059669",
    secondaryColor: "#0F172A",
    patterns: [/\brainier valley\b/i],
  },
  {
    slug: "fife-milton-edgewood",
    name: "FC Edmonds / Northshore",
    shortName: "Northshore",
    city: "Woodinville / Bothell",
    region: "Eastside",
    state: "WA",
    isWa: true,
    primaryColor: "#0F766E",
    secondaryColor: "#F8FAFC",
    patterns: [/\bnorthshore\b/i, /\bfc edmonds\b/i],
  },
  {
    slug: "south-sound-fc",
    name: "South Sound / Tacoma",
    shortName: "South Sound",
    city: "Tacoma",
    region: "South Sound",
    state: "WA",
    isWa: true,
    primaryColor: "#2563EB",
    secondaryColor: "#0F172A",
    patterns: [/\bsouth sound\b/i, /\btacoma\b/i],
  },
  {
    slug: "ol-reign-academy",
    name: "Seattle Reign Academy",
    shortName: "Reign Academy",
    city: "Seattle",
    region: "Greater Seattle",
    state: "WA",
    isWa: true,
    primaryColor: "#1E3A8A",
    secondaryColor: "#D97706",
    patterns: [/\breign academy\b/i, /\bol reign\b/i],
  },
  {
    slug: "pspl-surf",
    name: "Puget Sound Surf / Rush",
    shortName: "Puget Sound",
    city: "Puget Sound",
    region: "Greater Seattle",
    state: "WA",
    isWa: true,
    primaryColor: "#0EA5E9",
    secondaryColor: "#0F172A",
    patterns: [/\bpuget sound\b/i],
  },
  // === NON-WA NORTHWEST CONFERENCE OPPONENTS (ECNL / MLS NEXT) ===
  {
    slug: "portland-timbers",
    name: "Portland Timbers",
    shortName: "Timbers",
    city: "Portland",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#00482B",
    secondaryColor: "#EAE827",
    website: "https://www.timbers.com/academy/about",
    patterns: [/\bportland timbers\b/i, /\btimbers academy\b/i],
  },
  {
    slug: "portland-thorns",
    name: "Portland Thorns Academy",
    shortName: "Thorns",
    city: "Portland",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#991B1B",
    secondaryColor: "#111827",
    website: "https://www.thorns.com/academy",
    patterns: [/\bportland thorns\b/i, /\bthorns academy\b/i],
  },
  {
    slug: "vancouver-whitecaps-fc",
    name: "Vancouver Whitecaps FC",
    shortName: "Whitecaps FC",
    city: "Vancouver, BC",
    region: "British Columbia",
    state: "BC",
    isWa: false,
    primaryColor: "#00245E",
    secondaryColor: "#9DC2EA",
    website: "https://www.whitecapsfc.com/academy/",
    patterns: [/\bvancouver whitecaps\b/i, /\bwhitecaps\b/i],
  },
  {
    slug: "oregon-premier-fc",
    name: "Oregon Premier FC",
    shortName: "Oregon Premier",
    city: "Portland Metro",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#047857",
    secondaryColor: "#0F172A",
    patterns: [/\boregon premier\b/i],
  },
  {
    slug: "portland-city-united",
    name: "Portland City United (PCU)",
    shortName: "PCU",
    city: "Portland",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#DC2626",
    secondaryColor: "#111827",
    patterns: [/\bportland city united\b/i, /\bpcu\b/i],
  },
  {
    slug: "westside-metros",
    name: "Westside Metros FC",
    shortName: "Westside Metros",
    city: "Beaverton",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#1D4ED8",
    secondaryColor: "#F8FAFC",
    website: "https://www.westsidemetros.org/",
    patterns: [/\bwestside metros\b/i, /\bwestside timbers\b/i],
  },
  {
    slug: "hillsboro-rush",
    name: "Hillsboro Rush",
    shortName: "Hillsboro Rush",
    city: "Hillsboro",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#2563EB",
    secondaryColor: "#0F172A",
    website: "https://www.hillsbororush.org/",
    patterns: [/\bhillsboro rush\b/i],
  },
  {
    slug: "oregon-surf-sc",
    name: "Oregon Surf SC",
    shortName: "Oregon Surf",
    city: "Portland Metro",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#06B6D4",
    secondaryColor: "#0F172A",
    website: "https://oregonsurf.org/",
    patterns: [/\boregon surf\b/i],
  },
  {
    slug: "saints-academy",
    name: "Saints Academy",
    shortName: "Saints Academy",
    city: "Portland",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#DC2626",
    secondaryColor: "#0F172A",
    website: "https://saintssocceracademy.org/",
    patterns: [/\bsaints academy\b/i],
  },
  {
    slug: "soccer-chance-academy",
    name: "Soccer Chance Academy",
    shortName: "Soccer Chance",
    city: "Beaverton",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#0EA5E9",
    secondaryColor: "#0F172A",
    website: "https://soccerchanceacademy.us/",
    patterns: [/\bsoccer chance\b/i],
  },
  {
    slug: "boise-timbers-thorns",
    name: "Boise Timbers | Thorns",
    shortName: "Boise Timbers",
    city: "Boise",
    region: "Idaho",
    state: "ID",
    isWa: false,
    primaryColor: "#15803D",
    secondaryColor: "#CA8A04",
    website: "https://boisetimbersthorns.org/",
    patterns: [/\bboise\b/i, /\bidaho rush\b/i],
  },
  {
    slug: "fc-portland",
    name: "FC Portland",
    shortName: "FC Portland",
    city: "Portland",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#1E3A8A",
    secondaryColor: "#F8FAFC",
    patterns: [/\bfc portland\b/i],
  },
  {
    slug: "united-pdx",
    name: "United PDX",
    shortName: "United PDX",
    city: "Portland",
    region: "Oregon",
    state: "OR",
    isWa: false,
    primaryColor: "#0284C7",
    secondaryColor: "#0F172A",
    patterns: [/\bunited pdx\b/i],
  },
  {
    slug: "mvla-soccer",
    name: "MVLA Soccer Club",
    shortName: "MVLA",
    city: "Mountain View",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#2563EB",
    secondaryColor: "#111827",
    patterns: [/\bmvla\b/i],
  },
  {
    slug: "san-jose-earthquakes",
    name: "San Jose Earthquakes",
    shortName: "Earthquakes",
    city: "San Jose",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#0067B1",
    secondaryColor: "#0F172A",
    website: "https://www.sjearthquakes.com/academy/",
    patterns: [/\bsan jose earthquakes\b/i, /\bsj earthquakes\b/i],
  },
  {
    slug: "sacramento-republic",
    name: "Sacramento Republic FC",
    shortName: "Sac Republic",
    city: "Sacramento",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#8A1538",
    secondaryColor: "#111827",
    patterns: [/\bsacramento republic\b/i],
  },
  {
    slug: "bay-area-surf",
    name: "Bay Area Surf",
    shortName: "Bay Area Surf",
    city: "San Jose",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#06B6D4",
    secondaryColor: "#0F172A",
    patterns: [/\bbay area surf\b/i],
  },
  {
    slug: "san-juan-sc",
    name: "San Juan SC",
    shortName: "San Juan SC",
    city: "Rancho Cordova",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#1D4ED8",
    secondaryColor: "#EAB308",
    patterns: [/\bsan juan\b/i],
  },
  {
    slug: "mustang-sc",
    name: "Mustang SC",
    shortName: "Mustang SC",
    city: "Danville",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#DC2626",
    secondaryColor: "#0F172A",
    patterns: [/\bmustang\b/i],
  },
  {
    slug: "santa-rosa-united",
    name: "Santa Rosa United",
    shortName: "Santa Rosa Utd",
    city: "Santa Rosa",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#15803D",
    secondaryColor: "#F8FAFC",
    patterns: [/\bsanta rosa\b/i],
  },
  {
    slug: "davis-legacy",
    name: "Davis Legacy SC",
    shortName: "Davis Legacy",
    city: "Davis",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#991B1B",
    secondaryColor: "#0F172A",
    patterns: [/\bdavis legacy\b/i],
  },
  {
    slug: "marin-fc",
    name: "Marin FC",
    shortName: "Marin FC",
    city: "Marin",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#1D4ED8",
    secondaryColor: "#F8FAFC",
    patterns: [/\bmarin fc\b/i],
  },
  {
    slug: "pleasanton-rage",
    name: "Pleasanton RAGE",
    shortName: "Pleasanton RAGE",
    city: "Pleasanton",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#EA580C",
    secondaryColor: "#0F172A",
    patterns: [/\bpleasanton rage\b/i],
  },
  {
    slug: "placer-united",
    name: "Placer United",
    shortName: "Placer Utd",
    city: "Rocklin",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#1E40AF",
    secondaryColor: "#DC2626",
    patterns: [/\bplacer united\b/i],
  },
  {
    slug: "california-odyssey",
    name: "California Odyssey",
    shortName: "CA Odyssey",
    city: "Fresno",
    region: "California",
    state: "CA",
    isWa: false,
    primaryColor: "#DC2626",
    secondaryColor: "#111827",
    patterns: [/\bcalifornia odyssey\b/i],
  },
  {
    slug: "de-anza-force",
    name: "De Anza Force",
    shortName: "De Anza Force",
    city: "Cupertino",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#1E3A8A",
    secondaryColor: "#DC2626",
    patterns: [/\bde anza\b/i],
  },
  {
    slug: "silicon-valley-sa",
    name: "Silicon Valley SA",
    shortName: "SVSA",
    city: "Palo Alto",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#0F172A",
    secondaryColor: "#38BDF8",
    patterns: [/\bsilicon valley\b/i, /\bsvsa\b/i],
  },
  {
    slug: "san-francisco-glens",
    name: "San Francisco Glens",
    shortName: "SF Glens",
    city: "San Francisco",
    region: "Northern California",
    state: "CA",
    isWa: false,
    primaryColor: "#15803D",
    secondaryColor: "#F8FAFC",
    patterns: [/\bsf glens\b/i, /\bsan francisco glens\b/i],
  },
  {
    slug: "la-galaxy",
    name: "LA Galaxy",
    shortName: "LA Galaxy",
    city: "Carson",
    region: "Southern California",
    state: "CA",
    isWa: false,
    primaryColor: "#00245D",
    secondaryColor: "#FFD200",
    website: "https://www.lagalaxy.com/academy/",
    patterns: [/\bla galaxy\b/i],
  },
  {
    slug: "los-angeles-football-club",
    name: "Los Angeles Football Club",
    shortName: "LAFC",
    city: "Los Angeles",
    region: "Southern California",
    state: "CA",
    isWa: false,
    primaryColor: "#111827",
    secondaryColor: "#C39E6D",
    website: "https://www.lafc.com/academy/",
    patterns: [/\blos angeles football club\b/i, /\blafc\b/i],
  },
  {
    slug: "san-diego-fc",
    name: "San Diego FC",
    shortName: "San Diego FC",
    city: "San Diego",
    region: "Southern California",
    state: "CA",
    isWa: false,
    primaryColor: "#041E42",
    secondaryColor: "#00A3E0",
    website: "https://www.sandiegofc.com/academy/",
    patterns: [/\bsan diego fc\b/i],
  },
  {
    slug: "real-salt-lake",
    name: "Real Salt Lake",
    shortName: "Real Salt Lake",
    city: "Herriman",
    region: "Utah",
    state: "UT",
    isWa: false,
    primaryColor: "#B30838",
    secondaryColor: "#013A81",
    website: "https://www.rsl.com/academy/",
    patterns: [/\breal salt lake\b/i, /\brsl\b/i],
  },
  {
    slug: "la-roca-fc",
    name: "La Roca FC",
    shortName: "La Roca FC",
    city: "South Weber",
    region: "Utah",
    state: "UT",
    isWa: false,
    primaryColor: "#1D4ED8",
    secondaryColor: "#FACC15",
    website: "https://larocafc.com/",
    patterns: [/\bla roca\b/i],
  },
  {
    slug: "utah-avalanche",
    name: "Utah Avalanche",
    shortName: "Utah Avalanche",
    city: "Salt Lake City",
    region: "Utah",
    state: "UT",
    isWa: false,
    primaryColor: "#0284C7",
    secondaryColor: "#0F172A",
    website: "https://utahavalanche.com/",
    patterns: [/\butah avalanche\b/i],
  },
];

const FALLBACK_COLORS = [
  "#10b981",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#f59e0b",
  "#ef4444",
  "#14b8a6",
  "#8b5cf6",
];

function colorFromSlug(slug: string): string {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return FALLBACK_COLORS[h % FALLBACK_COLORS.length];
}

function cleanClubNameFromTeam(rawTeamName: string): string {
  // Strip RCL prefixes like "A6 : " or "B2 : "
  let s = rawTeamName.replace(/^[A-Z]\d+\s*:\s*/i, "").trim();
  // Strip trailing age/gender/tier tokens
  s = s
    .replace(/\b(ECNL\s*RL|ECNL|MLS\s*NEXT|RCL|WPL|N1|GA)\b.*$/i, "")
    .replace(/\b[BG]U?\d{2}(\/\d{2})?\b.*$/i, "")
    .replace(/\b20\d{2}(\/\d{2})?[BG]?\b.*$/i, "")
    .replace(/\b(Boys|Girls|U\d{2})\b.*$/i, "")
    .replace(/[-–—:]+\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return s || rawTeamName.trim();
}

export function resolveOrCreateClub(
  rawTeamOrClubName: string,
  opts: { logoUrl?: string | null; defaultIsWa?: boolean; defaultState?: string } = {}
): ClubRow {
  const db = getDb();
  const cleaned = rawTeamOrClubName.replace(/^[A-Z]\d+\s*:\s*/i, "").trim();

  // 1. Check canonical WA & NW club registry
  for (const def of CANONICAL_CLUBS) {
    if (def.patterns.some((p) => p.test(cleaned))) {
      const existing = db.prepare("SELECT * FROM clubs WHERE slug = ?").get(def.slug) as ClubRow | undefined;
      if (existing) {
        const updates: string[] = [];
        const params: Array<string | number> = [];
        if (opts.logoUrl && !existing.logo_url) {
          updates.push("logo_url = ?");
          params.push(opts.logoUrl);
          existing.logo_url = opts.logoUrl;
        }
        if (def.website && existing.website !== def.website) {
          updates.push("website = ?");
          params.push(def.website);
          existing.website = def.website;
        }
        if (updates.length > 0) {
          params.push(existing.id);
          db.prepare(`UPDATE clubs SET ${updates.join(", ")} WHERE id = ?`).run(...params);
        }
        return existing;
      }
      db.prepare(
        `INSERT INTO clubs (slug, name, short_name, city, region, state, logo_url, primary_color, secondary_color, website, is_wa)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        def.slug,
        def.name,
        def.shortName,
        def.city,
        def.region,
        def.state,
        opts.logoUrl || null,
        def.primaryColor,
        def.secondaryColor,
        def.website || null,
        def.isWa ? 1 : 0
      );
      return db.prepare("SELECT * FROM clubs WHERE slug = ?").get(def.slug) as unknown as ClubRow;
    }
  }

  // 2. Fallback: derive clean club name from team string
  const derivedName = cleanClubNameFromTeam(cleaned);
  const slug = slugify(derivedName) || slugify(cleaned) || "unknown-club";
  const existing = db.prepare("SELECT * FROM clubs WHERE slug = ?").get(slug) as ClubRow | undefined;
  if (existing) {
    if (opts.logoUrl && !existing.logo_url) {
      db.prepare("UPDATE clubs SET logo_url = ? WHERE id = ?").run(opts.logoUrl, existing.id);
      existing.logo_url = opts.logoUrl;
    }
    return existing;
  }

  const isWa = opts.defaultIsWa ?? false;
  const state = opts.defaultState || (isWa ? "WA" : "NW");
  const region = isWa ? "Washington" : "Northwest / National";

  db.prepare(
    `INSERT INTO clubs (slug, name, short_name, city, region, state, logo_url, primary_color, secondary_color, website, is_wa)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    slug,
    derivedName,
    derivedName.length > 22 ? derivedName.slice(0, 20) + "…" : derivedName,
    "",
    region,
    state,
    opts.logoUrl || null,
    colorFromSlug(slug),
    "#0f172a",
    null,
    isWa ? 1 : 0
  );

  return db.prepare("SELECT * FROM clubs WHERE slug = ?").get(slug) as unknown as ClubRow;
}

/**
 * Refresh verified websites, cities, and regions for existing clubs matching CANONICAL_CLUBS.
 */
export function syncCanonicalClubMetadata(): { updated: number } {
  const db = getDb();
  const rows = db.prepare("SELECT id, slug, name, city, region, state, website FROM clubs").all() as unknown as Array<{
    id: number;
    slug: string;
    name: string;
    city: string;
    region: string;
    state: string;
    website: string | null;
  }>;

  let updated = 0;
  const updateStmt = db.prepare(
    "UPDATE clubs SET city = ?, region = ?, state = ?, website = ? WHERE id = ?"
  );

  for (const row of rows) {
    const def =
      CANONICAL_CLUBS.find((c) => c.slug === row.slug) ||
      CANONICAL_CLUBS.find((c) => c.patterns.some((p) => p.test(row.name)));
    if (!def) continue;

    const nextCity = def.city || row.city;
    const nextRegion = def.region || row.region;
    const nextState = def.state || row.state;
    const nextWebsite = def.website ?? row.website;

    if (
      nextCity !== row.city ||
      nextRegion !== row.region ||
      nextState !== row.state ||
      nextWebsite !== row.website
    ) {
      updateStmt.run(nextCity, nextRegion, nextState, nextWebsite, row.id);
      updated += 1;
    }
  }
  return { updated };
}

export function normalizeAgeGroup(raw: string): string {
  const m = raw.match(/U?(\d{2})(?:\s*\/\s*(\d{2}))?/i);
  if (!m) {
    const yr = raw.match(/\b(20)?(0[789]|1[0-8])\b/);
    if (yr) {
      const birthYear = parseInt(yr[2], 10) + 2000;
      const age = 2027 - birthYear;
      if (age >= 8 && age <= 19) return `U${age}`;
    }
    return raw.trim().toUpperCase();
  }
  if (m[2]) return `U${m[1]}/${m[2]}`;
  return `U${m[1]}`;
}
