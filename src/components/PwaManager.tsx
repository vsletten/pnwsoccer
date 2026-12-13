"use client";

import { useEffect, useState } from "react";
import { Download, Share, Smartphone, WifiOff, X, PlusSquare } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPromptGlobal: BeforeInstallPromptEvent | null = null;

function detectIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return isIOS;
}

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * Registers the PNW Soccer service worker for sideline offline caching,
 * captures beforeinstallprompt, and shows a subtle offline indicator when disconnected.
 */
export function PwaManager() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // fail silently on unsupported contexts
      });
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptGlobal = e as BeforeInstallPromptEvent;
      window.dispatchEvent(new CustomEvent("pnw-install-available"));
    };

    const onAppInstalled = () => {
      deferredPromptGlobal = null;
      window.dispatchEvent(new CustomEvent("pnw-install-completed"));
    };

    const updateOnline = () => setOffline(!navigator.onLine);
    updateOnline();

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full bg-amber-950/95 border border-amber-500/45 text-amber-200 text-xs font-semibold shadow-xl flex items-center gap-2 backdrop-blur-md print:hidden">
      <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span>Offline sideline mode · Cached schedules &amp; venues remain available</span>
    </div>
  );
}

/**
 * Clean "Add to Home Screen" button for Footer & My Family Hub.
 * Triggers native install dialog on Android/Chrome/Edge, or shows a crisp 2-step iOS Safari guide.
 */
export function PwaInstallButton({ compact = false }: { compact?: boolean }) {
  const [canInstallNative, setCanInstallNative] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);

  useEffect(() => {
    setIsStandalone(detectStandalone());
    setIsIos(detectIosSafari());
    if (deferredPromptGlobal) setCanInstallNative(true);

    const onAvailable = () => setCanInstallNative(true);
    const onCompleted = () => {
      setCanInstallNative(false);
      setIsStandalone(true);
      setInstalledNow(true);
    };
    window.addEventListener("pnw-install-available", onAvailable);
    window.addEventListener("pnw-install-completed", onCompleted);
    return () => {
      window.removeEventListener("pnw-install-available", onAvailable);
      window.removeEventListener("pnw-install-completed", onCompleted);
    };
  }, []);

  if (isStandalone && !installedNow) return null;

  const handleClick = async () => {
    if (deferredPromptGlobal) {
      try {
        await deferredPromptGlobal.prompt();
        const choice = await deferredPromptGlobal.userChoice;
        if (choice.outcome === "accepted") {
          deferredPromptGlobal = null;
          setCanInstallNative(false);
          setInstalledNow(true);
        }
        return;
      } catch {
        // fallback to guide
      }
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? "inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold transition cursor-pointer"
            : "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15 font-bold text-sm transition cursor-pointer"
        }
        title="Install PNW Soccer to your phone home screen for one-tap sideline access"
      >
        {canInstallNative ? (
          <Download className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
        ) : (
          <Smartphone className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
        )}
        {installedNow ? "Installed!" : "Add to Home Screen"}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Add PNW Soccer to Home Screen"
        >
          <div
            className="glass-panel rounded-2xl max-w-sm w-full p-5 border-emerald-500/35 shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400">
                  One-Tap Sideline App
                </div>
                <h3 className="font-display italic font-extrabold text-2xl text-white mt-0.5">
                  ADD TO HOME SCREEN
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Install PNW Soccer as a fast home-screen app with offline schedule &amp; field-guide caching — zero App
              Store download needed.
            </p>

            {isIos ? (
              <ol className="space-y-2.5 text-xs text-slate-200">
                <li className="flex items-start gap-2.5 rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                  <Share className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">1.</strong> Tap the <strong className="text-cyan-300">Share</strong>{" "}
                    icon in Safari&rsquo;s bottom bar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                  <PlusSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">2.</strong> Scroll down and tap{" "}
                    <strong className="text-emerald-300">Add to Home Screen</strong>, then tap{" "}
                    <strong className="text-white">Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-slate-200">
                <li className="flex items-start gap-2.5 rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                  <Smartphone className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">1.</strong> Open your browser menu (<strong>⋮</strong> in Chrome or{" "}
                    <strong>Share</strong> on iPhone/iPad).
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                  <PlusSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">2.</strong> Select{" "}
                    <strong className="text-emerald-300">Install App</strong> or{" "}
                    <strong className="text-emerald-300">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
