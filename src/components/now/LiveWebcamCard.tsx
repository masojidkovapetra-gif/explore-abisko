import { useEffect, useRef, useState } from "react";
import { ExternalLink, Radio, RefreshCw, Sparkles, Video } from "lucide-react";

type CamTab = "allsky" | "bjorkliden";

const BJORKLIDEN_LIVE_EMBED =
  "https://www.youtube-nocookie.com/embed/0pE2DNIcqoI?rel=0&modestbranding=1&playsinline=1";

function formatClock(ms: number): string {
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function LiveWebcamCard() {
  const [activeCam, setActiveCam] = useState<CamTab>("allsky");
  const [cacheBust, setCacheBust] = useState<number>(() => Date.now());
  const [imgError, setImgError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Auto-refresh IRF All-Sky live camera image every 60 seconds
  useEffect(() => {
    if (activeCam !== "allsky") return;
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
  }, [activeCam]);

  const allSkySrc = `https://www.irf.se/alis/allsky/krn/latest_medium.jpeg?t=${cacheBust}`;

  const handleRefreshAllSky = () => {
    setIsRefreshing(true);
    setImgError(false);
    setCacheBust(Date.now());
    clearTimer();
    timeoutRef.current = window.setTimeout(() => setIsRefreshing(false), 6000);
  };

  return (
    <section
      id="lights-over-lapland-webcam"
      aria-label="Live Lapland sky webcams"
      className="surface-card scroll-mt-16 overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              background: "var(--accent-go-soft)",
              color: "var(--accent-go)",
            }}
          >
            <Video strokeWidth={1.9} className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Live Sky Cams
              </h2>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-red-400">
                <Radio strokeWidth={2.2} className="h-2.5 w-2.5" />
                Live
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Real-time sky over Lapland &amp; Torneträsk
            </p>
          </div>
        </div>

        {activeCam === "allsky" && (
          <button
            type="button"
            onClick={handleRefreshAllSky}
            disabled={isRefreshing}
            aria-label="Refresh live all-sky camera"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition-all hover:text-[var(--text-primary)] active:scale-95 disabled:opacity-75"
          >
            <RefreshCw
              strokeWidth={1.9}
              className={`h-3 w-3 ${isRefreshing ? "animate-spin text-[var(--accent-go)]" : ""}`}
            />
            <span>{isRefreshing ? "Updating…" : "Refresh"}</span>
          </button>
        )}
      </div>

      {/* Reliable Camera Switcher */}
      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
        <button
          type="button"
          onClick={() => setActiveCam("allsky")}
          className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
          style={{
            background:
              activeCam === "allsky"
                ? "var(--accent-go)"
                : "var(--bg-surface-elevated)",
            color:
              activeCam === "allsky" ? "#071A17" : "var(--text-secondary)",
          }}
        >
          All-Sky Aurora Cam (IRF)
        </button>
        <button
          type="button"
          onClick={() => setActiveCam("bjorkliden")}
          className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
          style={{
            background:
              activeCam === "bjorkliden"
                ? "var(--accent-go)"
                : "var(--bg-surface-elevated)",
            color:
              activeCam === "bjorkliden" ? "#071A17" : "var(--text-secondary)",
          }}
        >
          Björkliden / Lapporten Video
        </button>
      </div>

      {/* Live Viewport */}
      {activeCam === "allsky" ? (
        <div className="relative flex aspect-square max-h-[340px] w-full items-center justify-center overflow-hidden bg-black">
          {imgError ? (
            <div className="space-y-2 p-6 text-center text-xs text-white/80">
              <p>Could not load the IRF live sky snapshot right now.</p>
              <button
                type="button"
                onClick={handleRefreshAllSky}
                className="rounded-full bg-white/15 px-3 py-1.5 font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : (
            <img
              src={allSkySrc}
              alt="Live 360° all-sky aurora camera from Swedish Institute of Space Physics (IRF Kiruna)"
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
          <span className="pointer-events-none absolute bottom-2.5 left-3 rounded-full bg-black/72 px-2.5 py-0.5 text-[10px] font-semibold text-white/92 backdrop-blur-sm">
            {isRefreshing
              ? "Checking IRF Kiruna…"
              : lastUpdated
                ? `Checked ${lastUpdated} · IRF updates ~60s`
                : "Updates ~60s · IRF Sony α7s"}
          </span>
        </div>
      ) : (
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <iframe
            src={BJORKLIDEN_LIVE_EMBED}
            title="Live Björkliden & Lake Torneträsk Webcam"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        </div>
      )}

      {/* Direct 1-Tap Link to Lights Over Lapland Official STF Abisko Webcams */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-xs">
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
          <span>Open Live Cams</span>
          <ExternalLink strokeWidth={2} className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
}
