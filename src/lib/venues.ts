export interface VenueCoords {
  name: string;
  city: string;
  lat: number;
  lng: number;
  patterns: RegExp[];
}

export const WA_VENUES: VenueCoords[] = [
  { name: "Starfire Sports Complex", city: "Tukwila, WA", lat: 47.4694, lng: -122.2481, patterns: [/starfire/i] },
  { name: "60 Acres Park", city: "Redmond, WA", lat: 47.7056, lng: -122.1422, patterns: [/60\s*acres/i, /sixty\s*acres/i] },
  { name: "Marymoor Park", city: "Redmond, WA", lat: 47.6634, lng: -122.1176, patterns: [/marymoor/i] },
  { name: "Preston Athletic Fields", city: "Preston, WA", lat: 47.5236, lng: -121.9339, patterns: [/preston/i] },
  { name: "Kasch Park", city: "Everett, WA", lat: 47.9219, lng: -122.2469, patterns: [/kasch/i] },
  { name: "Washington Premier Complex", city: "Puyallup, WA", lat: 47.1844, lng: -122.3408, patterns: [/wpfc/i, /washington premier/i, /riverside.*puyallup/i] },
  { name: "Ravensdale Park", city: "Ravensdale, WA", lat: 47.3536, lng: -121.9772, patterns: [/ravensdale/i] },
  { name: "Magnuson Park", city: "Seattle, WA", lat: 47.6797, lng: -122.2539, patterns: [/magnuson/i] },
  { name: "Genesee Playfield", city: "Seattle, WA", lat: 47.5628, lng: -122.2784, patterns: [/genesee/i] },
  { name: "Lower Woodland", city: "Seattle, WA", lat: 47.6694, lng: -122.3435, patterns: [/woodland/i] },
  { name: "Interbay Athletic Complex", city: "Seattle, WA", lat: 47.6462, lng: -122.3788, patterns: [/interbay/i] },
  { name: "Delridge Playfield", city: "Seattle, WA", lat: 47.5624, lng: -122.3627, patterns: [/delridge/i] },
  { name: "Loyal Heights", city: "Seattle, WA", lat: 47.6844, lng: -122.3849, patterns: [/loyal heights/i] },
  { name: "Stoddard / Meadowbrook", city: "Seattle, WA", lat: 47.7058, lng: -122.2927, patterns: [/meadowbrook/i, /shoreline/i] },
  { name: "Longacres (Sounders Performance Center)", city: "Renton, WA", lat: 47.4605, lng: -122.2415, patterns: [/longacres/i, /sounders.*performance/i, /providence swedish/i] },
  { name: "Renton Memorial Stadium", city: "Renton, WA", lat: 47.4793, lng: -122.2121, patterns: [/renton memorial/i] },
  { name: "French Field", city: "Kent, WA", lat: 47.3812, lng: -122.2165, patterns: [/french field/i] },
  { name: "Wilson Playfields", city: "Kent, WA", lat: 47.3792, lng: -122.1704, patterns: [/wilson playfield/i] },
  { name: "Celebration Park", city: "Federal Way, WA", lat: 47.3095, lng: -122.3204, patterns: [/celebration park/i] },
  { name: "Sehmel Homestead Park", city: "Gig Harbor, WA", lat: 47.3492, lng: -122.6331, patterns: [/sehmel/i] },
  { name: "Regional Athletic Complex (RAC)", city: "Lacey, WA", lat: 47.0644, lng: -122.7611, patterns: [/regional athletic/i, /\brac\b/i, /lacey/i] },
  { name: "Dwight Merkel Sports Complex", city: "Spokane, WA", lat: 47.7053, lng: -117.4694, patterns: [/dwight merkel/i, /merkel/i, /spokane/i] },
  { name: "Polo Fields / Plantes Ferry", city: "Spokane Valley, WA", lat: 47.6881, lng: -117.2435, patterns: [/plantes ferry/i, /polo fields/i] },
  { name: "Kamiakin High School", city: "Kennewick, WA", lat: 46.2015, lng: -119.2022, patterns: [/kamiakin/i, /kennewick/i, /tri-cities/i] },
  { name: "Stocker Fields", city: "Snohomish, WA", lat: 47.9082, lng: -122.0942, patterns: [/stocker/i] },
  { name: "Skagit River Park", city: "Burlington, WA", lat: 48.4631, lng: -122.3237, patterns: [/skagit/i] },
  { name: "Civic Field / Phillips 66", city: "Bellingham, WA", lat: 48.7519, lng: -122.4567, patterns: [/phillips 66/i, /bellingham/i, /whatcom/i] },
  { name: "Harmony Sports Complex", city: "Vancouver, WA", lat: 45.6358, lng: -122.5176, patterns: [/harmony/i, /vancouver,?\s*wa/i] },
  { name: "Kitsap / Gordon Field", city: "Bremerton, WA", lat: 47.6012, lng: -122.6656, patterns: [/gordon field/i, /kitsap/i, /silverdale/i] },
  { name: "Sozo Sports Complex", city: "Yakima, WA", lat: 46.5641, lng: -120.5261, patterns: [/sozo/i, /yakima/i] },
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

export function googleMapsUrl(venueName?: string | null, fieldName?: string | null, address?: string | null): string | null {
  const parts = [venueName, fieldName, address].filter((x) => x && x.trim().length > 0);
  if (parts.length === 0) return null;
  const query = parts.join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query + (/\bWA\b|Washington|OR\b|CA\b|BC\b/i.test(query) ? "" : " Washington"))}`;
}
