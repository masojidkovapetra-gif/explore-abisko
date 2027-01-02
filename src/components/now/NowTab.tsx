import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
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
import { LiveWebcamCard } from "./LiveWebcamCard";

import type { TempUnit, WindUnit } from "@/lib/appPrefs";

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
  tempUnit?: TempUnit;
  windUnit?: WindUnit;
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
  tempUnit = "C",
  windUnit = "ms",
  onRefreshLive,
  onSelectDataMode,
  onOpenSpots,
}: NowTabProps) {
  const [showSkyDetails, setShowSkyDetails] = useState(false);

  const isLive = dataMode === "live";

  const isSummerMode = activeSeason === "summer" || astronomy.isMidnightSun;
  const isBrightAllNight = isLive && (isSummerMode || !astronomy.hasDarkNightTonight);
  const isDarkNow = !isLive || (astronomy.isDarkEnough && !isSummerMode);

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

  const kpSummary = aurora.kp !== null ? `Kp ${aurora.kp.toFixed(1)}` : "Kp —";

  return (
    <div className="space-y-4">
      {/* Only show a compact notice if user explicitly switched into a Demo Preview scenario */}
      {!isLive && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs">
          <span className="truncate font-medium text-[var(--text-secondary)]">
            Preview:{" "}
            <strong className="text-[var(--text-primary)]">
              {DEMO_SCENARIO_LIST.find((s) => s.id === dataMode)?.name ?? "Demo"}
            </strong>
          </span>
          <button
            id="return-to-live-btn"
            type="button"
            onClick={() => onSelectDataMode("live")}
            className="shrink-0 rounded-full bg-[var(--accent-go-soft)] px-3 py-1 text-[11px] font-bold text-[var(--accent-go)]"
          >
            Back to Live
          </button>
        </div>
      )}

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
        </>
      ) : (
        <>
          <div className="space-y-4 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch lg:gap-5 lg:space-y-0">
            {/* 1. Unified Hero Card: Live Lapporten Sky + Verdict + 3-Check Gate + 12h Timeline + Spots */}
            <AuroraTimelineCard
              plan={tonightPlan}
              verdict={verdict}
              weather={weather}
              tempUnit={tempUnit}
              windUnit={windUnit}
              onOpenSpots={onOpenSpots}
              isRefreshing={isRefreshing}
              onRefreshLive={isLive ? onRefreshLive : undefined}
            />

            {/* 2. Live Abisko AI All-Sky Camera + Lights Over Lapland */}
            <LiveWebcamCard />
          </div>

          {/* 3. Clean Collapsible Sky Details Drawer (hides technical MET/NOAA feed metadata & telemetry by default) */}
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

                {/* Tucked-away Feed Status & Scenario Simulator */}
                <div className="surface-card space-y-2.5 p-3.5 text-center text-[11px] text-[var(--text-muted)]">
                  <p className="mono-num">
                    Live sources: MET Norway &amp; NOAA SWPC · {syncedLabel}
                  </p>
                  <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
                    <span>Simulate sky:</span>
                    <button
                      type="button"
                      onClick={() => onSelectDataMode("live")}
                      className="rounded-full px-2.5 py-1 font-medium transition-colors"
                      style={{
                        background: isLive
                          ? "var(--bg-surface-elevated)"
                          : "transparent",
                        color: isLive
                          ? "var(--text-primary)"
                          : "var(--text-muted)",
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
            )}
          </section>
        </>
      )}
    </div>
  );
}
