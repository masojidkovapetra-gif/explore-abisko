import {
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudSun,
  Compass,
  Leaf,
  Map,
  Mountain,
  RefreshCw,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  TrainFront,
  Utensils,
} from "lucide-react";
import type {
  AstronomyData,
  DoCategory,
  MainTabId,
  SeasonId,
  VerdictResult,
  WeatherSnapshot,
} from "@/lib/types";
import { computeFeelsLikeC, windCompassLabel } from "@/lib/liveFeeds";
import { SEASONS, getLayeringAdvice, getSeasonProfile } from "@/lib/seasons";
import { HIKES } from "@/data/hikes";
import { EAT_PLACES, STAY_PLACES } from "@/data/stayAndEat";

interface TodayTabProps {
  weather: WeatherSnapshot;
  astronomy: AstronomyData;
  verdict: VerdictResult;
  isDarkForAurora: boolean;
  activeSeason: SeasonId;
  detectedSeason: SeasonId;
  onSelectSeason: (season: SeasonId) => void;
  isRefreshing: boolean;
  onRefreshLive: () => void;
  onOpenTab: (tab: MainTabId) => void;
  onOpenDoCategory: (cat: DoCategory, openMap?: boolean) => void;
  onOpenPlanSection: (section: "transport" | "seasons" | "safety") => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

const SEASON_ICONS: Record<SeasonId, typeof Snowflake> = {
  winter: Snowflake,
  spring: CloudSun,
  summer: Sun,
  autumn: Leaf,
};

function WeatherGlyph({ code }: { code: string }) {
  const lower = code.toLowerCase();
  if (lower.includes("snow") || lower.includes("sleet")) {
    return (
      <CloudSnow
        strokeWidth={1.75}
        className="h-4 w-4 text-[var(--season-primary)]"
      />
    );
  }
  if (lower.includes("rain")) {
    return (
      <CloudRain
        strokeWidth={1.75}
        className="h-4 w-4 text-[var(--season-primary)]"
      />
    );
  }
  if (lower.includes("clear") || lower.includes("fair")) {
    return (
      <Sun
        strokeWidth={1.75}
        className="h-4 w-4 text-[var(--season-primary)]"
      />
    );
  }
  return (
    <Cloud
      strokeWidth={1.75}
      className="h-4 w-4 text-[var(--text-secondary)]"
    />
  );
}

export function TodayTab({
  weather,
  astronomy,
  verdict,
  isDarkForAurora,
  activeSeason,
  detectedSeason,
  onSelectSeason,
  isRefreshing,
  onRefreshLive,
  onOpenTab,
  onOpenDoCategory,
  onOpenPlanSection,
  savedIds,
  onToggleSave,
}: TodayTabProps) {
  const feelsLike = computeFeelsLikeC(weather.temperatureC, weather.windSpeedMs);
  const season = getSeasonProfile(activeSeason);
  const layering = getLayeringAdvice(feelsLike, activeSeason);
  const isPreviewingOtherSeason = activeSeason !== detectedSeason;

  const verdictAccent =
    verdict.tone === "go"
      ? { fg: "var(--accent-go)", bg: "var(--accent-go-soft)" }
      : verdict.tone === "wait"
        ? { fg: "var(--accent-wait)", bg: "var(--accent-wait-soft)" }
        : { fg: "var(--text-secondary)", bg: "var(--bg-surface-elevated)" };

  const seasonalHikes = HIKES.filter((h) =>
    h.seasons.includes(activeSeason)
  ).slice(0, 3);

  const savedLookup = savedIds
    .map((id) => {
      const h = HIKES.find((x) => x.id === id);
      if (h)
        return {
          id,
          name: h.name,
          meta: `${h.distanceKm} · ${h.duration}`,
          tab: "do" as MainTabId,
        };
      const s = STAY_PLACES.find((x) => x.id === id);
      if (s)
        return {
          id,
          name: s.name,
          meta: `${s.hubLabel} · Stay`,
          tab: "stay" as MainTabId,
        };
      const e = EAT_PLACES.find((x) => x.id === id);
      if (e)
        return {
          id,
          name: e.name,
          meta: `${e.hubLabel} · ${e.kind}`,
          tab: "stay" as MainTabId,
        };
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const ActiveSeasonIcon = SEASON_ICONS[season.id];

  return (
    <div className="space-y-4">
      {/* Minimalist Photographic Seasonal Hero */}
      <section className="surface-card overflow-hidden">
        <div className="relative h-64 w-full overflow-hidden">
          <img
            key={season.id}
            src={season.heroImage}
            alt={season.heroAlt}
            className="night-media-filter animate-photo-reveal h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,14,24,0.18) 0%, rgba(8,14,24,0.34) 48%, var(--season-scrim) 100%)",
            }}
          />

          {/* Top overlay bar */}
          <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              <ActiveSeasonIcon strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
              <span>
                {season.shortName} · {season.months}
              </span>
            </span>

            <button
              type="button"
              id="today-refresh-weather"
              onClick={onRefreshLive}
              disabled={isRefreshing}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md transition-opacity hover:bg-black/55"
            >
              <RefreshCw
                strokeWidth={1.75}
                className={`h-3 w-3 shrink-0 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>{weather.source === "live" ? "Live MET" : "Sync"}</span>
            </button>
          </div>

          {/* Bottom hero title + weather */}
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/75">
                Swedish Lapland
              </p>
              <h1 className="mt-0.5 text-2xl leading-tight font-bold tracking-tight text-white">
                Explore Abisko
              </h1>
              <p className="mt-0.5 text-xs text-white/85">
                {astronomy.localDateStr} · {astronomy.skyState}
              </p>
            </div>

            <div className="shrink-0 rounded-2xl bg-black/38 px-3 py-2 text-right backdrop-blur-md">
              <div className="mono-num text-[28px] leading-none font-bold text-white">
                {weather.temperatureC > 0
                  ? `+${weather.temperatureC}`
                  : weather.temperatureC}
                °
              </div>
              <p className="mono-num mt-1 whitespace-nowrap text-[10px] text-white/80">
                Feels {feelsLike > 0 ? `+${feelsLike}` : feelsLike}° ·{" "}
                {weather.windSpeedMs}m/s {windCompassLabel(weather.windDirectionDeg)}
              </p>
            </div>
          </div>
        </div>

        {/* Clean 4-Season Selector */}
        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              {isPreviewingOtherSeason ? `${season.name}` : "Season"}
            </span>
            {isPreviewingOtherSeason ? (
              <button
                type="button"
                onClick={() => onSelectSeason(detectedSeason)}
                className="text-[11px] font-semibold text-[var(--season-primary)]"
              >
                Reset to today
              </button>
            ) : (
              <span className="mono-num text-[11px] text-[var(--text-muted)]">
                {season.typicalTempC}
              </span>
            )}
          </div>

          <div
            className="mt-2.5 grid grid-cols-4 gap-1.5"
            role="radiogroup"
            aria-label="Select Abisko season"
          >
            {SEASONS.map((s) => {
              const active = s.id === activeSeason;
              const Icon = SEASON_ICONS[s.id];
              return (
                <button
                  key={s.id}
                  id={`season-pill-${s.id}`}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectSeason(s.id)}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2.5 text-[11.5px] font-semibold outline-none transition-all focus-visible:ring-2 focus-visible:ring-[var(--season-primary)]"
                  style={{
                    background: active
                      ? "var(--season-primary)"
                      : "var(--bg-surface-elevated)",
                    color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  }}
                >
                  <Icon strokeWidth={1.75} className="h-4 w-4" />
                  <span>{s.shortName}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            {season.tagline}. {season.vibe}
          </p>
        </div>
      </section>

      {/* Live Aurora Forecast Strip — Appears ONLY when skies are dark */}
      {isDarkForAurora && (
        <button
          type="button"
          id="today-aurora-banner"
          onClick={() => onOpenTab("aurora")}
          className="surface-card flex w-full items-center justify-between gap-3 p-4 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ background: verdictAccent.bg, color: verdictAccent.fg }}
            >
              <Sparkles strokeWidth={1.75} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="mono-num text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: verdictAccent.fg }}
                >
                  Tonight&apos;s Aurora · {verdict.statusLabel}
                </span>
                <span className="mono-num text-[11px] text-[var(--text-muted)]">
                  Clouds {weather.clouds.low}%
                </span>
              </div>
              <p className="mt-0.5 text-sm leading-snug font-semibold text-[var(--text-primary)]">
                {verdict.headline}
              </p>
            </div>
          </div>
          <ChevronRight
            strokeWidth={1.75}
            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
          />
        </button>
      )}

      {/* Minimalist 2x2 Quick Navigation — Unified Single Seasonal Accent */}
      <section aria-label="Quick navigation" className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          id="quick-hikes"
          onClick={() => onOpenDoCategory("hikes", false)}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <Mountain
              strokeWidth={1.65}
              className="h-5 w-5 text-[var(--season-primary)]"
            />
            <ArrowUpRight
              strokeWidth={1.6}
              className="h-3.5 w-3.5 text-[var(--text-muted)]"
            />
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Hikes &amp; Lakes
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
              Stornabben, Njakajaure
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-map"
          onClick={() => onOpenDoCategory("all", true)}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <Map
              strokeWidth={1.65}
              className="h-5 w-5 text-[var(--season-primary)]"
            />
            <ArrowUpRight
              strokeWidth={1.6}
              className="h-3.5 w-3.5 text-[var(--text-muted)]"
            />
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Valley Map
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
              Offline trails &amp; hubs
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-eat"
          onClick={() => onOpenTab("stay")}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <Utensils
              strokeWidth={1.65}
              className="h-5 w-5 text-[var(--season-primary)]"
            />
            <ArrowUpRight
              strokeWidth={1.6}
              className="h-3.5 w-3.5 text-[var(--text-muted)]"
            />
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Stay &amp; Eat
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
              Dining &amp; supermarket
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-transport"
          onClick={() => onOpenPlanSection("transport")}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <TrainFront
              strokeWidth={1.65}
              className="h-5 w-5 text-[var(--season-primary)]"
            />
            <ArrowUpRight
              strokeWidth={1.6}
              className="h-3.5 w-3.5 text-[var(--text-muted)]"
            />
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Getting Here
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
              Östra vs Turiststation
            </p>
          </div>
        </button>
      </section>

      {/* Clean Weather & What to Wear */}
      <section className="surface-card p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
            Weather Outlook
          </h2>
          <span className="text-[11px] text-[var(--text-muted)]">MET Norway</span>
        </div>

        {weather.dailyForecast && weather.dailyForecast.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {weather.dailyForecast.map((day) => {
              const compactLabel =
                day.dayLabel === "Tomorrow"
                  ? "Tmrw"
                  : day.dayLabel.split(" ").slice(0, 2).join(" ");
              return (
                <div
                  key={day.dateKey}
                  className="surface-elevated flex flex-col justify-between rounded-2xl p-3"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="whitespace-nowrap text-[11.5px] font-medium text-[var(--text-secondary)]">
                      {compactLabel}
                    </span>
                    <WeatherGlyph code={day.symbolCode} />
                  </div>
                  <div className="mono-num mt-2 whitespace-nowrap text-sm font-semibold text-[var(--text-primary)]">
                    {day.maxTempC > 0 ? `+${day.maxTempC}` : day.maxTempC}°
                    <span className="font-normal text-[var(--text-muted)]">
                      /{day.minTempC > 0 ? `+${day.minTempC}` : day.minTempC}°
                    </span>
                  </div>
                  <div className="mono-num mt-0.5 whitespace-nowrap text-[10px] text-[var(--text-muted)]">
                    {day.maxWindMs}m/s · {day.avgCloudPct}%
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-3.5 flex items-start gap-2.5 border-t border-[var(--border-subtle)] pt-3">
          <Shirt
            strokeWidth={1.65}
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
          />
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--text-primary)]">
              {layering.headline} —{" "}
            </strong>
            {layering.layers}
          </p>
        </div>
      </section>

      {/* Clean Daylight & Sky Window */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Daylight · 68.35° N
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {astronomy.isPolarNight
                ? "Polar Night — pastel twilight near midday"
                : astronomy.isMidnightSun
                  ? "Midnight Sun — 24-hour Arctic daylight"
                  : `Sun ${astronomy.sunAltitudeDeg}° · ${astronomy.moonPhaseName} (${astronomy.moonIlluminationPct}%)`}
            </p>
          </div>
          <Compass
            strokeWidth={1.65}
            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {astronomy.twilightSchedule.slice(0, 4).map((slot) => (
            <div
              key={slot.label}
              className="surface-elevated rounded-xl px-3 py-2.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] text-[var(--text-secondary)]">
                  {slot.label}
                </span>
                <span className="mono-num shrink-0 text-xs font-semibold text-[var(--text-primary)]">
                  {slot.time}
                </span>
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-[var(--text-muted)]">
                {slot.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Minimalist Top Walks List */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
            Local Walks · {season.shortName}
          </h2>
          <button
            type="button"
            onClick={() => onOpenDoCategory("hikes", false)}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--season-primary)]"
          >
            All 12 →
          </button>
        </div>

        <div className="mt-2 divide-y divide-[var(--border-subtle)]">
          {seasonalHikes.map((hike) => (
            <button
              key={hike.id}
              type="button"
              onClick={() => onOpenDoCategory("hikes", false)}
              className="flex w-full items-center justify-between gap-3 py-3 text-left first:pt-2 last:pb-0"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {hike.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {hike.distanceKm} · {hike.duration} · {hike.difficulty}
                </p>
              </div>
              <ChevronRight
                strokeWidth={1.75}
                className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Nature, Lake Torneträsk & Sámi Culture Entry */}
      <button
        type="button"
        id="today-nature-card"
        onClick={() => onOpenDoCategory("nature", false)}
        className="surface-card flex w-full items-center justify-between gap-3 p-4 text-left transition-transform active:scale-[0.99]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="./images/nature-canyon.jpg"
            alt="Abisko Canyon turquoise water"
            className="night-media-filter h-12 w-12 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[var(--season-primary)]">
              Field Guide
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
              Nature, Lake &amp; Sámi Culture
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Animals, mountains, flowers, Torneträsk &amp; Sápmi
            </p>
          </div>
        </div>
        <ChevronRight
          strokeWidth={1.75}
          className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
        />
      </button>

      {/* Saved Places (if any) */}
      {savedLookup.length > 0 && (
        <section id="saved-places-section" className="surface-card p-4">
          <div className="flex items-center gap-2">
            <Bookmark
              strokeWidth={1.75}
              className="h-4 w-4 text-[var(--season-primary)]"
            />
            <h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Saved ({savedLookup.length})
            </h2>
          </div>
          <div className="mt-2 divide-y divide-[var(--border-subtle)]">
            {savedLookup.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 py-2.5 first:pt-2 last:pb-0"
              >
                <button
                  type="button"
                  onClick={() => onOpenTab(item.tab)}
                  className="min-w-0 text-left"
                >
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {item.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                    {item.meta}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(item.id)}
                  className="shrink-0 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
