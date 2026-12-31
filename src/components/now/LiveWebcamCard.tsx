import { useEffect, useRef, useState } from "react";
import { ExternalLink, Radio, RefreshCw, Sparkles, Video } from "lucide-react";
import { ABISKO_AI_IMAGE_URL, fetchAbiskoCameraAi } from "@/lib/liveFeeds";
import type { AbiskoCameraAiSnapshot } from "@/lib/types";

function formatClock(ms: number): string {
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatCetTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export function LiveWebcamCard() {
  const [cacheBust, setCacheBust] = useState<number>(() => Date.now());
  const [imgError, setImgError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [abiskoAi, setAbiskoAi] = useState<AbiskoCameraAiSnapshot | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => {
    let cancelled = false;
    void fetchAbiskoCameraAi().then((snap) => {
      if (!cancelled && snap) setAbiskoAi(snap);
    });
    return () => {
      cancelled = true;
    };
  }, [cacheBust]);

  // Auto-refresh Abisko AI all-sky image & status every 60 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setIsRefreshing(true);
      setCacheBust(Date.now());
      setImgError(false);
      clearTimer();
      timeoutRef.current = window.setTimeout(() => setIsRefreshing(false), 6000);
    }, 60_000);
    return () => {
      clearInterval(timer);
      clearTimer();
    };
  }, []);

  const allSkySrc = `${ABISKO_AI_IMAGE_URL}?t=${cacheBust}`;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setImgError(false);
    setCacheBust(Date.now());
    clearTimer();
    timeoutRef.current = window.setTimeout(() => setIsRefreshing(false), 6000);
  };

  const aiToneStyle = (() => {
    if (!abiskoAi) return { bg: "rgba(255,255,255,0.08)", fg: "#E2E8F0" };
    if (abiskoAi.arc + abiskoAi.discrete >= 40 || abiskoAi.auroraTotalPct >= 60) {
      return { bg: "rgba(16,185,129,0.22)", fg: "#6EE7B7" };
    }
    if (abiskoAi.clear >= 40) {
      return { bg: "rgba(56,189,248,0.18)", fg: "#7DD3FC" };
    }
    if (abiskoAi.duskDawn >= 40 || abiskoAi.auroraBright >= 40) {
      return { bg: "rgba(251,191,36,0.18)", fg: "#FCD34D" };
    }
    return { bg: "rgba(148,163,184,0.2)", fg: "#CBD5E1" };
  })();

  return (
    <section
      id="lights-over-lapland-webcam"
      aria-label="Live Abisko sky camera"
      className="surface-card scroll-mt-16 overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
            style={{
              background: "var(--accent-go-soft)",
              color: "var(--accent-go)",
            }}
          >
            <Video strokeWidth={1.9} className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[13px] font-bold text-[var(--text-primary)]">
                Live Abisko Sky
              </h2>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-red-400">
                <Radio strokeWidth={2.2} className="h-2.5 w-2.5" />
                Live
              </span>
            </div>
            <p className="text-[10.5px] text-[var(--text-muted)]">
              Tromsø AI all-sky check · Abisko
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          aria-label="Refresh live Abisko AI camera"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--text-secondary)] transition-all hover:text-[var(--text-primary)] active:scale-95 disabled:opacity-75"
        >
          <RefreshCw
            strokeWidth={1.9}
            className={`h-3 w-3 ${isRefreshing ? "animate-spin text-[var(--accent-go)]" : ""}`}
          />
          <span>{isRefreshing ? "…" : "Refresh"}</span>
        </button>
      </div>

      {/* Single Clean Abisko AI All-Sky Viewport */}
      <div className="relative flex aspect-[4/3] max-h-[260px] w-full items-center justify-center overflow-hidden bg-black">
        {imgError ? (
          <div className="space-y-2 p-6 text-center text-xs text-white/80">
            <p>Could not load the Abisko AI snapshot right now.</p>
            <button
              type="button"
              onClick={handleRefresh}
              className="rounded-full bg-white/15 px-3 py-1.5 font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <img
            src={allSkySrc}
            alt="Live Abisko all-sky aurora camera classified by Tromsø AI (UEC)"
            onLoad={() => {
              clearTimer();
              setIsRefreshing(false);
              setLastUpdated(formatClock(Date.now()));
            }}
            onError={() => {
              clearTimer();
              setIsRefreshing(false);
              setImgError(true);
            }}
            className={`h-full w-full object-contain transition-opacity duration-300 ${
              isRefreshing ? "opacity-60" : "opacity-100"
            }`}
          />
        )}

        {abiskoAi && (
          <span
            className="pointer-events-none absolute top-2.5 left-3 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold backdrop-blur-md"
            style={{ background: aiToneStyle.bg, color: aiToneStyle.fg }}
          >
            {abiskoAi.topLabel} {abiskoAi.topPct}%
          </span>
        )}

        <span className="pointer-events-none absolute bottom-2 left-3 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
          {isRefreshing
            ? "Updating Abisko AI…"
            : abiskoAi
              ? `${formatCetTime(abiskoAi.capturedAtUtc)} CET · ${abiskoAi.ageMinutes}m ago`
              : lastUpdated
                ? `Checked ${lastUpdated}`
                : "Abisko all-sky · Tromsø AI"}
        </span>

        <a
          href="https://tromsoe-ai.cei.uec.ac.jp/#/"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-3 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 backdrop-blur-sm hover:text-emerald-200"
        >
          <span>Tromsø AI</span>
          <ExternalLink strokeWidth={2} className="h-2.5 w-2.5" />
        </a>
      </div>

      {/* Lights Over Lapland (STF Abisko) 1-Tap Link */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles
            strokeWidth={1.9}
            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-go)]"
          />
          <span className="truncate font-medium text-[var(--text-secondary)]">
            Lights Over Lapland (STF Abisko)
          </span>
        </div>
        <a
          href="https://lightsoverlapland.com/aurora-webcam/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-transform active:scale-95"
          style={{
            background: "var(--accent-go-soft)",
            color: "var(--accent-go)",
          }}
        >
          <span>LOL Cam</span>
          <ExternalLink strokeWidth={2} className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
}
