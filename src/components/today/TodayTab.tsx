import { useState } from "react";
import {
  ArrowUpRight,
  BedDouble,
  Bookmark,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  CloudSun,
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
import { computeFeelsLikeC } from "@/lib/liveFeeds";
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
  shortLine: string;
  image: string;
  action:
    | { kind: "explore"; sub: ExploreSubTabId }
    | { kind: "nature" }
    | { kind: "aurora" };
}

const SEASON_ICONS: Record<SeasonId, typeof Snowflake> = {
  winter: Snowflake,
  spring: CloudSun,
  summer: Sun,
  autumn: Leaf,
};

const PREVIEW_TYPICAL_TEMP_C: Record<SeasonId, number> = {
  winter: -12,
  spring: -2,
  summer: 13,
  autumn: 3,
};

function getSmartTodayPlan(
  season: SeasonId,
  weather: WeatherSnapshot,
  isLiveSeason: boolean
): { conditionTag: string; ideas: TodayIdea[] } {
  const sym = (weather.symbolCode ?? "").toLowerCase();
  const isWindy = isLiveSeason && weather.windSpeedMs >= 8;
  const isBitterCold = isLiveSeason && weather.temperatureC <= -15;
  const isRainy = isLiveSeason && sym.includes("rain");
  const isSnowing =
    isLiveSeason && (sym.includes("snow") || sym.includes("sleet"));
  const isClear = !isLiveSeason || weather.clouds.total <= 40;

  if (season === "winter") {
    if (isWindy || isBitterCold || isSnowing) {
      return {
        conditionTag: isBitterCold
          ? "Bitter cold · Sheltered & warm gear only"
          : isWindy
            ? "Breezy · Stay in sheltered valley"
            : "Snowing · Close trails & winter gear",
        ideas: [
          {
            id: "win-canyon",
            badge: "Winter boots + spikes",
            title: "Frozen Abisko Canyon",
            shortLine: "Sheltered decks, 3 min from STF",
            image: "./images/nature-canyon.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "win-sauna",
            badge: "Warm & indoors",
            title: "Naturum & Wood-Fired Sauna",
            shortLine: "Free museum & lakeside steam",
            image: "./images/activity-sauna.jpg",
            action: { kind: "explore", sub: "activities" },
          },
          {
            id: "win-ice",
            badge: "Full gear provided",
            title: "Guided Ice Climbing or Sámi Tour",
            shortLine: "Thermal suits & certified guides",
            image: "./images/activity-ice-climbing.jpg",
            action: { kind: "explore", sub: "activities" },
          },
        ],
      };
    }
    return {
      conditionTag: isClear
        ? "Clear winter day · Dress warm & pack spikes/headlamp"
        : "Calm winter day · Use spikes, snowshoes, or skis",
      ideas: [
        {
          id: "win-kungsleden",
          badge: "Skis or snowshoes",
          title: "Kungsleden Winter Route",
          shortLine: "Archway on foot · skis/snowshoes beyond",
          image: "./images/place-kungsleden.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "win-stornabben",
          badge: "Boots + microspikes",
          title: "Stornabben Blue Hour",
          shortLine: "Packed trail · bring wind shell & light",
          image: "./images/place-stornabben.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "win-ski",
          badge: "Rentals at STF",
          title: "STF Nordic Ski Lesson",
          shortLine: "Guided skiing through birch woods",
          image: "./images/activity-stf-ski.jpg",
          action: { kind: "explore", sub: "activities" },
        },
      ],
    };
  }

  if (season === "spring") {
    if (isWindy || isSnowing) {
      return {
        conditionTag: "Breezy spring snow · Forest shelter & snowshoes",
        ideas: [
          {
            id: "spr-njak",
            badge: "Snowshoes or skis",
            title: "Lake Njakajaure Snowshoe Loop",
            shortLine: "Sheltered birch woods & ptarmigan",
            image: "./images/place-abiskojaure.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "spr-sami",
            badge: "Guided",
            title: "Sámi & Reindeer Experience",
            shortLine: "Warm lávvu fire & stories",
            image: "./images/activity-sami-tour.jpg",
            action: { kind: "explore", sub: "activities" },
          },
          {
            id: "spr-canyon",
            badge: "Boots + spikes",
            title: "Spring Rapids at Canyon",
            shortLine: "Stay behind rails · snowmelt & ice",
            image: "./images/nature-canyon.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
        ],
      };
    }
    return {
      conditionTag: "Sunny spring snow · Skis, snowshoes & sunglasses",
      ideas: [
        {
          id: "spr-ski",
          badge: "Skiing · Direct train",
          title: "Björkliden or Riksgränsen Ski",
          shortLine: "Sunlit slopes · avalanche gear off-piste",
          image: "./images/place-riksgransen.jpg",
          action: { kind: "explore", sub: "ski" },
        },
        {
          id: "spr-stornabben",
          badge: "Snowshoes or spikes",
          title: "Stornabben Lake Walk",
          shortLine: "Sparkling ice · stay off thin delta ice",
          image: "./images/place-stornabben.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "spr-snowmobile",
          badge: "Gear provided",
          title: "Snowmobile or Ice Fishing",
          shortLine: "Guided tours outside the park",
          image: "./images/activity-snowmobile.jpg",
          action: { kind: "explore", sub: "activities" },
        },
      ],
    };
  }

  if (season === "summer") {
    if (isRainy || isWindy) {
      return {
        conditionTag: "Showery · Rain shell & valley trails",
        ideas: [
          {
            id: "sum-canyon",
            badge: "Rain shell · 45 min",
            title: "Abisko Canyon & Silverfallet",
            shortLine: "Roaring turquoise meltwater",
            image: "./images/nature-canyon.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "sum-njak",
            badge: "Boots · Sheltered",
            title: "Lake Njakajaure Loop",
            shortLine: "Birch forest & marble cliff",
            image: "./images/place-abiskojaure.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "sum-naturum",
            badge: "Indoors",
            title: "Naturum & Sámi Heritage",
            shortLine: "Free exhibits & warm fika",
            image: "./images/nature-sami.jpg",
            action: { kind: "nature" },
          },
        ],
      };
    }
    return {
      conditionTag: "Midnight Sun · Pack boots, shell & warm layer",
      ideas: [
        {
          id: "sum-kungsleden",
          badge: "Hiking boots + shell",
          title: "Kungsleden — King's Trail",
          shortLine: "Archway & suspension bridges",
          image: "./images/place-kungsleden.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "sum-flowers",
          badge: "Wind shell · In bloom",
          title: "Mt. Njullá Alpine Orchids",
          shortLine: "Chairlift to Blomsterbacken",
          image: "./images/nature-flowers.jpg",
          action: { kind: "nature" },
        },
        {
          id: "sum-trollsjon",
          badge: "Day hike · Full gear + map",
          title: "Crystal-Clear Trollsjön",
          shortLine: "Sweden's clearest glacial lake (34 m)",
          image: "./images/place-trollsjon.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
      ],
    };
  }

  // Autumn
  if (isRainy || isWindy) {
    return {
      conditionTag: "Crisp & breezy · Waterproofs & warm layers",
      ideas: [
        {
          id: "aut-njak",
          badge: "Boots · Sheltered",
          title: "Lake Njakajaure Ruska",
          shortLine: "Golden birch & moose at dusk",
          image: "./images/place-abiskojaure.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "aut-sauna",
          badge: "Warm up",
          title: "Sauna & Torneträsk Dip",
          shortLine: "Cedar steam & crisp lake water",
          image: "./images/activity-sauna.jpg",
          action: { kind: "explore", sub: "activities" },
        },
        {
          id: "aut-canyon",
          badge: "45 min · Easy",
          title: "Abisko Canyon & Fika",
          shortLine: "Quick gorge walk & cinnamon buns",
          image: "./images/nature-canyon.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
      ],
    };
  }

  return {
    conditionTag: "Peak Ruska · Golden tundra",
    ideas: [
      {
        id: "aut-njak-clear",
        badge: "1.5 h · Reflections",
        title: "Lake Njakajaure Loop",
        shortLine: "Crimson tundra & calm water",
        image: "./images/place-abiskojaure.jpg",
        action: { kind: "explore", sub: "hikes" },
      },
      {
        id: "aut-berries",
        badge: "Wildlife & flora",
        title: "Cloudberries & Moose",
        shortLine: "Ripe berries are legal to pick",
        image: "./images/nature-cloudberry.jpg",
        action: { kind: "nature" },
      },
      {
        id: "aut-aurora",
        badge: "After dark",
        title: "Aurora on Open Water",
        shortLine: "Double reflections on Torneträsk",
        image: "./images/activity-aurora-tour.jpg",
        action: { kind: "aurora" },
      },
    ],
  };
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
  const [showWearDetail, setShowWearDetail] = useState(false);

  const isPreviewingOtherSeason = activeSeason !== detectedSeason;
  const season = getSeasonProfile(activeSeason);
  const detectedProfile = getSeasonProfile(detectedSeason);

  const effectiveFeelsLike = isPreviewingOtherSeason
    ? PREVIEW_TYPICAL_TEMP_C[activeSeason]
    : computeFeelsLikeC(weather.temperatureC, weather.windSpeedMs);
  const layering = getLayeringAdvice(effectiveFeelsLike, activeSeason);

  const isSummerSeason = activeSeason === "summer" || astronomy.isMidnightSun;
  const activeAuroraVerdict = isDarkForAurora ? verdict : tonightVerdict;
  const verdictAccent =
    activeAuroraVerdict.tone === "go"
      ? { fg: "var(--accent-go)", bg: "var(--accent-go-soft)" }
      : activeAuroraVerdict.tone === "wait"
        ? { fg: "var(--accent-wait)", bg: "var(--accent-wait-soft)" }
        : { fg: "var(--text-secondary)", bg: "var(--bg-surface-elevated)" };

  const { conditionTag, ideas: todayIdeas } = getSmartTodayPlan(
    activeSeason,
    weather,
    !isPreviewingOtherSeason
  );

  const featuredTours = ACTIVITIES.filter((a) =>
    a.seasons.includes(activeSeason)
  ).slice(0, 5);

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
          meta: `${h.duration} · ${h.difficulty}`,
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
    else if (action.kind === "nature") onOpenTab("nature");
    else onOpenTab("aurora");
  };

  return (
    <div className="space-y-6">
      {/* 1. Calm Photo-First Hero + Crisp Essentials */}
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
                "linear-gradient(180deg, rgba(16,16,14,0.14) 0%, rgba(16,16,14,0.22) 50%, var(--season-scrim) 100%)",
            }}
          />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
              <ActiveSeasonIcon strokeWidth={1.8} className="h-3.5 w-3.5" />
              <span>{astronomy.localDateStr}</span>
            </span>

            <button
              type="button"
              id="today-refresh-weather"
              onClick={onRefreshLive}
              disabled={isRefreshing}
              className="mono-num inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md"
              title="Refresh live temperature"
            >
              <span>
                {weather.temperatureC > 0
                  ? `+${weather.temperatureC}`
                  : weather.temperatureC}
                °C
              </span>
              <RefreshCw
                strokeWidth={1.8}
                className={`h-3 w-3 opacity-80 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <div className="absolute inset-x-5 bottom-5 text-white">
            <h1 className="font-display text-[28px] leading-[1.12] font-semibold text-white">
              {astronomy.timeGreeting}
            </h1>
            <p className="mt-1 text-xs text-white/85">{season.tagline}</p>
          </div>
        </div>

        {/* Two crisp 1-line essentials with big icons */}
        <div className="divide-y divide-[var(--border-subtle)] px-4">
          <div className="flex items-center gap-3.5 py-3.5">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              style={{
                background: "var(--season-primary-soft)",
                color: "var(--season-primary)",
              }}
            >
              <Sun strokeWidth={1.8} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {isPreviewingOtherSeason ? `${season.shortName} light` : "Daylight"}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                {isPreviewingOtherSeason
                  ? season.daylight
                  : astronomy.daylightSummary}
              </p>
            </div>
          </div>

          <div className="py-3.5">
            <button
              type="button"
              onClick={() => setShowWearDetail((v) => !v)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                  style={{
                    background: "var(--season-primary-soft)",
                    color: "var(--season-primary)",
                  }}
                >
                  <Shirt strokeWidth={1.8} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    What to wear ·{" "}
                    <span className="mono-num">
                      {isPreviewingOtherSeason
                        ? season.typicalTempC
                        : `feels ${effectiveFeelsLike > 0 ? `+${effectiveFeelsLike}` : effectiveFeelsLike}°`}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                    {layering.headline}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[var(--text-muted)]">
                {showWearDetail ? (
                  <ChevronUp strokeWidth={1.8} className="h-4 w-4" />
                ) : (
                  <ChevronDown strokeWidth={1.8} className="h-4 w-4" />
                )}
              </span>
            </button>
            {showWearDetail && (
              <p className="mt-2.5 pl-[58px] text-xs leading-relaxed text-[var(--text-secondary)]">
                {layering.layers}
              </p>
            )}
          </div>

          {isPreviewingOtherSeason && (
            <div className="flex items-center justify-between py-2.5 text-xs">
              <span className="text-[var(--text-muted)]">
                Previewing {season.shortName}
              </span>
              <button
                type="button"
                onClick={() => onSelectSeason(detectedSeason)}
                className="font-semibold text-[var(--season-primary)]"
              >
                Back to {detectedProfile.shortName}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Tonight's Aurora — 1-glance Card */}
      {!isSummerSeason && (
        <button
          type="button"
          id="today-aurora-banner"
          onClick={() => onOpenTab("aurora")}
          className="surface-card flex w-full items-center justify-between gap-3.5 p-4 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
              style={{ background: verdictAccent.bg, color: verdictAccent.fg }}
            >
              {isDarkForAurora ? (
                <Sparkles strokeWidth={1.8} className="h-6 w-6" />
              ) : (
                <Clock strokeWidth={1.8} className="h-6 w-6" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {isDarkForAurora
                  ? "Northern Lights now"
                  : `Too bright now · Dark ${astronomy.shortWaitForDark ?? "tonight"}${astronomy.darkStartsAt ? ` (${astronomy.darkStartsAt})` : ""}`}
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-[var(--text-primary)]">
                {isDarkForAurora
                  ? verdict.statusLabel
                  : `Tonight: ${tonightVerdict.statusLabel}`}
              </p>
            </div>
          </div>
          <ChevronRight
            strokeWidth={1.8}
            className="h-5 w-5 shrink-0 text-[var(--text-muted)]"
          />
        </button>
      )}

      {/* 3. What Can You Do Today? — Photo-First, 1 Short Line */}
      <section className="space-y-3" aria-label="What you can do today">
        <div className="flex items-end justify-between gap-2 px-1">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              What to do today
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {conditionTag}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("hikes")}
            className="shrink-0 text-xs font-semibold text-[var(--season-primary)]"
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
              className="surface-card flex w-full items-center gap-3.5 p-2.5 text-left transition-transform active:scale-[0.99]"
            >
              <img
                src={idea.image}
                alt={idea.title}
                loading="lazy"
                className="night-media-filter h-20 w-20 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-semibold text-[var(--season-primary)]">
                  {idea.badge}
                </p>
                <p className="mt-0.5 truncate text-[15px] font-bold text-[var(--text-primary)]">
                  {idea.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                  {idea.shortLine}
                </p>
              </div>
              <ChevronRight
                strokeWidth={1.8}
                className="mr-1 h-4 w-4 shrink-0 text-[var(--text-muted)]"
              />
            </button>
          ))}
        </div>
      </section>

      {/* 4. Guided Tours & Lessons — Photo Rail */}
      <section className="space-y-3" aria-label="Guided tours and lessons">
        <div className="flex items-end justify-between gap-2 px-1">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Tours &amp; lessons
          </h2>
          <button
            type="button"
            onClick={() => onOpenExplore("activities")}
            className="shrink-0 text-xs font-semibold text-[var(--season-primary)]"
          >
            All {ACTIVITIES.length} →
          </button>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {featuredTours.map((tour) => (
            <button
              key={tour.id}
              type="button"
              onClick={() => onOpenExplore("activities")}
              className="surface-card w-44 shrink-0 overflow-hidden text-left transition-transform active:scale-[0.99]"
            >
              <div className="relative h-28 w-full overflow-hidden">
                <img
                  src={tour.image}
                  alt={tour.name}
                  loading="lazy"
                  className="night-media-filter h-full w-full object-cover"
                />
                <span className="absolute top-2 left-2 rounded-full bg-black/52 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                  {tour.duration}
                </span>
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-[13px] leading-snug font-bold text-[var(--text-primary)]">
                  {tour.name}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Are You Hungry? — Clean 2x2 Photo Grid */}
      <section className="space-y-3" aria-label="Where to eat">
        <div className="flex items-end justify-between gap-2 px-1">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Are you hungry?
          </h2>
          <button
            type="button"
            onClick={() => onOpenGuide("eat")}
            className="shrink-0 text-xs font-semibold text-[var(--season-primary)]"
          >
            All {EAT_PLACES.length} →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {hungryPicks.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => onOpenGuide("eat")}
              className="surface-card overflow-hidden text-left transition-transform active:scale-[0.99]"
            >
              <div className="relative h-28 w-full overflow-hidden">
                <img
                  src={place.image}
                  alt={place.name}
                  loading="lazy"
                  className="night-media-filter h-full w-full object-cover"
                />
                <span className="absolute top-2 left-2 rounded-full bg-black/52 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-md">
                  {place.booking}
                </span>
              </div>
              <div className="p-3">
                <p className="truncate text-[13px] font-bold text-[var(--text-primary)]">
                  {place.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                  {place.hubLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Big-Icon Quick Essentials */}
      <section className="grid grid-cols-2 gap-3" aria-label="Quick essentials">
        {(
          [
            {
              id: "quick-map",
              label: "Valley Map",
              Icon: Map,
              onClick: () => onOpenExplore("map"),
            },
            {
              id: "quick-nature",
              label: "Nature & Sápmi",
              Icon: Trees,
              onClick: () => onOpenTab("nature"),
            },
            {
              id: "quick-stay",
              label: "Where to Stay",
              Icon: BedDouble,
              onClick: () => onOpenGuide("stay"),
            },
            {
              id: "quick-transport",
              label: "Trains & Arrival",
              Icon: TrainFront,
              onClick: () => onOpenGuide("transport"),
            },
          ] as const
        ).map(({ id, label, Icon, onClick }) => (
          <button
            key={id}
            id={id}
            type="button"
            onClick={onClick}
            className="surface-card flex items-center justify-between gap-2 p-3.5 text-left transition-transform active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--season-primary-soft)",
                  color: "var(--season-primary)",
                }}
              >
                <Icon strokeWidth={1.8} className="h-5 w-5" />
              </div>
              <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                {label}
              </span>
            </div>
            <ArrowUpRight
              strokeWidth={1.7}
              className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
            />
          </button>
        ))}
      </section>

      {/* Saved Places (if any) */}
      {savedLookup.length > 0 && (
        <section id="saved-places-section" className="surface-card p-4">
          <div className="flex items-center gap-2">
            <Bookmark
              strokeWidth={1.8}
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
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {item.meta}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(item.id)}
                  className="shrink-0 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
