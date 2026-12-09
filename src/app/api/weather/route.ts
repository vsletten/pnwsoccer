import { NextResponse } from "next/server";

const WMO_LABELS: Record<number, string> = {
  0: "Clear",
  1: "Mainly Clear",
  2: "Partly Cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Fog",
  51: "Light Drizzle",
  53: "Drizzle",
  55: "Heavy Drizzle",
  61: "Light Rain",
  63: "Rain",
  65: "Heavy Rain",
  71: "Light Snow",
  80: "Rain Showers",
  81: "Showers",
  82: "Heavy Showers",
  95: "Thunderstorm",
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat") || "47.6062");
  const lng = Number(searchParams.get("lng") || "-122.3321");
  const date = searchParams.get("date");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ available: false });
  }

  // Open-Meteo free forecast supports up to 16 days ahead
  const diffDays = (new Date(`${date}T12:00:00Z`).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  if (diffDays < -1 || diffDays > 15) {
    return NextResponse.json({ available: false });
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&start_date=${date}&end_date=${date}`;
    const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return NextResponse.json({ available: false });
    const data = await res.json();
    const daily = data.daily;
    if (!daily?.time?.length) return NextResponse.json({ available: false });

    const code = Number(daily.weather_code[0] ?? 0);
    return NextResponse.json({
      available: true,
      date,
      condition: WMO_LABELS[code] || "PNW Sky",
      tempHighF: Math.round(daily.temperature_2m_max[0]),
      tempLowF: Math.round(daily.temperature_2m_min[0]),
      rainChance: Math.round(daily.precipitation_probability_max[0] ?? 0),
      windMph: Math.round(daily.wind_speed_10m_max[0] ?? 0),
    });
  } catch {
    return NextResponse.json({ available: false });
  }
}
