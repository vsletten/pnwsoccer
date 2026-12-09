export function LeaguePill({ slug, label, compact = false }: { slug: string; label?: string; compact?: boolean }) {
  const styles: Record<string, string> = {
    "mls-next": "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
    ecnl: "bg-amber-500/15 text-amber-300 border-amber-500/35",
    rcl: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
    wpl: "bg-violet-500/15 text-violet-300 border-violet-500/35",
  };

  const defaultLabels: Record<string, string> = {
    "mls-next": "MLS NEXT",
    ecnl: "ECNL",
    rcl: "RCL",
    wpl: "WPL",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border font-bold tracking-wide uppercase ${
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]"
      } ${styles[slug] || "bg-slate-700/40 text-slate-300 border-slate-600/40"}`}
    >
      {label || defaultLabels[slug] || slug}
    </span>
  );
}

export function FormPills({ form }: { form: string }) {
  if (!form) return <span className="text-xs text-slate-500">—</span>;
  return (
    <div className="inline-flex items-center gap-1">
      {form.split("").map((ch, idx) => {
        const cls =
          ch === "W"
            ? "bg-emerald-500/25 text-emerald-300 border-emerald-500/40"
            : ch === "D"
              ? "bg-amber-500/20 text-amber-300 border-amber-500/35"
              : "bg-rose-500/20 text-rose-300 border-rose-500/35";
        return (
          <span
            key={idx}
            className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center border ${cls}`}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
}
