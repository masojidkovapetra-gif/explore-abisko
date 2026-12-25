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

  const isSummerSeason = activeSeason === "summer" || astronomy.isMidnightSun;
  const isDarkNow = !isLive || astronomy.isDarkEnough;
  const isDaylightPreview = isLive && !isDarkNow && !isSummerSeason;

  const displayedVerdict = isDaylightPreview ? tonightVerdict : verdict;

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
    if (isSummerSeason) {
      return "Midnight Sun · Too bright for aurora";
    }
    if (isDaylightPreview) {
      return `Too bright now · Tonight's outlook · ${syncedLabel}`;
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
                : isSummerSeason
                  ? "var(--text-muted)"
                  : isDaylightPreview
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

      {/* Summer Midnight Sun: honestly explain no dark sky tonight */}
      {isLive && isSummerSeason ? (
        <section
          id="aurora-daylight-notice"
          className="surface-card space-y-5 p-6 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]">
            <Sun strokeWidth={1.6} className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <p className="mono-num text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Midnight Sun · 68.35° N
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Aurora Returns in Autumn
            </h1>
            <p className="mx-auto max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
              Abisko has continuous daylight from late May to mid-August, so the
              sky stays too bright for Northern Lights. Dark aurora nights
              return in late August and September.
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
              <span>Preview Night Forecast</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Daylight Upcoming-Night Forecast Banner */}
          {isDaylightPreview && (
            <section
              id="aurora-daylight-preview-banner"
              className="surface-card flex items-start gap-3 p-4"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: "var(--accent-wait-soft)",
                  color: "var(--accent-wait)",
                }}
              >
                <Clock strokeWidth={1.75} className="h-4 w-4" />
              </div>
              <div className="min-w-0 text-xs leading-relaxed">
                <p className="font-semibold text-[var(--text-primary)]">
                  Too bright right now — dark{" "}
                  {astronomy.shortWaitForDark ?? "tonight"}
                  {astronomy.darkStartsAt
                    ? ` (from ${astronomy.darkStartsAt} CET)`
                    : ""}
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  The sun is currently at {astronomy.sunAltitudeDeg}° (
                  {astronomy.skyState}). Here&apos;s how tonight&apos;s forecast
                  looks once darkness arrives:
                </p>
              </div>
            </section>
          )}

          <VerdictCard
            verdict={displayedVerdict}
            weather={weather}
            onOpenSpots={onOpenSpots}
          />

          <CompassDial
            compass={displayedVerdict.compass}
            tone={displayedVerdict.tone}
          />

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
