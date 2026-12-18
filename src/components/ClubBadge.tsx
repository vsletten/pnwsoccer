"use client";

import { useState } from "react";

interface ClubBadgeProps {
  name: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\b(Soccer Club|Football Club|FC|SC|Premier|Youth|Academy)\b/gi, "")
    .trim();
  const words = (cleaned || name).split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || "WA").slice(0, 2).toUpperCase();
}

const SIZE_CLASSES = {
  xs: "w-6 h-6 text-[10px]",
  sm: "w-8 h-8 text-xs",
  md: "w-11 h-11 text-sm",
  lg: "w-16 h-16 text-xl",
};

const SIZE_PX = {
  xs: 24,
  sm: 32,
  md: 44,
  lg: 64,
};

export function ClubBadge({ name, logoUrl, primaryColor = "#10b981", size = "md" }: ClubBadgeProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const cls = SIZE_CLASSES[size];
  const px = SIZE_PX[size];

  if (logoUrl && !imgFailed) {
    return (
      <div
        className={`${cls} rounded-xl bg-white/95 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-sm ring-1 ring-white/20`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={name}
          width={px}
          height={px}
          className="w-full h-full object-contain"
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  const color = primaryColor || "#10b981";
  return (
    <div
      className={`${cls} rounded-xl flex items-center justify-center shrink-0 font-display font-extrabold tracking-tight text-white shadow-inner ring-1 ring-white/15`}
      style={{
        background: `linear-gradient(135deg, ${color}dd 0%, #0b1526 100%)`,
      }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
