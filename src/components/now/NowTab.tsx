import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from "lucide-react";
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
import { buildAuroraTonightPlan } from "@/lib/auroraTimeline";
import { AuroraTimelineCard } from "./AuroraTimelineCard";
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
  const [showSkyDetails, setShowSkyDetails] = useState(false);

  const isLive = dataMode === "live";
  const weatherLive = weather.source === "live";
  const auroraLive = aurora.source === "live";
  const hasFallback = isLive && (!weatherLive || !auroraLive);

  const isSummerMode = activeSeason === "summer" || astronomy.isMidnightSun;
  const isBrightAllNight = isLive && (isSummerMode || !astronomy.hasDarkNightTonight);
  const isDarkNow = !isLive || (astronomy.isDarkEnough && !isSummerMode);
  const isDaylightBeforeDark =
    isLive && !isDarkNow && !isBrightAllNight && astronomy.hasDarkNightTonight;

  const tonightPlan = useMemo(
    () => buildAuroraTonightPlan(weather, aurora, astronomy, verdict, isLive),
    [weather, aurora, astronomy, verdict, isLive]
  );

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
        : `Bright polar nights (min ${astronomy.minSunAltitudeDeg}°)`;
    }
    if (isDaylightBeforeDark) {
      return `Dark ${astronomy.darkStartsAt ? `from ${astronomy.darkStartsAt} CET` : "later"} · ${syncedLabel}`;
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

  const kpSummary = aurora.kp !== null ? `Kp ${aurora.kp.toFixed(1)}` : "Kp —";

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
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[11px] font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-60"
          >
            <RefreshCw
              strokeWidth={1.85}
              className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>{isRefreshing ? "Syncing" : "Refresh"}</span>
          </button>
        ) : (
          <button
            id="return-to-live-btn"
            type="button"
            onClick={() => onSelectDataMode("live")}
            className="inline-flex min-h-8 shrink-0 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-[11px] font-semibold text-[var(--text-primary)]"
          >
            Back to Live
          </button>
        )}
      </div>

      {/* Midnight Sun / Bright Summer Nights OR Unified Aurora Forecast */}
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
        </>
      ) : (
        <>
          {/* 1. ONE Unified Hero Card: Live Lapporten Sky + Verdict + 3-Check Gate + 12h Timeline + Spots */}
          <AuroraTimelineCard
            plan={tonightPlan}
            verdict={verdict}
            weather={weather}
            onOpenSpots={onOpenSpots}
          />

          {/* 2. Live Sky Webcams (IRF All-Sky + Björkliden Video + Lights Over Lapland) */}
          <LiveWebcamCard />

          {/* 3. Strong Aurora Lock-Screen Push Alerts */}
          <AuroraAlertCard />

          {/* 4. Clean Collapsible Sky Details Drawer (keeps main screen calm & un-chaotic) */}
          <section
            aria-label="Detailed clouds, moon, and solar wind telemetry"
            className="space-y-3"
          >
            <button
              type="button"
              id="aurora-sky-details-toggle"
              aria-expanded={showSkyDetails}
              onClick={() => setShowSkyDetails((v) => !v)}
              className="surface-card flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] text-[var(--accent-sky)]">
                  <SlidersHorizontal strokeWidth={1.9} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    Sky Details, Clouds &amp; Solar Data
                  </p>
                  <p className="mono-num mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                    Clouds {weather.clouds.total}% · Moon{" "}
                    {astronomy.moonIlluminationPct}% · {kpSummary}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[var(--text-muted)]">
                {showSkyDetails ? (
                  <ChevronUp strokeWidth={2} className="h-4 w-4" />
                ) : (
                  <ChevronDown strokeWidth={2} className="h-4 w-4" />
                )}
              </span>
            </button>

            {showSkyDetails && (
              <div className="space-y-3">
                {isDarkNow && (
                  <CompassDial
                    compass={verdict.compass}
                    tone={verdict.tone}
                  />
                )}
                <CloudLayers weather={weather} />
                <MoonCard astronomy={astronomy} />
                <TechDrawer aurora={aurora} />
              </div>
            )}
          </section>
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
