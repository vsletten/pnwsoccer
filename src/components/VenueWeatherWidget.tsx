"use client";

import { useEffect, useState } from "react";
import { CloudRain, Wind, Sun, Thermometer, Activity } from "lucide-react";

interface DayForecast {
  label: string;
  date: string;
  available: boolean;
  condition?: string;
  tempHighF?: number;
  tempLowF?: number;
  rainChance?: number;
  windMph?: number;
  aqi?: number | null;
  aqiLabel?: string | null;
}

interface VenueWeatherWidgetProps {
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
}

function getNextMatchdayDates(): Array<{ label: string; date: string }> {
  const now = new Date();
  const fmtIso = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  const fmtLabel = (d: Date) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(d);

  const days: Array<{ label: string; date: string }> = [];
  const seen = new Set<string>();
  const addDay = (offset: number, prefix?: string) => {
    const d = new Date(now.getTime() + offset * 86400_000);
    const iso = fmtIso(d);
    if (seen.has(iso)) return;
    seen.add(iso);
    days.push({ label: prefix ? `${prefix} · ${fmtLabel(d)}` : fmtLabel(d), date: iso });
  };

  addDay(0, "Today");
  for (let i = 1; i <= 7; i++) {
    const d = new Date(now.getTime() + i * 86400_000);
    const wd = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short" }).format(d);
    if (wd === "Sat" || wd === "Sun") addDay(i);
    if (days.length >= 3) break;
  }
  return days;
}

function aqiBadgeStyle(aqi: number): string {
  if (aqi <= 50) return "bg-emerald-500/15 text-emerald-300 border-emerald-400/30";
  if (aqi <= 100) return "bg-amber-500/15 text-amber-200 border-amber-400/30";
  return "bg-rose-500/20 text-rose-200 border-rose-400/40";
}

export function VenueWeatherWidget({ title, subtitle, lat, lng }: VenueWeatherWidgetProps) {
  const [forecasts, setForecasts] = useState<DayForecast[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const targets = getNextMatchdayDates();
    Promise.all(
      targets.map(async (t) => {
        try {
          const r = await fetch(`/api/weather?lat=${lat}&lng=${lng}&date=${t.date}`);
          const data = await r.json();
          return { label: t.label, date: t.date, ...data } as DayForecast;
        } catch {
          return { label: t.label, date: t.date, available: false } as DayForecast;
        }
      })
    ).then((res) => {
      setForecasts(res);
      setLoading(false);
    });
  }, [lat, lng]);

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-5 text-xs text-slate-400">
        Loading live pitch forecast &amp; PNW air quality via Open-Meteo...
      </div>
    );
  }

  const valid = forecasts.filter((f) => f.available);
  if (valid.length === 0) return null;

  return (
    <section className="glass-panel rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <h2 className="font-display italic font-extrabold text-xl text-white flex items-center gap-2 uppercase">
          <CloudRain className="w-5 h-5 text-cyan-400" />
          {title}
        </h2>
        <span className="text-[11px] text-slate-400">Live Weather &amp; AQI via Open-Meteo · {subtitle}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {valid.map((f) => (
          <div key={f.date} className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-cyan-300">{f.label}</div>
              {f.aqi != null && (
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border tabular-nums ${aqiBadgeStyle(f.aqi)}`}
                  title={`US Air Quality Index: ${f.aqi} (${f.aqiLabel})`}
                >
                  <Activity className="w-2.5 h-2.5" /> AQI {f.aqi}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-sm font-semibold text-white flex items-center gap-1.5">
                {(f.rainChance ?? 0) >= 40 ? (
                  <CloudRain className="w-4 h-4 text-cyan-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-300" />
                )}
                {f.condition}
              </span>
              <span className="font-display italic font-extrabold text-lg text-white tabular-nums">
                {f.tempHighF}°<span className="text-slate-500 font-normal text-sm">/{f.tempLowF}°</span>
              </span>
            </div>
            <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Thermometer className="w-3 h-3 text-emerald-400" />
                Rain {f.rainChance ?? 0}%
              </span>
              <span className="inline-flex items-center gap-1">
                <Wind className="w-3 h-3 text-slate-400" />
                Wind {f.windMph ?? 0} mph
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
