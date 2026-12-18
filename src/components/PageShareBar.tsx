"use client";

import { useMemo, useState } from "react";
import { Check, Copy, QrCode, Share2, X } from "lucide-react";
import { generateQrMatrix } from "@/lib/qr-svg";

interface PageShareBarProps {
  /** Canonical path starting with "/", e.g. "/tournaments/pacnw-winter-classic-w1-2027" */
  path: string;
  /** Short human-readable title used in share sheet and QR dialog */
  title: string;
  /** Optional campaign slug for UTM attribution (e.g. "tournament", "venue", "club", "guide") */
  campaign?: string;
  compact?: boolean;
}

const BASE = "https://pnwsoccer.ai";

export function PageShareBar({ path, title, campaign = "team_share", compact = false }: PageShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const shareUrl = useMemo(() => {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const sep = cleanPath.includes("?") ? "&" : "?";
    return `${BASE}${cleanPath}${sep}utm_source=share&utm_medium=team_chat&utm_campaign=${encodeURIComponent(campaign)}`;
  }, [path, campaign]);

  const qrMatrix = useMemo(() => (qrOpen ? generateQrMatrix(shareUrl) : null), [qrOpen, shareUrl]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard denial
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${title} | PNW Soccer`,
          text: `${title} — PNW Soccer`,
          url: shareUrl,
        });
        return;
      } catch {
        // user canceled or unsupported — fall back to copy
      }
    }
    await handleCopy();
  }

  return (
    <>
      <div className="inline-flex flex-wrap items-center gap-1.5 print:hidden">
        <button
          type="button"
          onClick={handleNativeShare}
          className={`inline-flex items-center gap-1.5 rounded-xl font-semibold border transition cursor-pointer ${
            compact
              ? "px-2.5 py-1.5 text-[11px] bg-emerald-500/12 text-emerald-300 border-emerald-400/30 hover:bg-emerald-500/20"
              : "px-3 py-1.5 text-xs bg-emerald-500/15 text-emerald-300 border-emerald-400/35 hover:bg-emerald-500/25"
          }`}
          title="Share link with your team chat (TeamSnap, PlayMetrics, WhatsApp, SMS)"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share with Team</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 rounded-xl font-semibold border transition cursor-pointer ${
            compact
              ? "px-2.5 py-1.5 text-[11px] bg-slate-900/90 text-slate-300 border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200"
              : "px-3 py-1.5 text-xs bg-slate-900/90 text-slate-200 border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200"
          }`}
          title="Copy UTM-tagged share link"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied!" : "Copy Link"}</span>
        </button>

        <button
          type="button"
          onClick={() => setQrOpen(true)}
          className={`inline-flex items-center gap-1.5 rounded-xl font-semibold border transition cursor-pointer ${
            compact
              ? "px-2.5 py-1.5 text-[11px] bg-slate-900/90 text-slate-300 border-slate-700 hover:border-amber-400/50 hover:text-amber-200"
              : "px-3 py-1.5 text-xs bg-slate-900/90 text-slate-200 border-slate-700 hover:border-amber-400/50 hover:text-amber-200"
          }`}
          title="Show scannable sideline QR code"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>QR</span>
        </button>
      </div>

      {qrOpen && qrMatrix && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setQrOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`QR code for ${title}`}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#091426] border border-slate-700 shadow-2xl p-5 space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 text-left">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">
                  Sideline QR Code · pnwsoccer.ai
                </div>
                <div className="font-bold text-white text-sm leading-snug mt-0.5 truncate">{title}</div>
              </div>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label="Close QR dialog"
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mx-auto w-56 h-56 rounded-xl bg-white p-3 flex items-center justify-center shadow-inner">
              <svg
                viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                className="w-full h-full"
                shapeRendering="crispEdges"
                role="img"
                aria-label={`QR code linking to ${shareUrl}`}
              >
                <rect width={qrMatrix.length} height={qrMatrix.length} fill="#ffffff" />
                {qrMatrix.map((row, r) =>
                  row.map((dark, c) =>
                    dark ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#060d18" /> : null
                  )
                )}
              </svg>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Let another parent scan this from the sideline to jump straight to this page.
            </p>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Link Copied!" : "Copy Share Link"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
