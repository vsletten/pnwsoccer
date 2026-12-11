import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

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
  const ip = getClientIp(req);
  if (checkRateLimit({ bucket: "weather", ip, windowMs: 60_000, maxPerIp: 60, maxGlobal: 300 })) {
    return NextResponse.json({ available: false }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const rawLat = Number(searchParams.get("lat") ?? "47.61");
  const rawLng = Number(searchParams.get("lng") ?? "-122.33");
  const date = searchParams.get("date");

  // Validate finite North America bounds (covers PNW + national showcase travel hubs)
  if (
    !Number.isFinite(rawLat) ||
    !Number.isFinite(rawLng) ||
    rawLat < 24 ||
    rawLat > 60 ||
    rawLng < -135 ||
    rawLng > -65
  ) {
    return NextResponse.json({ available: false }, { status: 400 });
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ available: false });
  }

  // Open-Meteo free forecast supports up to 16 days ahead
  const diffDays = (new Date(`${date}T12:00:00Z`).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  if (diffDays < -1 || diffDays > 15) {
    return NextResponse.json({ available: false });
  }

  // Round to 2 decimal places (~1.1 km) to prevent cache-busting query variations
  const lat = rawLat.toFixed(2);
  const lng = rawLng.toFixed(2);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&start_date=${date}&end_date=${date}`;
    const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return NextResponse.json({ available: false });
    const data = await res.json();
    const daily = data.daily;
    if (!daily?.time?.length) return NextResponse.json({ available: false });

    const code = Number(daily.weather_code[0] ?? 0);

    // Optional PNW Air Quality (US AQI) via Open-Meteo Air Quality API for dates within 4 days
    let aqi: number | null = null;
    let aqiLabel: string | null = null;
    if (diffDays >= -1 && diffDays <= 4) {
      try {
        const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&hourly=us_aqi&timezone=America%2FLos_Angeles&start_date=${date}&end_date=${date}`;
        const aqiRes = await fetch(aqiUrl, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3000) });
        if (aqiRes.ok) {
          const aqiData = await aqiRes.json();
          const vals: number[] = Array.isArray(aqiData?.hourly?.us_aqi)
            ? aqiData.hourly.us_aqi.filter((v: unknown) => typeof v === "number" && Number.isFinite(v))
            : [];
          if (vals.length > 0) {
            aqi = Math.round(Math.max(...vals));
            aqiLabel =
              aqi <= 50
                ? "Good"
                : aqi <= 100
                  ? "Moderate"
                  : aqi <= 150
                    ? "USG (Smoke Watch)"
                    : "Unhealthy";
          }
        }
      } catch {
        // fail silently; weather still returns cleanly
      }
    }

    return NextResponse.json({
      available: true,
      date,
      condition: WMO_LABELS[code] || "PNW Sky",
      tempHighF: Math.round(daily.temperature_2m_max[0]),
      tempLowF: Math.round(daily.temperature_2m_min[0]),
      rainChance: Math.round(daily.precipitation_probability_max[0] ?? 0),
      windMph: Math.round(daily.wind_speed_10m_max[0] ?? 0),
      aqi,
      aqiLabel,
    });
  } catch {
    return NextResponse.json({ available: false });
  }
}
