import {
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  Clock,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudSun,
  Compass,
  Leaf,
  Mountain,
  RefreshCw,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  TrainFront,
  Trees,
  Utensils,
} from "lucide-react";
import type {
  AstronomyData,
  ExploreSubTabId,
  GuideSubTabId,
  MainTabId,
  SeasonId,
  VerdictResult,
  WeatherSnapshot,
} from "@/lib/types";
import { computeFeelsLikeC, windCompassLabel } from "@/lib/liveFeeds";
import { getLayeringAdvice, getSeasonProfile } from "@/lib/seasons";
import { HIKES } from "@/data/hikes";
import { EAT_PLACES, STAY_PLACES } from "@/data/stayAndEat";

interface TodayTabProps {
  weather: WeatherSnapshot;
  astronomy: AstronomyData;
  verdict: VerdictResult;
  tonightVerdict: VerdictResult;
  isDarkForAurora: boolean;
  activeSeason: SeasonId;
  detectedSeason: SeasonId;
  onSelectSeason: (season: SeasonId) => void;
  isRefreshing: boolean;
  onRefreshLive: () => void;
  onOpenTab: (tab: MainTabId) => void;
  onOpenExplore: (sub: ExploreSubTabId) => void;
  onOpenGuide: (sub: GuideSubTabId) => void;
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
  tonightVerdict,
  isDarkForAurora,
  activeSeason,
  detectedSeason,
  onSelectSeason,
  isRefreshing,
  onRefreshLive,
  onOpenTab,
  onOpenExplore,
  onOpenGuide,
  savedIds,
  onToggleSave,
}: TodayTabProps) {
  const feelsLike = computeFeelsLikeC(weather.temperatureC, weather.windSpeedMs);
  const season = getSeasonProfile(activeSeason);
  const detectedProfile = getSeasonProfile(detectedSeason);
  const layering = getLayeringAdvice(feelsLike, activeSeason);
  const isPreviewingOtherSeason = activeSeason !== detectedSeason;
  const isSummerSeason = activeSeason === "summer" || astronomy.isMidnightSun;

  const activeAuroraVerdict = isDarkForAurora ? verdict : tonightVerdict;
  const verdictAccent =
    activeAuroraVerdict.tone === "go"
      ? { fg: "var(--accent-go)", bg: "var(--accent-go-soft)" }
      : activeAuroraVerdict.tone === "wait"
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
          tab: "explore" as MainTabId,
        };
      const s = STAY_PLACES.find((x) => x.id === id);
      if (s)
        return {
          id,
          name: s.name,
          meta: `${s.hubLabel} · Stay`,
          tab: "guide" as MainTabId,
        };
      const e = EAT_PLACES.find((x) => x.id === id);
      if (e)
        return {
          id,
          name: e.name,
          meta: `${e.hubLabel} · ${e.kind}`,
          tab: "guide" as MainTabId,
        };
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const ActiveSeasonIcon = SEASON_ICONS[season.id];

  return (
    <div className="space-y-4">
      {/* Dedicated Today in Abisko Hero */}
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
                Today in Abisko
              </p>
              <h1 className="mt-0.5 text-2xl leading-tight font-bold tracking-tight text-white">
                {astronomy.localDateStr}
              </h1>
              <p className="mt-0.5 text-xs text-white/85">
                {astronomy.skyState} · {season.tagline}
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

        {/* Calm 1-line seasonal note (plus reset link if previewing another season) */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
          <p className="leading-relaxed text-[var(--text-secondary)]">
            {season.vibe}
          </p>
          {isPreviewingOtherSeason && (
            <button
              type="button"
              onClick={() => onSelectSeason(detectedSeason)}
              className="shrink-0 whitespace-nowrap rounded-full bg-[var(--season-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--season-primary)]"
            >
              Today ({detectedProfile.shortName})
            </button>
          )}
        </div>
      </section>

      {/* Tonight's Aurora Card — Live when dark, or helpful upcoming-night preview during daylight */}
      {!isSummerSeason && (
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
              {isDarkForAurora ? (
                <Sparkles strokeWidth={1.75} className="h-5 w-5" />
              ) : (
                <Clock strokeWidth={1.75} className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              {isDarkForAurora ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="mono-num text-[10.5px] font-bold uppercase tracking-wider"
                      style={{ color: verdictAccent.fg }}
                    >
                      Aurora Now · {verdict.statusLabel}
                    </span>
                    <span className="mono-num text-[11px] text-[var(--text-muted)]">
                      Clouds {weather.clouds.low}%
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm leading-snug font-semibold text-[var(--text-primary)]">
                    {verdict.headline}
                  </p>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mono-num text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Too Bright Now
                    </span>
                    <span
                      className="mono-num text-[10.5px] font-semibold"
                      style={{ color: verdictAccent.fg }}
                    >
                      · Dark {astronomy.shortWaitForDark ?? "tonight"}
                      {astronomy.darkStartsAt ? ` (${astronomy.darkStartsAt})` : ""}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm leading-snug font-semibold text-[var(--text-primary)]">
                    Tonight looks: {tonightVerdict.statusLabel}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                    {tonightVerdict.headline}
                  </p>
                </>
              )}
            </div>
          </div>
          <ChevronRight
            strokeWidth={1.75}
            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
          />
        </button>
      )}

      {/* Minimalist 2x2 Quick Navigation */}
      <section aria-label="Quick navigation" className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          id="quick-hikes"
          onClick={() => onOpenExplore("hikes")}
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
              Kungsleden &amp; Hikes
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
              King&apos;s Trail, Stornabben
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-nature"
          onClick={() => onOpenTab("nature")}
          className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <Trees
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
              Nature &amp; Sápmi
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
              Animals, flowers &amp; lake
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-eat"
          onClick={() => onOpenGuide("stay")}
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
              Lodges, dining &amp; store
            </p>
          </div>
        </button>

        <button
          type="button"
          id="quick-transport"
          onClick={() => onOpenGuide("transport")}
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

      {/* Minimalist Featured Trails List */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
            Featured Trails · {season.shortName}
          </h2>
          <button
            type="button"
            onClick={() => onOpenExplore("hikes")}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--season-primary)]"
          >
            All {HIKES.length} →
          </button>
        </div>

        <div className="mt-2 divide-y divide-[var(--border-subtle)]">
          {seasonalHikes.map((hike) => (
            <button
              key={hike.id}
              type="button"
              onClick={() => onOpenExplore("hikes")}
              className="flex w-full items-center justify-between gap-3 py-3 text-left first:pt-2 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={hike.image}
                  alt={hike.name}
                  loading="lazy"
                  className="night-media-filter h-11 w-11 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {hike.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                    {hike.duration} · {hike.difficulty}
                  </p>
                </div>
              </div>
              <ChevronRight
                strokeWidth={1.75}
                className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
              />
            </button>
          ))}
        </div>
      </section>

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
