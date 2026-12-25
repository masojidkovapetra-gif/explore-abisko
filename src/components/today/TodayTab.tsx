import {
  ArrowRight,
  Bookmark,
  Cloud,
  CloudRain,
  CloudSnow,
  Compass,
  Leaf,
  Map,
  Mountain,
  RefreshCw,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  SunSnow,
  TrainFront,
  Utensils,
  Wind,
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
import {
  SEASONS,
  getLayeringAdvice,
  getSeasonProfile,
} from "@/lib/seasons";
import { HIKES } from "@/data/hikes";
import { EAT_PLACES, STAY_PLACES } from "@/data/stayAndEat";

interface TodayTabProps {
  weather: WeatherSnapshot;
  astronomy: AstronomyData;
  verdict: VerdictResult;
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
  spring: SunSnow,
  summer: Sun,
  autumn: Leaf,
};

function WeatherGlyph({ code }: { code: string }) {
  const lower = code.toLowerCase();
  if (lower.includes("snow") || lower.includes("sleet")) {
    return <CloudSnow className="h-4 w-4 text-[var(--season-primary)]" />;
  }
  if (lower.includes("rain")) {
    return <CloudRain className="h-4 w-4 text-[var(--season-primary)]" />;
  }
  if (lower.includes("clear") || lower.includes("fair")) {
    return <Sun className="h-4 w-4 text-[var(--accent-wait)]" />;
  }
  return <Cloud className="h-4 w-4 text-[var(--text-secondary)]" />;
}

export function TodayTab({
  weather,
  astronomy,
  verdict,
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
        : { fg: "var(--accent-stop)", bg: "var(--accent-stop-soft)" };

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

  return (
    <div className="space-y-4">
      {/* Seasonal Photographic Hero with Live Weather */}
      <section className="surface-card overflow-hidden">
        <div className="relative h-72 w-full overflow-hidden">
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
                "linear-gradient(180deg, rgba(6,13,24,0.22) 0%, rgba(6,13,24,0.38) 46%, var(--season-scrim) 100%)",
            }}
          />

          {/* Top overlay badges */}
          <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              {(() => {
                const ActiveIcon = SEASON_ICONS[season.id];
                return <ActiveIcon className="h-3.5 w-3.5 shrink-0" />;
              })()}
              <span>
                {season.shortName} · {season.months}
              </span>
            </span>

            <button
              type="button"
              id="today-refresh-weather"
              onClick={onRefreshLive}
              disabled={isRefreshing}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/45 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md transition-opacity hover:bg-black/60"
            >
              <RefreshCw
                className={`h-3 w-3 shrink-0 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>{weather.source === "live" ? "Live MET" : "Sync"}</span>
            </button>
          </div>

          {/* Hero Bottom Content */}
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.13em] text-white/80">
                Swedish Lapland · 68.35° N
              </p>
              <h1 className="mt-0.5 text-[24px] leading-tight font-extrabold tracking-tight text-white">
                Explore Abisko
              </h1>
              <p className="mt-1 text-xs font-medium text-white/85">
                {astronomy.localDateStr} · {astronomy.skyState}
              </p>
            </div>

            <div className="shrink-0 rounded-2xl border border-white/15 bg-black/40 px-3 py-2 text-right backdrop-blur-md">
              <div className="mono-num text-3xl leading-none font-bold text-white">
                {weather.temperatureC > 0
                  ? `+${weather.temperatureC}`
                  : weather.temperatureC}
                °
              </div>
              <p className="mono-num mt-1 whitespace-nowrap text-[10px] text-white/85">
                Feels {feelsLike > 0 ? `+${feelsLike}` : feelsLike}° ·{" "}
                {weather.windSpeedMs}m/s{" "}
                {windCompassLabel(weather.windDirectionDeg)}
              </p>
            </div>
          </div>
        </div>

        {/* 4-Season Interactive Switcher */}
        <div className="border-t border-[var(--border-subtle)] px-4 pt-3 pb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              {isPreviewingOtherSeason
                ? `Exploring ${season.shortName}`
                : "Choose Season"}
            </span>
            {isPreviewingOtherSeason ? (
              <button
                type="button"
                onClick={() => onSelectSeason(detectedSeason)}
                className="text-[11px] font-semibold text-[var(--season-primary)]"
              >
                Back to today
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
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2.5 text-[11.5px] font-bold outline-none transition-all focus-visible:ring-2 focus-visible:ring-[var(--season-primary)]"
                  style={{
                    background: active
                      ? "var(--season-primary)"
                      : "var(--bg-surface-elevated)",
                    color: active ? "#ffffff" : "var(--text-secondary)",
                    boxShadow: active
                      ? "0 8px 18px -10px var(--season-primary)"
                      : "none",
                  }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{s.shortName}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--text-primary)]">
              {season.tagline}.{" "}
            </strong>
            {season.vibe}
          </p>
        </div>
      </section>

      {/* Live Aurora Quick Verdict Strip */}
      <button
        type="button"
        id="today-aurora-banner"
        onClick={() => onOpenTab("aurora")}
        className="surface-card flex w-full items-center justify-between gap-3 p-4 text-left transition-transform active:scale-[0.99]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
            style={{ background: verdictAccent.bg, color: verdictAccent.fg }}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="mono-num rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ background: verdictAccent.bg, color: verdictAccent.fg }}
              >
                Aurora · {verdict.statusLabel}
              </span>
              <span className="mono-num text-[11px] text-[var(--text-muted)]">
                Low clouds {weather.clouds.low}%
              </span>
            </div>
            <p className="mt-1 text-sm leading-snug font-bold text-[var(--text-primary)]">
              {verdict.headline}
            </p>
            <p className="mt-0.5 text-xs leading-snug text-[var(--text-secondary)]">
              Open live 3-second sky check, 8 viewpoints &amp; photo guide
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
      </button>

      {/* 4 Essential Visitor Quick Actions with Colored Medallions */}
      <section aria-label="Quick navigation" className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          id="quick-hikes"
          onClick={() => onOpenDoCategory("hikes", false)}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl"
            style={{
              background: "var(--season-primary-soft)",
              color: "var(--season-primary)",
            }}
          >
            <Mountain className="h-5 w-5" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Small Hikes &amp; Lakes
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-secondary)]">
              Stornabben, Njakajaure &amp; 10 trails
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-map"
          onClick={() => onOpenDoCategory("all", true)}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl"
            style={{
              background: "var(--accent-go-soft)",
              color: "var(--accent-go)",
            }}
          >
            <Map className="h-5 w-5" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Offline Valley Map
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-secondary)]">
              Trails, trains, grocery &amp; stays
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-eat"
          onClick={() => onOpenTab("stay")}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl"
            style={{
              background: "var(--accent-wait-soft)",
              color: "var(--accent-wait)",
            }}
          >
            <Utensils className="h-5 w-5" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Where to Eat &amp; Stay
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-secondary)]">
              Dining, bookings &amp; supermarket
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-transport"
          onClick={() => onOpenPlanSection("transport")}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl"
            style={{
              background: "var(--accent-sky-soft)",
              color: "var(--accent-sky)",
            }}
          >
            <TrainFront className="h-5 w-5" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Östra vs. Turiststation
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-secondary)]">
              Trains, airport transfers &amp; E10
            </p>
          </div>
        </button>
      </section>

      {/* 3-Day Weather Forecast + Dynamic Layering Advice */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Abisko Weather &amp; What to Wear
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {weather.nextHoursCloudSummary}
            </p>
          </div>
          <Wind className="h-4 w-4 shrink-0 text-[var(--season-primary)]" />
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
                  className="surface-elevated flex flex-col justify-between rounded-2xl p-2.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="whitespace-nowrap text-[11.5px] font-semibold text-[var(--text-primary)]">
                      {compactLabel}
                    </span>
                    <WeatherGlyph code={day.symbolCode} />
                  </div>
                  <div className="mono-num mt-2 whitespace-nowrap text-[12.5px] font-bold text-[var(--text-primary)]">
                    {day.maxTempC > 0 ? `+${day.maxTempC}` : day.maxTempC}°
                    <span className="font-normal text-[var(--text-muted)]">
                      /{day.minTempC > 0 ? `+${day.minTempC}` : day.minTempC}°
                    </span>
                  </div>
                  <div className="mono-num mt-1 whitespace-nowrap text-[10px] text-[var(--text-muted)]">
                    {day.maxWindMs}m/s · {day.avgCloudPct}%
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
          <Shirt className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]" />
          <div className="text-xs leading-relaxed">
            <span className="font-bold text-[var(--text-primary)]">
              {layering.headline}:{" "}
            </span>
            <span className="text-[var(--text-secondary)]">
              {layering.layers}
            </span>
          </div>
        </div>
      </section>

      {/* 68.35° N Daylight & Sky Schedule */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              68.35° N Daylight &amp; Moon
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {astronomy.isPolarNight
                ? "Polar Night — sun stays below the horizon all day"
                : astronomy.isMidnightSun
                  ? "Midnight Sun — continuous 24-hour Arctic daylight"
                  : `Sun altitude ${astronomy.sunAltitudeDeg}° · ${astronomy.moonPhaseName} (${astronomy.moonIlluminationPct}%)`}
            </p>
          </div>
          <Compass className="h-4 w-4 shrink-0 text-[var(--season-primary)]" />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {astronomy.twilightSchedule.slice(0, 4).map((slot) => (
            <div
              key={slot.label}
              className="surface-elevated rounded-2xl px-3 py-2.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {slot.label}
                </span>
                <span className="mono-num shrink-0 text-xs font-bold text-[var(--text-primary)]">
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

      {/* Top Walks for Selected Season */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Top Walks for {season.shortName}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Easy local gems right from the village &amp; station
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDoCategory("hikes", false)}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--season-primary)]"
          >
            See all 12 →
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {seasonalHikes.map((hike) => (
            <button
              key={hike.id}
              type="button"
              onClick={() => onOpenDoCategory("hikes", false)}
              className="surface-elevated flex w-full items-center justify-between gap-3 rounded-2xl p-3 text-left transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="min-w-0">
                <p className="text-sm leading-snug font-bold text-[var(--text-primary)]">
                  {hike.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {hike.distanceKm} · {hike.duration} · {hike.difficulty}
                </p>
              </div>
              <span
                className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                style={{
                  background: "var(--season-primary-soft)",
                  color: "var(--season-primary)",
                }}
              >
                {hike.tag === "Small Hike & Lake" ? "Local Gem" : hike.tag}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Saved My Abisko Bookmarks */}
      {savedLookup.length > 0 && (
        <section id="saved-places-section" className="surface-card p-4">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[var(--accent-wait)]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              My Abisko Saved ({savedLookup.length})
            </h2>
          </div>
          <div className="mt-3 space-y-2">
            {savedLookup.map((item) => (
              <div
                key={item.id}
                className="surface-elevated flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5"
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
                  className="shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
