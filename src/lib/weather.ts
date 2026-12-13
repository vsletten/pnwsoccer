export type AqiLevel = "good" | "moderate" | "usg" | "unhealthy" | "very_unhealthy";

export interface FieldAdvisory {
  level: "ok" | "caution" | "alert";
  label: string;
  detail: string;
}

export interface WeatherInfo {
  available: boolean;
  date?: string;
  condition?: string;
  tempHighF?: number;
  tempLowF?: number;
  rainChance?: number;
  windMph?: number;
  aqi?: number | null;
  aqiLabel?: string | null;
  aqiLevel?: AqiLevel | null;
  aqiAdvisory?: string | null;
  pm25?: number | null;
  isSmokeSeason?: boolean;
  fieldAdvisory?: FieldAdvisory | null;
}

export interface AqiClassification {
  level: AqiLevel;
  label: string;
  shortLabel: string;
  advisory: string;
}

/**
 * Returns true during the Pacific Northwest late-summer / early-fall wildfire smoke window (Aug–Sep peak, Jul–Oct extended).
 */
export function isPnwSmokeSeason(isoDate?: string | null): boolean {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const month = Number.parseInt(isoDate.slice(5, 7), 10);
  return month >= 7 && month <= 10;
}

export function classifyUsAqi(aqi: number): AqiClassification {
  if (aqi <= 50) {
    return {
      level: "good",
      label: "Good",
      shortLabel: "Good",
      advisory: "Clean PNW air — no smoke impact expected.",
    };
  }
  if (aqi <= 100) {
    return {
      level: "moderate",
      label: "Moderate",
      shortLabel: "Moderate",
      advisory: "Light haze possible — sensitive players keep inhalers handy.",
    };
  }
  if (aqi <= 150) {
    return {
      level: "usg",
      label: "USG · Smoke Watch",
      shortLabel: "Smoke Watch",
      advisory: "Wildfire smoke elevated (AQI 101–150) — expect extra water breaks and monitor club/WYS alerts.",
    };
  }
  if (aqi <= 200) {
    return {
      level: "unhealthy",
      label: "Unhealthy · Smoke Alert",
      shortLabel: "Smoke Alert",
      advisory: "Unhealthy air quality (151+) — WYS/WIAA air quality thresholds often cancel or move games indoors.",
    };
  }
  return {
    level: "very_unhealthy",
    label: "Very Unhealthy · Smoke Hazard",
    shortLabel: "Smoke Hazard",
    advisory: "Hazardous smoke (201+) — outdoor youth play should be cancelled or relocated indoors.",
  };
}

export function buildPnwFieldAdvisory(input: {
  rainChance?: number;
  windMph?: number;
  tempHighF?: number;
  aqi?: number | null;
}): FieldAdvisory | null {
  const { rainChance = 0, windMph = 0, tempHighF, aqi } = input;

  if (aqi != null && aqi >= 151) {
    return {
      level: "alert",
      label: "Smoke Alert · Check Match Status",
      detail: classifyUsAqi(aqi).advisory,
    };
  }
  if (aqi != null && aqi >= 101) {
    return {
      level: "caution",
      label: "Smoke Watch (AQI 101+)",
      detail: classifyUsAqi(aqi).advisory,
    };
  }
  if (rainChance >= 65 && windMph >= 15) {
    return {
      level: "alert",
      label: "Wet & Gusty Pitch",
      detail: "Heavy PNW rain and strong wind — pack rain shells, extra dry socks, and weighted sideline gear.",
    };
  }
  if (rainChance >= 55) {
    return {
      level: "caution",
      label: "Rain Gear Recommended",
      detail: "High rain probability — pack waterproof jacket, towel, and dry sideline layers.",
    };
  }
  if (windMph >= 18) {
    return {
      level: "caution",
      label: "Gusty Wind",
      detail: "Breezy open-field conditions — secure canopies and bring a windbreaker.",
    };
  }
  if (tempHighF != null && tempHighF <= 43) {
    return {
      level: "caution",
      label: "Cold Sideline",
      detail: "Chilly PNW kickoff — bring gloves, warm-up layers, and hot drinks.",
    };
  }
  return null;
}

export function aqiBadgeClasses(aqi: number): string {
  if (aqi <= 50) return "bg-emerald-500/15 text-emerald-300 border-emerald-400/35";
  if (aqi <= 100) return "bg-amber-500/15 text-amber-200 border-amber-400/35";
  if (aqi <= 150) return "bg-orange-500/20 text-orange-200 border-orange-400/45";
  return "bg-rose-500/20 text-rose-200 border-rose-400/45";
}
