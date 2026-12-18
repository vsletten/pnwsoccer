"use client";

import { useEffect, useState } from "react";
import { CloudRain, Wind, Sun, Droplets, Activity, AlertTriangle, Flame } from "lucide-react";
import { aqiBadgeClasses, classifyUsAqi, type WeatherInfo } from "@/lib/weather";

interface DayForecast extends WeatherInfo {
  label: string;
  date: string;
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
      <section
        className="glass-panel rounded-2xl p-5 min-h-[212px] flex flex-col justify-between gap-4"
        aria-busy="true"
        aria-label={`Loading ${title}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-1.5">
            <div className="h-4 w-48 rounded bg-slate-800/90 animate-pulse" />
            <div className="h-3 w-36 rounded bg-slate-800/60 animate-pulse" />
          </div>
          <span className="text-[11px] text-slate-400">Loading Open-Meteo conditions…</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5 h-[116px] animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  const valid = forecasts.filter((f) => f.available);
  if (valid.length === 0) return null;

  const isSmokeSeason = valid.some((f) => f.isSmokeSeason);
  const maxAqi = valid.reduce<number | null>((acc, f) => {
    if (f.aqi == null) return acc;
    return acc == null ? f.aqi : Math.max(acc, f.aqi);
  }, null);
  const topAdvisory =
    valid.find((f) => f.fieldAdvisory?.level === "alert")?.fieldAdvisory ??
    valid.find((f) => f.fieldAdvisory?.level === "caution")?.fieldAdvisory ??
    null;

  return (
    <section className="glass-panel rounded-2xl p-5 min-h-[212px]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display italic font-extrabold text-xl text-white flex items-center gap-2 uppercase">
            <CloudRain className="w-5 h-5 text-cyan-400" />
            {title}
          </h2>
          {isSmokeSeason && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-400/35">
              <Flame className="w-3 h-3" /> PNW Smoke Season Watch
            </span>
          )}
        </div>
        <span className="text-[11px] text-slate-400">Rain · Wind · US AQI via Open-Meteo · {subtitle}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {valid.map((f) => {
          const aqiInfo = f.aqi != null ? classifyUsAqi(f.aqi) : null;
          const wetPitch = (f.rainChance ?? 0) >= 50;
          const gustyWind = (f.windMph ?? 0) >= 15;
          return (
            <div key={f.date} className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-cyan-300">{f.label}</div>
                {f.aqi != null && aqiInfo && (
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border tabular-nums ${aqiBadgeClasses(f.aqi)}`}
                    title={`US AQI ${f.aqi} (${aqiInfo.label})${f.pm25 != null ? ` · PM2.5 ${f.pm25} µg/m³` : ""} — ${aqiInfo.advisory}`}
                  >
                    <Activity className="w-2.5 h-2.5 shrink-0" />
                    AQI {f.aqi} · {aqiInfo.shortLabel}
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
              <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-400 tabular-nums">
                <span className={`inline-flex items-center gap-1 ${wetPitch ? "text-cyan-300 font-semibold" : ""}`}>
                  <Droplets className="w-3 h-3 text-cyan-400" />
                  Rain {f.rainChance ?? 0}%
                </span>
                <span className={`inline-flex items-center gap-1 ${gustyWind ? "text-amber-200 font-semibold" : ""}`}>
                  <Wind className="w-3 h-3 text-slate-400" />
                  Wind {f.windMph ?? 0} mph
                </span>
                {f.pm25 != null && (f.aqi ?? 0) > 50 && (
                  <span className="text-amber-300/90">PM2.5 {f.pm25}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {topAdvisory && (
        <div
          className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2 border ${
            topAdvisory.level === "alert"
              ? "bg-rose-500/15 border-rose-500/35 text-rose-200"
              : "bg-amber-500/10 border-amber-400/30 text-amber-200"
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">{topAdvisory.label}:</strong>{" "}
            <span className="text-slate-200/90">{topAdvisory.detail}</span>
          </div>
        </div>
      )}

      {!topAdvisory && isSmokeSeason && maxAqi != null && (
        <div className="mt-3 text-[11px] text-slate-400 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            PNW Wildfire Smoke Monitor active (Aug–Sep peak): Air quality is currently clean (max AQI {maxAqi}). WYS/WIAA
            smoke cancellations typically trigger at AQI 151+.
          </span>
        </div>
      )}
    </section>
  );
}
