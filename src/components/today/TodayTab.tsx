import {
  ArrowUpRight,
  BedDouble,
  Bookmark,
  ChevronRight,
  Clock,
  CloudSun,
  Compass,
  Leaf,
  Map,
  RefreshCw,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  TrainFront,
  Trees,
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
import { ACTIVITIES } from "@/data/skiAndActivities";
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

interface TodayIdea {
  id: string;
  badge: string;
  title: string;
  detail: string;
  image: string;
  action:
    | { kind: "explore"; sub: ExploreSubTabId }
    | { kind: "nature" }
    | { kind: "aurora" }
    | { kind: "guide"; sub: GuideSubTabId };
}

const SEASON_ICONS: Record<SeasonId, typeof Snowflake> = {
  winter: Snowflake,
  spring: CloudSun,
  summer: Sun,
  autumn: Leaf,
};

const SEASON_TODAY_IDEAS: Record<SeasonId, TodayIdea[]> = {
  winter: [
    {
      id: "win-canyon",
      badge: "45 min · Easy walk",
      title: "Frozen Abisko Canyon & Kungsleden Portal",
      detail:
        "Step through the iconic King's Trail wooden archway and gaze at blue frozen waterfalls.",
      image: "./images/place-kungsleden.jpg",
      action: { kind: "explore", sub: "hikes" },
    },
    {
      id: "win-stornabben",
      badge: "1 h · Local favorite",
      title: "Blue-Hour Walk to Stornabben",
      detail:
        "Gentle snow path from Abisko Östra to a 360° headland facing Lapporten & Lake Torneträsk.",
      image: "./images/place-stornabben.jpg",
      action: { kind: "explore", sub: "hikes" },
    },
    {
      id: "win-warm",
      badge: "Cozy & cultural",
      title: "Naturum Visitor Center or Arctic Sauna",
      detail:
        "Free museum on Sámi heritage & Arctic wildlife beside STF, then warm up in a lakeside sauna.",
      image: "./images/nature-sami.jpg",
      action: { kind: "nature" },
    },
  ],
  spring: [
    {
      id: "spr-ski",
      badge: "Sun & snow",
      title: "Spring Skiing on Nuolja or Riksgränsen",
      detail:
        "Long sunlit days, soft corn snow, and panoramic descents above Lake Torneträsk.",
      image: "./images/place-riksgransen.jpg",
      action: { kind: "explore", sub: "ski" },
    },
    {
      id: "spr-stornabben",
      badge: "1 h · Pack sunglasses",
      title: "Sunny Lakeside Stroll to Stornabben",
      detail:
        "Crisp white lake ice under bright spring sun — bring a thermos and sit by the shore.",
      image: "./images/place-stornabben.jpg",
      action: { kind: "explore", sub: "hikes" },
    },
    {
      id: "spr-wildlife",
      badge: "Wildlife",
      title: "Spot White Ptarmigan & Reindeer",
      detail:
        "Birch woods come alive with birdsong as herds follow the sun back toward the mountains.",
      image: "./images/nature-reindeer.jpg",
      action: { kind: "nature" },
    },
  ],
  summer: [
    {
      id: "sum-kungsleden",
      badge: "1.5 h+ · Iconic",
      title: "Walk the Start of Kungsleden",
      detail:
        "Pass through the wooden archway and follow turquoise Abiskojåkka rapids past suspension bridges.",
      image: "./images/place-kungsleden.jpg",
      action: { kind: "explore", sub: "hikes" },
    },
    {
      id: "sum-flowers",
      badge: "Botanical gem",
      title: "Alpine Orchids & Flowers on Mt. Njullá",
      detail:
        "Ride the chairlift or hike Blomsterbacken to see rare Lapland rhododendrons in bloom.",
      image: "./images/nature-flowers.jpg",
      action: { kind: "nature" },
    },
    {
      id: "sum-trollsjon",
      badge: "Day trip · 34 m clarity",
      title: "Hike to Crystal-Clear Trollsjön",
      detail:
        "Walk up boulder-strewn Kärkevagge valley to Sweden's clearest turquoise glacial lake.",
      image: "./images/place-trollsjon.jpg",
      action: { kind: "explore", sub: "hikes" },
    },
  ],
  autumn: [
    {
      id: "aut-njakajaure",
      badge: "1.5 h · Ruska colors",
      title: "Golden Reflections at Lake Njakajaure",
      detail:
        "Fiery red dwarf birch, golden forest paths, the marble quarry, and moose browsing near dusk.",
      image: "./images/place-abiskojaure.jpg",
      action: { kind: "explore", sub: "hikes" },
    },
    {
      id: "aut-berries",
      badge: "Tundra & wildlife",
      title: "Spot Moose & Taste Wild Berries",
      detail:
        "Ripe cloudberries and bilberries are legal to pick inside the park — bring binoculars!",
      image: "./images/nature-cloudberry.jpg",
      action: { kind: "nature" },
    },
    {
      id: "aut-aurora",
      badge: "After dark",
      title: "Watch Aurora Reflect on Open Lake Water",
      detail:
        "Before Torneträsk freezes in December, northern lights double in the calm dark water.",
      image: "./images/nature-tornetrask.jpg",
      action: { kind: "aurora" },
    },
  ],
};

function getTodayConditionTip(weather: WeatherSnapshot): string {
  if (weather.windSpeedMs >= 8) {
    return "A bit breezy in the open today — sheltered birch-forest walks like Lake Njakajaure or Abisko Canyon feel much calmer.";
  }
  if (weather.temperatureC <= -15) {
    return "Crisp Arctic cold today — keep walks short, cover cheeks & fingers, and plan a warm fika or sauna break.";
  }
  if (weather.clouds.total <= 35) {
    return "Abisko's famous Blue Hole is clear today — open viewpoints like Stornabben, Mt. Njullá, and Lake Torneträsk look stunning.";
  }
  return "Soft mountain skies today — great conditions for an easy local walk, spotting wildlife in the birch woods, or a cozy fika.";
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

  const todayIdeas = SEASON_TODAY_IDEAS[activeSeason];
  const conditionTip = getTodayConditionTip(weather);

  const featuredTours = ACTIVITIES.filter((a) =>
    a.seasons.includes(activeSeason)
  ).slice(0, 5);

  // Featured dining & grocery quick picks for "Are you hungry?"
  const hungryPicks = [
    EAT_PLACES.find((e) => e.id === "bistro-storstugan"),
    EAT_PLACES.find((e) => e.id === "restaurant-kungsleden"),
    EAT_PLACES.find((e) => e.id === "brasserie-fjallkoket"),
    EAT_PLACES.find((e) => e.id === "godisfabriken"),
  ].filter((e): e is NonNullable<typeof e> => Boolean(e));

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

  const handleIdeaClick = (action: TodayIdea["action"]) => {
    if (action.kind === "explore") onOpenExplore(action.sub);
    else if (action.kind === "guide") onOpenGuide(action.sub);
    else if (action.kind === "nature") onOpenTab("nature");
    else onOpenTab("aurora");
  };

  return (
    <div className="space-y-4">
      {/* 1. Warm Welcoming Hero */}
      <section className="surface-card overflow-hidden">
        <div className="relative h-60 w-full overflow-hidden">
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
                "linear-gradient(180deg, rgba(8,14,24,0.16) 0%, rgba(8,14,24,0.34) 48%, var(--season-scrim) 100%)",
            }}
          />

          {/* Subtle top ambient pills */}
          <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              <ActiveSeasonIcon strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
              <span>
                {season.shortName} · {astronomy.localDateStr}
              </span>
            </span>

            <button
              type="button"
              id="today-refresh-weather"
              onClick={onRefreshLive}
              disabled={isRefreshing}
              className="mono-num inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md transition-opacity hover:bg-black/55"
              title="Tap to refresh live conditions"
            >
              <span>
                {weather.temperatureC > 0
                  ? `+${weather.temperatureC}`
                  : weather.temperatureC}
                °C · {weather.windSpeedMs}m/s{" "}
                {windCompassLabel(weather.windDirectionDeg)}
              </span>
              <RefreshCw
                strokeWidth={1.75}
                className={`h-3 w-3 shrink-0 opacity-80 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          {/* Warm welcome message */}
          <div className="absolute inset-x-4 bottom-4 text-white">
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-white">
              {astronomy.timeGreeting}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-white/90">
              {season.tagline}. {season.vibe}
            </p>
          </div>
        </div>

        {/* Today at a Glance: Daylight Left & What to Wear (plain, human & useful) */}
        <div className="divide-y divide-[var(--border-subtle)] px-4">
          <div className="flex items-start gap-3 py-3.5">
            <Sun
              strokeWidth={1.75}
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="min-w-0 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Daylight today
              </p>
              <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                {astronomy.daylightSummary}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 py-3.5">
            <Shirt
              strokeWidth={1.75}
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="min-w-0 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                What to wear · {layering.headline}
                <span className="mono-num ml-1.5 font-normal text-[var(--text-muted)]">
                  (feels {feelsLike > 0 ? `+${feelsLike}` : feelsLike}°C)
                </span>
              </p>
              <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                {layering.layers}
              </p>
            </div>
          </div>

          {isPreviewingOtherSeason && (
            <div className="flex items-center justify-between gap-2 py-2.5 text-xs">
              <span className="text-[var(--text-muted)]">
                Previewing {season.name}
              </span>
              <button
                type="button"
                onClick={() => onSelectSeason(detectedSeason)}
                className="font-semibold text-[var(--season-primary)]"
              >
                Back to today ({detectedProfile.shortName})
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Tonight's Aurora Invitation (Live after dark or upcoming-night outlook during daylight) */}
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
                  <p
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: verdictAccent.fg }}
                  >
                    Northern Lights Now · {verdict.statusLabel}
                  </p>
                  <p className="mt-0.5 text-sm leading-snug font-semibold text-[var(--text-primary)]">
                    {verdict.headline}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Too bright now · Dark {astronomy.shortWaitForDark ?? "tonight"}
                    {astronomy.darkStartsAt ? ` (${astronomy.darkStartsAt})` : ""}
                  </p>
                  <p className="mt-0.5 text-sm leading-snug font-semibold text-[var(--text-primary)]">
                    Tonight&apos;s Aurora: {tonightVerdict.statusLabel}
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

      {/* 3. What Can You Do Today? — Welcoming Local Tips */}
      <section className="space-y-2.5" aria-label="What you can do today">
        <div className="flex items-baseline justify-between gap-2 px-1">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              What can you do today?
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {conditionTip}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("hikes")}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--season-primary)]"
          >
            All hikes →
          </button>
        </div>

        <div className="space-y-2.5">
          {todayIdeas.map((idea) => (
            <button
              key={idea.id}
              type="button"
              onClick={() => handleIdeaClick(idea.action)}
              className="surface-card flex w-full items-center gap-3.5 overflow-hidden p-3 text-left transition-transform active:scale-[0.99]"
            >
              <img
                src={idea.image}
                alt={idea.title}
                loading="lazy"
                className="night-media-filter h-20 w-24 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--season-primary)]">
                  {idea.badge}
                </p>
                <p className="mt-0.5 text-sm leading-snug font-semibold text-[var(--text-primary)]">
                  {idea.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {idea.detail}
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

      {/* 3b. Guided Tours & Lessons — Swipeable Photo Rail */}
      <section className="space-y-2.5" aria-label="Guided tours and lessons">
        <div className="flex items-baseline justify-between gap-2 px-1">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              Guided tours &amp; lessons
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Snowmobile, ice climbing, STF ski lessons, aurora &amp; Sámi tours
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("activities")}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--season-primary)]"
          >
            All {ACTIVITIES.length} →
          </button>
        </div>

        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {featuredTours.map((tour) => (
            <button
              key={tour.id}
              type="button"
              onClick={() => onOpenExplore("activities")}
              className="surface-card w-44 shrink-0 overflow-hidden text-left transition-transform active:scale-[0.99]"
            >
              <div className="relative h-24 w-full overflow-hidden">
                <img
                  src={tour.image}
                  alt={tour.name}
                  loading="lazy"
                  className="night-media-filter h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,12,20,0.08) 35%, rgba(6,12,20,0.78) 100%)",
                  }}
                />
                <span className="absolute top-2 left-2 rounded-full bg-black/50 px-2 py-0.5 text-[9.5px] font-medium text-white backdrop-blur-md">
                  {tour.duration}
                </span>
              </div>
              <div className="p-2.5">
                <p className="line-clamp-2 text-xs leading-snug font-bold text-[var(--text-primary)]">
                  {tour.name}
                </p>
                <p className="mono-num mt-1 truncate text-[10px] text-[var(--text-muted)]">
                  {tour.priceGuide}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Are You Hungry? Where to Eat & Grocery */}
      <section className="space-y-2.5" aria-label="Where to eat">
        <div className="flex items-baseline justify-between gap-2 px-1">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              Are you hungry?
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Cozy mountain dining, drop-in fika &amp; the village supermarket
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenGuide("eat")}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--season-primary)]"
          >
            All {EAT_PLACES.length} →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {hungryPicks.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => onOpenGuide("eat")}
              className="surface-card overflow-hidden text-left transition-transform active:scale-[0.99]"
            >
              <div className="relative h-24 w-full overflow-hidden">
                <img
                  src={place.image}
                  alt={place.name}
                  loading="lazy"
                  className="night-media-filter h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,12,20,0.08) 30%, rgba(6,12,20,0.78) 100%)",
                  }}
                />
                <span className="absolute top-2 left-2 rounded-full bg-black/52 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-md">
                  {place.booking}
                </span>
              </div>
              <div className="p-3">
                <p className="line-clamp-1 text-xs font-bold text-[var(--text-primary)]">
                  {place.name}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[10.5px] text-[var(--text-muted)]">
                  {place.hubLabel} · {place.kind}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Helpful Visitor Shortcuts */}
      <section aria-label="Quick navigation" className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          id="quick-map"
          onClick={() => onOpenExplore("map")}
          className="surface-card flex items-center justify-between gap-2 p-3.5 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Map
              strokeWidth={1.7}
              className="h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Valley Map
              </p>
              <p className="truncate text-[10.5px] text-[var(--text-muted)]">
                Topo trails &amp; hubs
              </p>
            </div>
          </div>
          <ArrowUpRight
            strokeWidth={1.6}
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
          />
        </button>

        <button
          type="button"
          id="quick-nature"
          onClick={() => onOpenTab("nature")}
          className="surface-card flex items-center justify-between gap-2 p-3.5 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Trees
              strokeWidth={1.7}
              className="h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Nature &amp; Sápmi
              </p>
              <p className="truncate text-[10.5px] text-[var(--text-muted)]">
                Animals &amp; flowers
              </p>
            </div>
          </div>
          <ArrowUpRight
            strokeWidth={1.6}
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
          />
        </button>

        <button
          type="button"
          id="quick-stay"
          onClick={() => onOpenGuide("stay")}
          className="surface-card flex items-center justify-between gap-2 p-3.5 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <BedDouble
              strokeWidth={1.7}
              className="h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Where to Stay
              </p>
              <p className="truncate text-[10.5px] text-[var(--text-muted)]">
                Lodges &amp; cabins
              </p>
            </div>
          </div>
          <ArrowUpRight
            strokeWidth={1.6}
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
          />
        </button>

        <button
          type="button"
          id="quick-transport"
          onClick={() => onOpenGuide("transport")}
          className="surface-card flex items-center justify-between gap-2 p-3.5 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <TrainFront
              strokeWidth={1.7}
              className="h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Trains &amp; Arrival
              </p>
              <p className="truncate text-[10.5px] text-[var(--text-muted)]">
                Östra vs Turiststation
              </p>
            </div>
          </div>
          <ArrowUpRight
            strokeWidth={1.6}
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
          />
        </button>
      </section>

      {/* Quiet 1-row next-days temperature peek (subtle, not a weather app) */}
      {weather.dailyForecast && weather.dailyForecast.length > 0 && (
        <section className="surface-card flex items-center justify-between gap-2 px-4 py-3 text-[11px]">
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[var(--text-muted)]">
            <Compass strokeWidth={1.7} className="h-3.5 w-3.5" />
            Next days
          </span>
          <div className="mono-num flex items-center gap-3 overflow-x-auto text-[var(--text-secondary)]">
            {weather.dailyForecast.map((day) => {
              const label =
                day.dayLabel === "Tomorrow"
                  ? "Tmrw"
                  : day.dayLabel.split(" ")[0];
              return (
                <span key={day.dateKey} className="whitespace-nowrap">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    {label}
                  </strong>{" "}
                  {day.maxTempC > 0 ? `+${day.maxTempC}` : day.maxTempC}°/
                  {day.minTempC > 0 ? `+${day.minTempC}` : day.minTempC}°
                </span>
              );
            })}
          </div>
        </section>
      )}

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
