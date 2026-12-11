"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, Compass, Scale } from "lucide-react";

export function TryoutsSubnav() {
  const pathname = usePathname();

  const tabs = [
    {
      href: "/tryouts",
      label: "Tryout Hub & Finder",
      shortLabel: "Tryout Hub",
      description: "28 WA clubs · dates, fields, fees & coach bios",
      icon: Compass,
      active: pathname === "/tryouts",
    },
    {
      href: "/tryouts/compare",
      label: "Side-by-Side Club Compare",
      shortLabel: "Compare Clubs",
      description: "Live age-group ladders, commute & fee models",
      icon: Scale,
      active: pathname.startsWith("/tryouts/compare"),
    },
    {
      href: "/tryouts/guide",
      label: "Parent Decision Guide",
      shortLabel: "Parent Guide",
      description: "Preference-based checklists & questions to ask",
      icon: ClipboardCheck,
      active: pathname.startsWith("/tryouts/guide"),
    },
  ];

  return (
    <nav aria-label="Tryout Hub sections" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-2xl p-3.5 sm:p-4 border transition flex items-start gap-3 ${
              tab.active
                ? "bg-emerald-500/15 border-emerald-400/50 shadow-lg shadow-emerald-500/10"
                : "glass-panel border-slate-800 hover:border-slate-700 hover:bg-slate-900/80"
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                tab.active
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-800/90 text-slate-300 border border-slate-700"
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className={`text-sm font-bold leading-tight ${tab.active ? "text-emerald-200" : "text-white"}`}>
                {tab.label}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{tab.description}</div>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
