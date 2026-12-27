import { Clock, RefreshCw, Sparkles, Sun } from "lucide-react";
import type {
  AstronomyData,
  AuroraSnapshot,
  DataMode,
  SeasonId,
  VerdictResult,
  WeatherSnapshot,
} from "@/lib/types";
import { DEMO_SCENARIO_LIST } from "@/data/demoScenarios";
import { formatAbiskoTime } from "@/lib/astronomy";
import { VerdictCard } from "./VerdictCard";
import { CompassDial } from "./CompassDial";
import { CloudLayers } from "./CloudLayers";
import { MoonCard } from "./MoonCard";
import { TechDrawer } from "./TechDrawer";
import { AuroraAlertCard } from "./AuroraAlertCard";
import { LiveWebcamCard } from "./LiveWebcamCard";

interface NowTabProps {
  verdict: VerdictResult;
  tonightVerdict: VerdictResult;
  weather: WeatherSnapshot;
  aurora: AuroraSnapshot;
  astronomy: AstronomyData;
  activeSeason?: SeasonId;
  dataMode: DataMode;
  isRefreshing: boolean;
  lastSyncedAt: string | null;
  onRefreshLive: () => void;
  onSelectDataMode: (mode: DataMode) => void;
  onOpenSpots: () => void;
}

export function NowTab({
  verdict,
  tonightVerdict,
  weather,
  aurora,
  astronomy,
  activeSeason = "winter",
  dataMode,
  isRefreshing,
  lastSyncedAt,
  onRefreshLive,
  onSelectDataMode,
  onOpenSpots,
}: NowTabProps) {
  const isLive = dataMode === "live";
  const weatherLive = weather.source === "live";
  const auroraLive = aurora.source === "live";
  const hasFallback = isLive && (!weatherLive || !auroraLive);

  const isSummerMode = activeSeason === "summer" || astronomy.isMidnightSun;
  const isBrightAllNight = isLive && (isSummerMode || !astronomy.hasDarkNightTonight);
  const isDarkNow = !isLive || (astronomy.isDarkEnough && !isSummerMode);
  const isDaylightBeforeDark =
    isLive && !isDarkNow && !isBrightAllNight && astronomy.hasDarkNightTonight;

  // Never override the main live VerdictCard with a fake "Go Outside Now" while it is bright!
  const displayedVerdict = verdict;

  const outlookLabel = (() => {
    if (tonightVerdict.skyVisual === "storm") return "Strong activity possible";
    if (tonightVerdict.tone === "go") return "Promising after dark";
    if (tonightVerdict.tone === "wait") {
      return tonightVerdict.skyVisual === "aurora"
        ? "Possible in cloud gaps"
        : "Quiet solar wind so far";
    }
    return "Cloudy after dark";
  })();

  const outlookAccent =
    tonightVerdict.tone === "go"
      ? "var(--accent-go)"
      : tonightVerdict.tone === "wait"
        ? "var(--accent-wait)"
        : "var(--accent-stop)";

  const outlookSoft =
    tonightVerdict.tone === "go"
      ? "var(--accent-go-soft)"
      : tonightVerdict.tone === "wait"
        ? "var(--accent-wait-soft)"
        : "var(--accent-stop-soft)";

  const syncedLabel = (() => {
    if (!lastSyncedAt) return "Syncing live feeds…";
    const d = new Date(lastSyncedAt);
    if (Number.isNaN(d.getTime())) return "Live feeds synced";
    return `Updated ${formatAbiskoTime(d)} CET`;
  })();

  const liveStatusText = (() => {
    if (!isLive) {
      return `Night Preview · ${DEMO_SCENARIO_LIST.find((s) => s.id === dataMode)?.name ?? "Demo"}`;
    }
    if (isBrightAllNight) {
      return isSummerMode
        ? "Midnight Sun · Too bright for aurora"
        : `Bright polar nights (min ${astronomy.minSunAltitudeDeg}°) · No darkness tonight`;
    }
    if (isDaylightBeforeDark) {
      return `Too bright now · Dark ${astronomy.darkStartsAt ? `from ${astronomy.darkStartsAt} CET` : "later"} · ${syncedLabel}`;
    }
    if (weatherLive && auroraLive) {
      return `Live · MET & NOAA · ${syncedLabel}`;
    }
    if (weatherLive && !auroraLive) {
      return "Live MET Weather · Solar feed retrying";
    }
    if (!weatherLive && auroraLive) {
      return "Live NOAA Solar · Weather retrying";
    }
    return "Offline · Fallback estimate";
  })();

  return (
    <div className="space-y-4">
      {/* Quiet Live / Demo Status Strip */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{
              background: !isLive
                ? "var(--accent-sky)"
                : isBrightAllNight
                  ? "var(--text-muted)"
                  : isDaylightBeforeDark
                    ? "var(--accent-wait)"
                    : hasFallback
                      ? "var(--accent-wait)"
                      : "var(--accent-go)",
            }}
          />
          <span className="truncate">{liveStatusText}</span>
        </div>

        {isLive ? (
          <button
            id="live-refresh-btn"
            type="button"
            onClick={onRefreshLive}
            disabled={isRefreshing}
            aria-label="Refresh live weather and solar wind data"
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-60"
          >
            <RefreshCw
              strokeWidth={1.75}
              className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>{isRefreshing ? "Syncing" : "Refresh"}</span>
          </button>
        ) : (
          <button
            id="return-to-live-btn"
            type="button"
            onClick={() => onSelectDataMode("live")}
            className="inline-flex min-h-8 shrink-0 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-[11px] font-medium text-[var(--text-primary)]"
          >
            Back to Live
          </button>
        )}
      </div>

      {/* Midnight Sun OR Bright Spring/Summer Polar Nights (sun never drops below -10°) */}
      {isBrightAllNight ? (
        <>
          <section
            id="aurora-daylight-notice"
            className="surface-card space-y-5 p-6 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-wait-soft)] text-[var(--accent-wait)]">
              <Sun strokeWidth={1.7} className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <p className="mono-num text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {isSummerMode
                  ? "Midnight Sun · 68.35° N"
                  : `Bright Polar Nights · Min Sun ${astronomy.minSunAltitudeDeg}°`}
              </p>
              <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                {isSummerMode
                  ? "Too Bright — Aurora Returns in Late August"
                  : "Too Bright All Night for Aurora"}
              </h1>
              <p className="mx-auto max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
                {isSummerMode
                  ? "Abisko has continuous daylight from late May to mid-August, so the sky stays too bright for Northern Lights. Dark aurora nights return in late August."
                  : `At 68.35° N the sun only dips to ${astronomy.minSunAltitudeDeg}° tonight — never reaching the −10° darkness needed to see Northern Lights. Dark aurora skies return in late August.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={onOpenSpots}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                Browse 8 Viewpoints
              </button>
              <button
                type="button"
                id="preview-night-forecast-btn"
                onClick={() => onSelectDataMode("blue-hole")}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  background: "var(--accent-go-soft)",
                  color: "var(--accent-go)",
                }}
              >
                <Sparkles strokeWidth={1.75} className="h-3.5 w-3.5" />
                <span>Preview Winter Night</span>
              </button>
            </div>
          </section>

          <LiveWebcamCard />
          <AuroraAlertCard />
          <CloudLayers weather={weather} />
          <MoonCard astronomy={astronomy} />
          <TechDrawer aurora={aurora} />
        </>
      ) : (
        <>
          {/* Honest Main Verdict Card (Shows "Too Bright Now" during daylight; live verdict at night) */}
          <VerdictCard
            verdict={displayedVerdict}
            weather={weather}
            onOpenSpots={onOpenSpots}
          />

          {/* Dedicated After-Dark Outlook Card (ONLY shown during daylight when darkness WILL arrive tonight) */}
          {isDaylightBeforeDark && (
            <section
              id="aurora-daylight-preview-banner"
              aria-label="Tonight after dark outlook"
              className="surface-card space-y-3 p-4"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      background: outlookSoft,
                      color: outlookAccent,
                    }}
                  >
                    <Clock strokeWidth={1.85} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
                      After Dark Outlook ·{" "}
                      {astronomy.darkStartsAt
                        ? `From ${astronomy.darkStartsAt} CET`
                        : "Tonight"}
                    </p>
                    <p
                      className="mt-0.5 text-sm font-bold"
                      style={{ color: outlookAccent }}
                    >
                      {outlookLabel}
                    </p>
                  </div>
                </div>
                <span className="mono-num shrink-0 rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--text-secondary)]">
                  {astronomy.shortWaitForDark ?? "Tonight"}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {tonightVerdict.tone === "go"
                  ? `It is not fully dark yet (sun at ${astronomy.sunAltitudeDeg > 0 ? `+${astronomy.sunAltitudeDeg}` : astronomy.sunAltitudeDeg}°), but current solar wind (Bz ${aurora.bz > 0 ? `+${aurora.bz.toFixed(1)}` : aurora.bz.toFixed(1)} nT, Kp ${aurora.kp.toFixed(1)}) and projected clouds look favorable once full darkness arrives.`
                  : `It is not fully dark yet (sun at ${astronomy.sunAltitudeDeg > 0 ? `+${astronomy.sunAltitudeDeg}` : astronomy.sunAltitudeDeg}°). Based on current solar wind (Bz ${aurora.bz > 0 ? `+${aurora.bz.toFixed(1)}` : aurora.bz.toFixed(1)} nT) and evening cloud forecast: ${tonightVerdict.subline}`}
              </p>
            </section>
          )}

          {/* Live Lights Over Lapland Abisko Webcam */}
          <LiveWebcamCard />

          {/* Strong Aurora Lock-Screen Push Alerts */}
          <AuroraAlertCard />

          {/* Only show live compass when sky is dark (or in night preview demo) */}
          {isDarkNow && (
            <CompassDial
              compass={displayedVerdict.compass}
              tone={displayedVerdict.tone}
            />
          )}

          <CloudLayers weather={weather} />

          <MoonCard astronomy={astronomy} />

          <TechDrawer aurora={aurora} />
        </>
      )}

      {/* Subtle footer scenario switcher */}
      <div className="px-1 pt-1 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <span>Preview:</span>
          <button
            type="button"
            onClick={() => onSelectDataMode("live")}
            className="rounded-full px-2.5 py-1 font-medium transition-colors"
            style={{
              background: isLive ? "var(--bg-surface-elevated)" : "transparent",
              color: isLive ? "var(--text-primary)" : "var(--text-muted)",
            }}
          >
            Live
          </button>
          {DEMO_SCENARIO_LIST.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectDataMode(s.id)}
              className="rounded-full px-2.5 py-1 font-medium transition-colors"
              style={{
                background:
                  dataMode === s.id
                    ? "var(--bg-surface-elevated)"
                    : "transparent",
                color:
                  dataMode === s.id
                    ? "var(--text-primary)"
                    : "var(--text-muted)",
              }}
            >
              {s.shortLabel}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
