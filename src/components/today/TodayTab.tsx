import { useState } from "react";
import {
  ArrowUpRight,
  BedDouble,
  Bookmark,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Cloud,
  CloudFog,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Compass,
  Droplets,
  Leaf,
  Map,
  Moon,
  MoonStar,
  RefreshCw,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  Sunrise,
  Thermometer,
  TrainFront,
  Trees,
  Umbrella,
  Utensils,
  Video,
  Wind,
  X,
} from "lucide-react";
import type {
  AstronomyData,
  ExploreSubTabId,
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
import { TripPlannerCard } from "./TripPlannerCard";
import { InstallAppCard } from "./InstallAppCard";

function describeWeatherSymbol(
  symbolCode?: string,
  options?: { isDark?: boolean; windSpeedMs?: number }
): {
  label: string;
  Icon: typeof Sun;
} {
  const code = (symbolCode ?? "").toLowerCase();
  const isDark = Boolean(options?.isDark);
  const windy = (options?.windSpeedMs ?? 0) >= 10;

  if (code.includes("snow") || code.includes("sleet")) {
    return { label: "Snow showers", Icon: CloudSnow };
  }
  if (code.includes("rain")) {
    return { label: "Rain", Icon: CloudRain };
  }
  if (code.includes("fog")) {
    return { label: "Misty / fog", Icon: CloudFog };
  }
  if (windy) {
    return { label: "Windy sky", Icon: Wind };
  }
  if (code.includes("clearsky") || code.includes("fair")) {
    return {
      label: isDark ? "Clear night" : "Clear & bright",
      Icon: isDark ? MoonStar : Sun,
    };
  }
  if (code.includes("partlycloudy")) {
    return {
      label: "Partly cloudy",
      Icon: isDark ? CloudMoon : CloudSun,
    };
  }
  if (code.includes("cloudy")) {
    return { label: "Cloudy sky", Icon: Cloud };
  }
  return {
    label: "Partly cloudy",
    Icon: isDark ? CloudMoon : CloudSun,
  };
}

function DaylightConditionIcon({
  astronomy,
  activeSeason,
  isPreviewingOtherSeason,
  className,
  strokeWidth = 2,
}: {
  astronomy: AstronomyData;
  activeSeason: SeasonId;
  isPreviewingOtherSeason: boolean;
  className?: string;
  strokeWidth?: number;
}) {
  if (isPreviewingOtherSeason) {
    if (activeSeason === "summer") {
      return <Sun strokeWidth={strokeWidth} className={className} />;
    }
    if (activeSeason === "winter") {
      return <MoonStar strokeWidth={strokeWidth} className={className} />;
    }
    return <Sunrise strokeWidth={strokeWidth} className={className} />;
  }
  if (astronomy.isMidnightSun) {
    return <Sun strokeWidth={strokeWidth} className={className} />;
  }
  if (astronomy.isPolarNight || astronomy.skyState === "Dark Sky") {
    return <MoonStar strokeWidth={strokeWidth} className={className} />;
  }
  if (astronomy.skyState !== "Daylight") {
    return <Sunrise strokeWidth={strokeWidth} className={className} />;
  }
  return <Sun strokeWidth={strokeWidth} className={className} />;
}

function getWearDisplay(
  feelsLikeC: number,
  symbolCode: string | undefined,
  windSpeedMs: number,
  activeSeason: SeasonId,
  isPreviewingOtherSeason: boolean
): { Icon: typeof Shirt; chips: string[] } {
  const sym = (symbolCode ?? "").toLowerCase();
  const isRainy = !isPreviewingOtherSeason && sym.includes("rain");
  const isSnowy = !isPreviewingOtherSeason && (sym.includes("snow") || sym.includes("sleet"));
  const isWindy = !isPreviewingOtherSeason && windSpeedMs >= 8;

  if (isRainy) {
    return {
      Icon: Umbrella,
      chips: ["Waterproof shell", "Warm fleece", "Hiking boots"],
    };
  }
  if (feelsLikeC <= -10 || activeSeason === "winter" || isSnowy) {
    return {
      Icon: Snowflake,
      chips: ["Merino base", "Down parka", "Microspikes", "Headlamp"],
    };
  }
  if (isWindy) {
    return {
      Icon: Wind,
      chips: ["Windproof shell", "Warm mid-layer", "Beanie & gloves"],
    };
  }
  if (feelsLikeC >= 12 && activeSeason === "summer") {
    return {
      Icon: Sun,
      chips: ["Light layers", "Rain shell in pack", "Sunglasses"],
    };
  }
  return {
    Icon: Shirt,
    chips:
      activeSeason === "spring"
        ? ["Snow layers", "Sunglasses", "Wind shell"]
        : ["Merino layer", "Waterproof shell", "Headlamp"],
  };
}

function formatTemp(t: number): string {
  return `${t > 0 ? `+${t}` : t}°`;
}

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
  onOpenExplore: (sub: ExploreSubTabId, itemId?: string) => void;
  onLocateOnMap: (pinId?: string) => void;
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
    | { kind: "explore"; sub: ExploreSubTabId; itemId?: string }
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
            action: { kind: "explore", sub: "hikes", itemId: "abisko-canyon-delta" },
          },
          {
            id: "win-sauna",
            badge: "Warm & indoors",
            title: "Naturum & Wood-Fired Sauna",
            shortLine: "Free museum & lakeside steam",
            image: "./images/activity-sauna.jpg",
            action: { kind: "explore", sub: "activities", itemId: "sauna-ice-plunge" },
          },
          {
            id: "win-ice",
            badge: "Full gear provided",
            title: "Guided Ice Climbing or Sámi Tour",
            shortLine: "Thermal suits & certified guides",
            image: "./images/activity-ice-climbing.jpg",
            action: { kind: "explore", sub: "activities", itemId: "ice-climbing" },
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
          action: { kind: "explore", sub: "hikes", itemId: "kungsleden-abiskojaure" },
        },
        {
          id: "win-stornabben",
          badge: "Boots + microspikes",
          title: "Stornabben Blue Hour",
          shortLine: "Packed trail · bring wind shell & light",
          image: "./images/place-stornabben.jpg",
          action: { kind: "explore", sub: "hikes", itemId: "stornabben" },
        },
        {
          id: "win-ski",
          badge: "Rentals at STF",
          title: "STF Nordic Ski Lesson",
          shortLine: "Guided skiing through birch woods",
          image: "./images/activity-stf-ski.jpg",
          action: { kind: "explore", sub: "activities", itemId: "stf-ski-lessons" },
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
            action: { kind: "explore", sub: "hikes", itemId: "njakajaure" },
          },
          {
            id: "spr-sami",
            badge: "Guided",
            title: "Sámi & Reindeer Experience",
            shortLine: "Warm lávvu fire & stories",
            image: "./images/activity-sami-tour.jpg",
            action: { kind: "explore", sub: "activities", itemId: "sami-culture-tours" },
          },
          {
            id: "spr-canyon",
            badge: "Boots + spikes",
            title: "Spring Rapids at Canyon",
            shortLine: "Stay behind rails · snowmelt & ice",
            image: "./images/nature-canyon.jpg",
            action: { kind: "explore", sub: "hikes", itemId: "abisko-canyon-delta" },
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
          action: { kind: "explore", sub: "ski", itemId: "bjorkliden-resort" },
        },
        {
          id: "spr-stornabben",
          badge: "Snowshoes or spikes",
          title: "Stornabben Lake Walk",
          shortLine: "Sparkling ice · stay off thin delta ice",
          image: "./images/place-stornabben.jpg",
          action: { kind: "explore", sub: "hikes", itemId: "stornabben" },
        },
        {
          id: "spr-snowmobile",
          badge: "Gear provided",
          title: "Snowmobile or Ice Fishing",
          shortLine: "Guided tours outside the park",
          image: "./images/activity-snowmobile.jpg",
          action: { kind: "explore", sub: "activities", itemId: "snowmobiling" },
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
            action: { kind: "explore", sub: "hikes", itemId: "abisko-canyon-delta" },
          },
          {
            id: "sum-njak",
            badge: "Boots · Sheltered",
            title: "Lake Njakajaure Loop",
            shortLine: "Birch forest & marble cliff",
            image: "./images/place-abiskojaure.jpg",
            action: { kind: "explore", sub: "hikes", itemId: "njakajaure" },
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
          action: { kind: "explore", sub: "hikes", itemId: "kungsleden-abiskojaure" },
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
          action: { kind: "explore", sub: "hikes", itemId: "trollsjon" },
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
          action: { kind: "explore", sub: "hikes", itemId: "njakajaure" },
        },
        {
          id: "aut-sauna",
          badge: "Warm up",
          title: "Sauna & Torneträsk Dip",
          shortLine: "Cedar steam & crisp lake water",
          image: "./images/activity-sauna.jpg",
          action: { kind: "explore", sub: "activities", itemId: "sauna-ice-plunge" },
        },
        {
          id: "aut-canyon",
          badge: "45 min · Easy",
          title: "Abisko Canyon & Fika",
          shortLine: "Quick gorge walk & cinnamon buns",
          image: "./images/nature-canyon.jpg",
          action: { kind: "explore", sub: "hikes", itemId: "abisko-canyon-delta" },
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
        action: { kind: "explore", sub: "hikes", itemId: "njakajaure" },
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
  onLocateOnMap,
  savedIds,
  onToggleSave,
}: TodayTabProps) {
  const [activePanel, setActivePanel] = useState<
    "weather" | "daylight" | "wear" | null
  >(null);

  const togglePanel = (panel: "weather" | "daylight" | "wear") =>
    setActivePanel((prev) => (prev === panel ? null : panel));

  const isPreviewingOtherSeason = activeSeason !== detectedSeason;
  const season = getSeasonProfile(activeSeason);
  const detectedProfile = getSeasonProfile(detectedSeason);

  const liveFeelsLike = computeFeelsLikeC(
    weather.temperatureC,
    weather.windSpeedMs
  );
  const effectiveFeelsLike = isPreviewingOtherSeason
    ? PREVIEW_TYPICAL_TEMP_C[activeSeason]
    : liveFeelsLike;
  const layering = getLayeringAdvice(effectiveFeelsLike, activeSeason);
  const currentWeatherInfo = describeWeatherSymbol(weather.symbolCode, {
    isDark: astronomy.isDarkEnough,
    windSpeedMs: weather.windSpeedMs,
  });
  const CurrentWeatherIcon = currentWeatherInfo.Icon;
  const wearDisplay = getWearDisplay(
    effectiveFeelsLike,
    weather.symbolCode,
    weather.windSpeedMs,
    activeSeason,
    isPreviewingOtherSeason
  );
  const WearIcon = wearDisplay.Icon;
  const windDir = windCompassLabel(weather.windDirectionDeg);

  const isSummerSeason = activeSeason === "summer" || astronomy.isMidnightSun;
  const isBrightAllNight = isSummerSeason || !astronomy.hasDarkNightTonight;
  const isDaylightBeforeDark = !isBrightAllNight && !isDarkForAurora;

  const AuroraIcon = isBrightAllNight
    ? Sun
    : isDaylightBeforeDark
      ? Clock
      : verdict.tone === "go"
        ? Sparkles
        : verdict.tone === "wait"
          ? CloudMoon
          : Moon;

  const tonightShortOutlook = (() => {
    if (tonightVerdict.skyVisual === "storm") return "Strong later";
    if (tonightVerdict.tone === "go") return "Promising later";
    if (tonightVerdict.tone === "wait") {
      return tonightVerdict.skyVisual === "aurora" ? "In cloud gaps" : "Quiet solar";
    }
    return "Cloudy later";
  })();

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
          exploreSub: "hikes" as ExploreSubTabId,
        };
      const s = STAY_PLACES.find((x) => x.id === id);
      if (s)
        return {
          id,
          name: s.name,
          meta: `${s.hubLabel} · Stay`,
          exploreSub: "stay" as ExploreSubTabId,
        };
      const e = EAT_PLACES.find((x) => x.id === id);
      if (e)
        return {
          id,
          name: e.name,
          meta: `${e.hubLabel} · ${e.kind}`,
          exploreSub: "eat" as ExploreSubTabId,
        };
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const ActiveSeasonIcon = SEASON_ICONS[season.id];

  const handleIdeaClick = (action: TodayIdea["action"]) => {
    if (action.kind === "explore") onOpenExplore(action.sub, action.itemId);
    else if (action.kind === "nature") onOpenTab("nature");
    else onOpenTab("aurora");
  };

  const [leadIdea, ...secondaryIdeas] = todayIdeas;

  // Honest Aurora card gradient — green glow ONLY when sky is genuinely dark AND aurora is active!
  const auroraTileGlow = isBrightAllNight
    ? "linear-gradient(145deg, #1E3A5F 0%, #376288 55%, #B8844E 100%)"
    : isDaylightBeforeDark
      ? "linear-gradient(145deg, #1A2438 0%, #273754 58%, #4F3E37 100%)"
      : verdict.tone === "go"
        ? "linear-gradient(145deg, #071A17 0%, #0D322A 55%, #125140 100%)"
        : verdict.tone === "wait"
          ? "linear-gradient(145deg, #131823 0%, #1C2636 60%, #2C271F 100%)"
          : "linear-gradient(145deg, #121720 0%, #1B2331 60%, #232B3A 100%)";

  const auroraDotColor = isBrightAllNight
    ? "#FBBF24"
    : isDaylightBeforeDark
      ? "#F59E0B"
      : verdict.tone === "go"
        ? "#4ADE80"
        : verdict.tone === "wait"
          ? "#FBBF24"
          : "#94A3B8";

  // Condition-adaptive palettes for Weather, Daylight, and Clothes tiles
  const weatherSym = (weather.symbolCode ?? "").toLowerCase();
  const isClearWarm =
    (weatherSym.includes("clear") || weatherSym.includes("fair")) &&
    weather.temperatureC >= 2;
  const weatherTint = isClearWarm
    ? {
        bg: "linear-gradient(155deg, rgba(245, 158, 11, 0.12) 0%, rgba(14, 165, 233, 0.06) 100%)",
        border: "rgba(217, 119, 6, 0.22)",
        badgeBg: "rgba(245, 158, 11, 0.16)",
        accent: "#B45309",
        bar: "#D97706",
      }
    : {
        bg: "linear-gradient(155deg, rgba(14, 165, 233, 0.12) 0%, rgba(56, 189, 248, 0.04) 100%)",
        border: "rgba(2, 132, 199, 0.22)",
        badgeBg: "rgba(14, 165, 233, 0.16)",
        accent: "#0369A1",
        bar: "#0284C7",
      };

  const daylightIsBright = isPreviewingOtherSeason
    ? activeSeason !== "winter"
    : !astronomy.isDarkEnough && !astronomy.isPolarNight;
  const daylightTint = daylightIsBright
    ? {
        bg: "linear-gradient(155deg, rgba(245, 158, 11, 0.13) 0%, rgba(251, 191, 36, 0.04) 100%)",
        border: "rgba(217, 119, 6, 0.24)",
        badgeBg: "rgba(245, 158, 11, 0.17)",
        accent: "#B45309",
        bar: "#F59E0B",
      }
    : {
        bg: "linear-gradient(155deg, rgba(99, 102, 241, 0.13) 0%, rgba(79, 70, 229, 0.04) 100%)",
        border: "rgba(99, 102, 241, 0.24)",
        badgeBg: "rgba(99, 102, 241, 0.16)",
        accent: "#4338CA",
        bar: "#6366F1",
      };

  const wearTint =
    effectiveFeelsLike <= -10 || activeSeason === "winter"
      ? {
          bg: "linear-gradient(155deg, rgba(20, 184, 166, 0.12) 0%, rgba(13, 148, 136, 0.03) 100%)",
          border: "rgba(13, 148, 136, 0.24)",
          badgeBg: "rgba(20, 184, 166, 0.16)",
          accent: "#0F766E",
        }
      : effectiveFeelsLike <= 4
        ? {
            bg: "linear-gradient(155deg, rgba(194, 65, 12, 0.10) 0%, rgba(234, 88, 12, 0.03) 100%)",
            border: "rgba(194, 65, 12, 0.22)",
            badgeBg: "rgba(234, 88, 12, 0.14)",
            accent: "#B45309",
          }
        : {
            bg: "linear-gradient(155deg, rgba(46, 107, 78, 0.12) 0%, rgba(52, 211, 153, 0.03) 100%)",
            border: "rgba(46, 107, 78, 0.24)",
            badgeBg: "rgba(46, 107, 78, 0.15)",
            accent: "#2E6B4E",
          };

  const isDimTwilight =
    isDaylightBeforeDark && astronomy.sunAltitudeDeg <= -6;

  // Dynamic real Abisko hero photo & atmosphere matching live weather, day/twilight/night, and aurora
  const heroScene = (() => {
    if (isPreviewingOtherSeason) {
      return {
        image: season.heroImage,
        alt: season.heroAlt,
        badge: `${season.shortName} preview`,
        overlay:
          "linear-gradient(180deg, rgba(12,16,22,0.30) 0%, rgba(12,16,22,0.06) 36%, rgba(12,16,22,0.34) 64%, rgba(10,13,18,0.88) 100%)",
      };
    }

    const sym = (weather.symbolCode ?? "").toLowerCase();
    const isSnowing = sym.includes("snow") || sym.includes("sleet");
    const isRainy = sym.includes("rain");
    const isCloudy = weather.clouds.total >= 70;
    const isClear = weather.clouds.total <= 35;

    // 1. Dark sky + Active/Strong Aurora -> Real Northern Lights over Lapporten
    if (isDarkForAurora && verdict.tone === "go") {
      return {
        image: "./images/aurora-lapporten.jpg",
        alt: "Real Northern Lights glowing over Lapporten in Abisko",
        badge: "Aurora active now",
        overlay:
          "linear-gradient(180deg, rgba(6,22,18,0.36) 0%, rgba(7,26,22,0.08) 38%, rgba(7,22,19,0.42) 68%, rgba(6,13,12,0.90) 100%)",
      };
    }

    // 2. Full dark Arctic night -> Real starry night sky
    if (astronomy.isDarkEnough && !isBrightAllNight) {
      return {
        image: "./images/arctic-night-sky.jpg",
        alt: "Starry Arctic night sky over Abisko",
        badge: isSnowing
          ? "Snowy Arctic night"
          : isClear
            ? "Clear starry night"
            : "Arctic night",
        overlay:
          "linear-gradient(180deg, rgba(8,12,24,0.40) 0%, rgba(10,15,28,0.12) 40%, rgba(8,12,22,0.48) 68%, rgba(6,9,16,0.92) 100%)",
      };
    }

    // 3. Twilight / Blue Hour (Polar Night midday glow or evening/morning dusk)
    if (astronomy.sunAltitudeDeg <= 0) {
      return {
        image:
          activeSeason === "autumn"
            ? "./images/nature-tornetrask.jpg"
            : "./images/season-winter.jpg",
        alt: "Arctic blue-hour twilight over Lapporten and Lake Torneträsk",
        badge: isDimTwilight
          ? "Evening twilight"
          : astronomy.isPolarNight
            ? "Polar blue light"
            : "Arctic twilight",
        overlay:
          "linear-gradient(180deg, rgba(16,22,42,0.38) 0%, rgba(22,30,56,0.12) 38%, rgba(16,20,38,0.46) 66%, rgba(10,13,24,0.90) 100%)",
      };
    }

    // 4. Daytime matched to live weather & season
    if (activeSeason === "winter") {
      if (isSnowing || isCloudy) {
        return {
          image: "./images/place-abisko-park.jpg",
          alt: "Snow-covered birch forest and mountains in Abisko National Park",
          badge: isSnowing ? "Snow showers" : "Winter clouds",
          overlay:
            "linear-gradient(180deg, rgba(14,20,30,0.32) 0%, rgba(14,20,30,0.06) 38%, rgba(12,16,24,0.36) 65%, rgba(10,13,18,0.88) 100%)",
        };
      }
      return {
        image: "./images/place-stornabben.jpg",
        alt: "Crisp winter sky over Lake Torneträsk from Stornabben",
        badge: "Crisp winter light",
        overlay:
          "linear-gradient(180deg, rgba(12,18,28,0.28) 0%, rgba(12,18,28,0.04) 38%, rgba(12,16,22,0.34) 65%, rgba(10,13,18,0.88) 100%)",
      };
    }

    if (activeSeason === "spring") {
      return {
        image: isSnowing || isCloudy
          ? "./images/place-bjorkliden.jpg"
          : "./images/season-spring.jpg",
        alt: "Sunlit spring snow peaks in Abisko",
        badge: isSnowing ? "Spring snow" : isClear ? "Sunny spring snow" : "Spring mountains",
        overlay:
          "linear-gradient(180deg, rgba(12,18,24,0.28) 0%, rgba(12,18,24,0.04) 38%, rgba(12,16,22,0.34) 65%, rgba(10,13,18,0.86) 100%)",
      };
    }

    if (activeSeason === "summer") {
      return {
        image: isRainy || isCloudy
          ? "./images/nature-canyon.jpg"
          : "./images/season-summer.jpg",
        alt: "Abisko alpine valley in summer",
        badge: astronomy.isMidnightSun
          ? "Midnight Sun"
          : isRainy
            ? "Summer showers"
            : "Arctic summer",
        overlay:
          "linear-gradient(180deg, rgba(12,18,16,0.28) 0%, rgba(12,18,16,0.04) 38%, rgba(10,16,14,0.34) 65%, rgba(10,13,12,0.86) 100%)",
      };
    }

    // Autumn
    return {
      image: isRainy || isCloudy
        ? "./images/nature-tornetrask.jpg"
        : "./images/season-autumn.jpg",
      alt: "Golden autumn tundra and mountains in Abisko",
      badge: isRainy ? "Autumn rain" : isClear ? "Golden Ruska" : "Crisp autumn",
      overlay:
        "linear-gradient(180deg, rgba(20,14,10,0.30) 0%, rgba(20,14,10,0.05) 38%, rgba(18,12,10,0.36) 65%, rgba(12,10,8,0.88) 100%)",
    };
  })();

  return (
    <div className="space-y-6">
      {/* 1. Cinematic Live-Atmosphere Hero + Rich Color-Coded 2x2 Conditions Hub */}
      <section className="surface-card overflow-hidden">
        <div className="relative h-[410px] w-full overflow-hidden sm:h-[445px]">
          <img
            key={`${season.id}-${heroScene.image}`}
            src={heroScene.image}
            alt={heroScene.alt}
            className="night-media-filter animate-photo-reveal h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{ background: heroScene.overlay }}
          />

          {/* Top Floating Atmospheric Bar: Date + Live Cam + Weather Pill */}
          <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/46 px-3 py-1.5 text-[11px] font-medium text-white ring-1 ring-white/18 backdrop-blur-md">
              <ActiveSeasonIcon strokeWidth={1.85} className="h-3.5 w-3.5" />
              <span>{astronomy.localDateStr}</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                id="today-live-cam-pill"
                onClick={() => onOpenTab("aurora")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/52 px-2.5 py-1.5 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition-transform active:scale-95"
                title="Watch Lights Over Lapland live Abisko webcam"
              >
                <Video strokeWidth={2} className="h-3.5 w-3.5 text-emerald-300" />
                <span>Live Cam</span>
              </button>

              <button
                type="button"
                id="today-weather-toggle"
                aria-expanded={activePanel === "weather"}
                onClick={() => togglePanel("weather")}
                className="mono-num inline-flex shrink-0 items-center gap-1 rounded-full bg-black/52 px-3 py-1.5 text-[11.5px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition-transform active:scale-95"
                title="Tap for Abisko live weather & forecast"
              >
                <CurrentWeatherIcon strokeWidth={1.9} className="h-3.5 w-3.5" />
                <span>{formatTemp(weather.temperatureC)}C</span>
                {activePanel === "weather" ? (
                  <ChevronUp strokeWidth={2} className="h-3.5 w-3.5 opacity-85" />
                ) : (
                  <ChevronDown strokeWidth={2} className="h-3.5 w-3.5 opacity-85" />
                )}
              </button>
            </div>
          </div>

          {/* Hero Editorial Greeting + Live Sky Mood Badge */}
          <div className="absolute inset-x-5 bottom-5 text-white">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/16 px-2.5 py-1 text-[10.5px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: auroraDotColor }}
                />
                <span>{heroScene.badge}</span>
              </span>
              <span className="mono-num text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/75">
                68.35° N · Abisko
              </span>
            </div>
            <h1 className="font-display text-[32px] leading-[1.06] font-bold tracking-[-0.03em] text-white drop-shadow-sm">
              {astronomy.timeGreeting}
            </h1>
            <p className="mt-1.5 text-[13px] font-medium text-white/90">
              {season.tagline}
            </p>
          </div>
        </div>

        {/* Rich Color-Coded 2x2 Interactive Conditions Hub */}
        <div className="grid grid-cols-2 gap-2.5 p-3">
          {/* 1. Weather Tile — Crisp Arctic Sky Palette + Live Cloud Bar */}
          <button
            type="button"
            onClick={() => togglePanel("weather")}
            aria-expanded={activePanel === "weather"}
            className="flex flex-col justify-between rounded-[20px] border p-3.5 text-left transition-all active:scale-[0.98]"
            style={{
              background: weatherTint.bg,
              borderColor:
                activePanel === "weather"
                  ? weatherTint.accent
                  : weatherTint.border,
              boxShadow:
                activePanel === "weather"
                  ? `0 0 0 1px ${weatherTint.accent}`
                  : undefined,
            }}
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: weatherTint.badgeBg,
                    color: weatherTint.accent,
                  }}
                >
                  <CurrentWeatherIcon strokeWidth={2} className="h-4 w-4" />
                </span>
                <span
                  className="text-[10.5px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: weatherTint.accent }}
                >
                  Weather
                </span>
              </div>
              {activePanel === "weather" ? (
                <ChevronUp
                  strokeWidth={2.1}
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: weatherTint.accent }}
                />
              ) : (
                <ChevronDown
                  strokeWidth={2}
                  className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                />
              )}
            </div>

            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="mono-num text-[28px] leading-none font-bold tracking-tight text-[var(--text-primary)]">
                {formatTemp(weather.temperatureC)}
              </span>
              <span className="truncate text-[11.5px] font-semibold text-[var(--text-secondary)]">
                {currentWeatherInfo.label}
              </span>
            </div>

            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(8, 100 - weather.clouds.total)}%`,
                    background: weatherTint.bar,
                  }}
                />
              </div>
              <p className="mono-num truncate text-[10px] font-medium text-[var(--text-secondary)]">
                Feels {formatTemp(liveFeelsLike)} · {weather.windSpeedMs} m/s {windDir}
              </p>
            </div>
          </button>

          {/* 2. Honest Aurora / Arctic Sky Tile */}
          <button
            type="button"
            id="today-aurora-banner"
            onClick={() => onOpenTab("aurora")}
            className="relative flex flex-col justify-between overflow-hidden rounded-[20px] p-3.5 text-left text-white shadow-sm transition-transform active:scale-[0.98]"
            style={{ background: auroraTileGlow }}
          >
            {/* Atmospheric SVG visual: Aurora ribbon ONLY when truly dark & active; Horizon sun glow when bright */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            >
              {isDarkForAurora && verdict.tone === "go" ? (
                <path
                  d="M-10 74 C 35 28, 85 92, 130 34 C 155 8, 175 26, 195 16 L 195 0 L -10 0 Z"
                  fill="rgba(74, 222, 128, 0.34)"
                />
              ) : isBrightAllNight || isDaylightBeforeDark ? (
                <circle
                  cx="154"
                  cy="22"
                  r="36"
                  fill="rgba(251, 191, 36, 0.28)"
                />
              ) : (
                <circle
                  cx="150"
                  cy="24"
                  r="28"
                  fill="rgba(148, 163, 184, 0.18)"
                />
              )}
            </svg>

            <div className="relative flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/14 backdrop-blur-sm"
                  style={{ color: auroraDotColor }}
                >
                  <AuroraIcon strokeWidth={2} className="h-4 w-4" />
                </span>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-white/85">
                  {isBrightAllNight
                    ? isSummerSeason
                      ? "Midnight Sun"
                      : "Bright Nights"
                    : "Aurora"}
                </span>
              </div>
              <ArrowUpRight
                strokeWidth={2.1}
                className="h-3.5 w-3.5 shrink-0 text-white/75"
              />
            </div>

            <div className="relative mt-3">
              <p className="line-clamp-2 text-[15px] leading-snug font-bold text-white">
                {isBrightAllNight
                  ? isSummerSeason
                    ? "24h Arctic daylight"
                    : "Too bright all night"
                  : isDimTwilight
                    ? "Almost dark"
                    : isDaylightBeforeDark
                      ? "Daylight now"
                      : verdict.statusLabel}
              </p>
            </div>

            <div className="relative mt-2.5">
              <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-black/28 px-2 py-0.5 text-[10px] font-semibold text-white/90 ring-1 ring-white/15">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: auroraDotColor }}
                />
                <span className="truncate">
                  {isBrightAllNight
                    ? "Returns late Aug"
                    : isDaylightBeforeDark
                      ? `${astronomy.darkStartsAt ? `Full dark ${astronomy.darkStartsAt}` : "After dark"} · ${tonightShortOutlook}`
                      : `Clouds ${weather.clouds.total}% · Live sky`}
                </span>
              </span>
            </div>
          </button>

          {/* 3. Daylight Tile — Warm Solar Amber / Deep Twilight Indigo + Sun Altitude Bar */}
          <button
            type="button"
            id="today-daylight-toggle"
            onClick={() => togglePanel("daylight")}
            aria-expanded={activePanel === "daylight"}
            className="flex flex-col justify-between rounded-[20px] border p-3.5 text-left transition-all active:scale-[0.98]"
            style={{
              background: daylightTint.bg,
              borderColor:
                activePanel === "daylight"
                  ? daylightTint.accent
                  : daylightTint.border,
              boxShadow:
                activePanel === "daylight"
                  ? `0 0 0 1px ${daylightTint.accent}`
                  : undefined,
            }}
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: daylightTint.badgeBg,
                    color: daylightTint.accent,
                  }}
                >
                  <DaylightConditionIcon
                    astronomy={astronomy}
                    activeSeason={activeSeason}
                    isPreviewingOtherSeason={isPreviewingOtherSeason}
                    strokeWidth={2}
                    className="h-4 w-4"
                  />
                </span>
                <span
                  className="text-[10.5px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: daylightTint.accent }}
                >
                  {isPreviewingOtherSeason
                    ? `${season.shortName} light`
                    : astronomy.isPolarNight
                      ? "Polar Night"
                      : astronomy.isMidnightSun
                        ? "Midnight Sun"
                        : "Daylight"}
                </span>
              </div>
              {activePanel === "daylight" ? (
                <ChevronUp
                  strokeWidth={2.1}
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: daylightTint.accent }}
                />
              ) : (
                <ChevronDown
                  strokeWidth={2}
                  className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                />
              )}
            </div>

            <p className="mt-2.5 text-[15.5px] leading-snug font-bold tracking-tight text-[var(--text-primary)]">
              {isPreviewingOtherSeason
                ? activeSeason === "summer"
                  ? "24h Arctic light"
                  : activeSeason === "winter"
                    ? "Short & blue"
                    : activeSeason === "spring"
                      ? "Long sunny days"
                      : "Crisp & starry"
                : astronomy.daylightLeftShort}
            </p>

            <p className="mt-1.5 text-[10.5px] leading-snug font-medium text-[var(--text-secondary)]">
              {isPreviewingOtherSeason
                ? season.months
                : astronomy.daylightSubShort}
            </p>
          </button>

          {/* 4. What to Wear Tile — Condition-Tinted Palette + Gear Chips */}
          <button
            type="button"
            id="today-wear-toggle"
            onClick={() => togglePanel("wear")}
            aria-expanded={activePanel === "wear"}
            className="flex flex-col justify-between rounded-[20px] border p-3.5 text-left transition-all active:scale-[0.98]"
            style={{
              background: wearTint.bg,
              borderColor:
                activePanel === "wear" ? wearTint.accent : wearTint.border,
              boxShadow:
                activePanel === "wear"
                  ? `0 0 0 1px ${wearTint.accent}`
                  : undefined,
            }}
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: wearTint.badgeBg,
                    color: wearTint.accent,
                  }}
                >
                  <WearIcon strokeWidth={2} className="h-4 w-4" />
                </span>
                <span
                  className="text-[10.5px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: wearTint.accent }}
                >
                  Clothes
                </span>
              </div>
              {activePanel === "wear" ? (
                <ChevronUp
                  strokeWidth={2.1}
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: wearTint.accent }}
                />
              ) : (
                <ChevronDown
                  strokeWidth={2}
                  className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                />
              )}
            </div>

            <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-snug font-bold text-[var(--text-primary)]">
              {layering.headline}
            </p>

            <div className="mt-2 flex flex-wrap gap-1">
              {wearDisplay.chips.slice(0, 2).map((chip) => (
                <span
                  key={chip}
                  className="max-w-full truncate rounded-full bg-[var(--bg-surface-solid)]/85 px-2 py-0.5 text-[9.5px] font-semibold text-[var(--text-secondary)] ring-1 ring-black/6"
                >
                  {chip}
                </span>
              ))}
            </div>
          </button>
        </div>

        {/* Drawer 1: Live Weather Forecast (MET Norway) */}
        {activePanel === "weather" && (
          <div
            id="today-weather-panel"
            className="space-y-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                  style={{
                    background: "var(--season-primary-soft)",
                    color: "var(--season-primary)",
                  }}
                >
                  <CurrentWeatherIcon strokeWidth={1.8} className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {formatTemp(weather.temperatureC)}C · {currentWeatherInfo.label}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Live in Abisko · MET Norway
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  id="today-refresh-weather"
                  onClick={onRefreshLive}
                  disabled={isRefreshing}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]"
                  title="Refresh live forecast"
                >
                  <RefreshCw
                    strokeWidth={1.8}
                    className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                  <span>Sync</span>
                </button>
                <button
                  type="button"
                  aria-label="Close weather details"
                  onClick={() => setActivePanel(null)}
                  className="rounded-full p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X strokeWidth={1.8} className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 4 Key Live Weather Metrics */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-2xl bg-[var(--bg-surface-solid)] px-3 py-2.5">
                <p className="flex items-center gap-1 text-[10.5px] font-medium text-[var(--text-muted)]">
                  <Thermometer strokeWidth={1.8} className="h-3 w-3" />
                  Feels like
                </p>
                <p className="mono-num mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                  {formatTemp(liveFeelsLike)}C
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-surface-solid)] px-3 py-2.5">
                <p className="flex items-center gap-1 text-[10.5px] font-medium text-[var(--text-muted)]">
                  <Wind strokeWidth={1.8} className="h-3 w-3" />
                  Wind
                </p>
                <p className="mono-num mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                  {weather.windSpeedMs} m/s{" "}
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {windDir}
                  </span>
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-surface-solid)] px-3 py-2.5">
                <p className="flex items-center gap-1 text-[10.5px] font-medium text-[var(--text-muted)]">
                  <Cloud strokeWidth={1.8} className="h-3 w-3" />
                  Clouds
                </p>
                <p className="mono-num mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                  {weather.clouds.total}%{" "}
                  <span className="text-[10.5px] font-medium text-[var(--text-muted)]">
                    low {weather.clouds.low}%
                  </span>
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-surface-solid)] px-3 py-2.5">
                <p className="flex items-center gap-1 text-[10.5px] font-medium text-[var(--text-muted)]">
                  <Droplets strokeWidth={1.8} className="h-3 w-3" />
                  Precip
                </p>
                <p className="mono-num mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                  {(weather.precipitationMm ?? 0).toFixed(1)} mm
                </p>
              </div>
            </div>

            {/* Next Hours Strip */}
            {weather.hourlyForecast && weather.hourlyForecast.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {weather.nextHoursCloudSummary}
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                  {weather.hourlyForecast.map((slot) => {
                    const slotCloud = Math.max(slot.low, slot.mid, slot.high);
                    return (
                      <div
                        key={slot.timeLabel}
                        className="flex min-w-[66px] shrink-0 flex-col items-center rounded-2xl bg-[var(--bg-surface-solid)] px-2.5 py-2 text-center"
                      >
                        <span className="mono-num text-[10.5px] text-[var(--text-muted)]">
                          {slot.timeLabel}
                        </span>
                        <span className="mono-num mt-0.5 text-xs font-bold text-[var(--text-primary)]">
                          {formatTemp(slot.tempC)}
                        </span>
                        <span className="mono-num mt-0.5 text-[10px] text-[var(--text-muted)]">
                          ☁ {slotCloud}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3-Day Forecast */}
            {weather.dailyForecast && weather.dailyForecast.length > 0 && (
              <div className="divide-y divide-[var(--border-subtle)] rounded-2xl bg-[var(--bg-surface-solid)] px-3">
                {weather.dailyForecast.map((day) => {
                  const dayInfo = describeWeatherSymbol(day.symbolCode, {
                    windSpeedMs: day.maxWindMs,
                  });
                  const DayIcon = dayInfo.Icon;
                  return (
                    <div
                      key={day.dateKey}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <DayIcon
                          strokeWidth={1.8}
                          className="h-4 w-4 shrink-0 text-[var(--season-primary)]"
                        />
                        <span className="font-semibold text-[var(--text-primary)]">
                          {day.dayLabel}
                        </span>
                      </div>
                      <div className="mono-num flex shrink-0 items-center gap-3 text-[11.5px]">
                        <span className="text-[var(--text-muted)]">
                          {day.maxWindMs} m/s
                        </span>
                        {day.precipMm > 0 && (
                          <span className="text-[var(--season-primary)]">
                            {day.precipMm}mm
                          </span>
                        )}
                        <span className="font-semibold text-[var(--text-primary)]">
                          {formatTemp(day.minTempC)} / {formatTemp(day.maxTempC)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Drawer 2: Beginner-Friendly Daylight & Polar Night Guide */}
        {activePanel === "daylight" && (
          <div
            id="today-daylight-panel"
            className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                  style={{
                    background: daylightTint.badgeBg,
                    color: daylightTint.accent,
                  }}
                >
                  <DaylightConditionIcon
                    astronomy={astronomy}
                    activeSeason={activeSeason}
                    isPreviewingOtherSeason={isPreviewingOtherSeason}
                    strokeWidth={1.85}
                    className="h-5 w-5"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {isPreviewingOtherSeason
                      ? `${season.shortName} Daylight`
                      : astronomy.isPolarNight
                        ? "Polar Night — No Sunrise Today"
                        : astronomy.isMidnightSun
                          ? "Midnight Sun — 24h Daylight"
                          : !astronomy.hasDarkNightTonight
                            ? "Bright Arctic Nights"
                            : astronomy.daylightLeftShort}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isPreviewingOtherSeason
                      ? season.daylight
                      : astronomy.daylightSummary}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close daylight details"
                onClick={() => setActivePanel(null)}
                className="rounded-full p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X strokeWidth={1.8} className="h-4 w-4" />
              </button>
            </div>

            {!isPreviewingOtherSeason ? (
              <>
                {/* Plain-English Explainer for First-Time Arctic Visitors */}
                <div
                  className="rounded-2xl border p-3.5"
                  style={{
                    background: daylightTint.bg,
                    borderColor: daylightTint.border,
                  }}
                >
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.06em]"
                    style={{ color: daylightTint.accent }}
                  >
                    {astronomy.isPolarNight
                      ? "What is Polar Night?"
                      : astronomy.isMidnightSun
                        ? "What is Midnight Sun?"
                        : !astronomy.hasDarkNightTonight
                          ? "Why doesn’t it get dark?"
                          : "Today’s Arctic Light"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">
                    {astronomy.isPolarNight
                      ? `From early December to early January, the sun never rises above the horizon in Abisko. Don’t worry — it is not pitch black all day! Around midday (${astronomy.blueHourWindowStr ?? "09:10–14:20"}), the sky glows soft pink and twilight blue, bright enough to walk and sightsee without a torch.`
                      : astronomy.isMidnightSun
                        ? "From late May to mid-July, the sun never sets below the horizon. Expect bright daylight all 24 hours — amazing for late-night walks, and pack a sleep mask for bedtime."
                        : !astronomy.hasDarkNightTonight
                          ? "The sun dips only slightly below the horizon at night, so the sky stays bright all night long. Great for late walks, though too bright for Northern Lights until late August."
                          : `Today has about ${astronomy.daylightHoursApprox ?? 8} hours of daylight from sunrise (${astronomy.sunriseStr ?? "—"}) to sunset (${astronomy.sunsetStr ?? "—"}). Carry a headlamp if your walk runs past sunset.`}
                  </p>
                </div>

                {/* Simple Step-by-Step Light Schedule (Zero Astronomy Jargon) */}
                <div className="divide-y divide-[var(--border-subtle)] rounded-2xl bg-[var(--bg-surface-solid)] px-3.5">
                  {astronomy.isPolarNight ? (
                    <>
                      <div className="flex items-center gap-3 py-2.5">
                        <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                          {astronomy.dawnStr ?? "09:10"}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            Blue daylight begins
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            Soft pink &amp; blue outdoor light — no flashlight needed
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 py-2.5">
                        <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                          {astronomy.duskStr ?? "14:20"}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            Gets dark — bring a headlamp
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {astronomy.daylightLeftValue &&
                            astronomy.daylightLeftValue !== "Dark now" &&
                            !astronomy.daylightLeftValue.startsWith("In ")
                              ? `About ${astronomy.daylightLeftValue} of outdoor light left right now`
                              : "Daylight fades fast after midday"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 py-2.5">
                        <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                          {astronomy.isDarkEnough
                            ? "Now"
                            : (astronomy.darkStartsAt ?? "15:25")}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            Dark enough for Northern Lights
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            Night sky stays dark until tomorrow morning
                          </p>
                        </div>
                      </div>
                    </>
                  ) : astronomy.isMidnightSun ? (
                    <>
                      <div className="flex items-center gap-3 py-2.5">
                        <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                          24h
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            Continuous daylight
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            No sunrise or sunset — bright all night long
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 py-2.5">
                        <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                          00:00
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            Golden Midnight Sun
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            Low warm sun glowing over Lake Torneträsk
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 py-2.5">
                        <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                          {astronomy.sunriseStr ?? "—"}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            Sunrise
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            Morning sun rises over the Abisko valley
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 py-2.5">
                        <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                          {astronomy.sunsetStr ?? "—"}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)]">
                            Sunset
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {astronomy.hasDarkNightTonight
                              ? "Light fades after sunset — carry a headlamp"
                              : "Sun dips briefly, but sky stays light all night"}
                          </p>
                        </div>
                      </div>
                      {astronomy.hasDarkNightTonight && (
                        <div className="flex items-center gap-3 py-2.5">
                          <span className="mono-num w-14 shrink-0 text-xs font-bold text-[var(--text-primary)]">
                            {astronomy.isDarkEnough
                              ? "Now"
                              : (astronomy.darkStartsAt ?? "Night")}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--text-primary)]">
                              Dark enough for Northern Lights
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              Moon is {astronomy.moonIlluminationPct}% lit ({astronomy.moonPhaseName})
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : (
              <p className="rounded-2xl bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {season.daylight} — {season.tagline}
              </p>
            )}
          </div>
        )}

        {/* Drawer 3: What to Wear & Condition-Matched Gear */}
        {activePanel === "wear" && (
          <div
            id="today-wear-panel"
            className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                  style={{
                    background: "var(--season-primary-soft)",
                    color: "var(--season-primary)",
                  }}
                >
                  <WearIcon strokeWidth={1.85} className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {layering.headline}
                  </p>
                  <p className="mono-num text-[11px] text-[var(--text-muted)]">
                    {isPreviewingOtherSeason
                      ? `${season.shortName} · ${season.typicalTempC}`
                      : `Feels like ${formatTemp(effectiveFeelsLike)}C · Wind ${weather.windSpeedMs} m/s`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close clothing details"
                onClick={() => setActivePanel(null)}
                className="rounded-full p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X strokeWidth={1.8} className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {wearDisplay.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                >
                  {chip}
                </span>
              ))}
            </div>

            <p className="rounded-2xl bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {layering.layers}
            </p>

            <button
              type="button"
              onClick={() => onOpenExplore("seasons")}
              className="text-xs font-semibold text-[var(--season-primary)]"
            >
              Where to rent winter &amp; mountain gear in Abisko →
            </button>
          </div>
        )}

        {isPreviewingOtherSeason && (
          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5 text-xs">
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
      </section>

      {/* 2. Interactive Trip Planner & Activity Search */}
      <TripPlannerCard
        activeSeason={activeSeason}
        onOpenExploreItem={onOpenExplore}
        onLocateOnMap={onLocateOnMap}
      />

      {/* 3. What to Do Today — Editorial 1+2 Visual Photo Bento */}
      <section className="space-y-3" aria-label="What you can do today">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
              style={{
                background: "rgba(46, 107, 78, 0.12)",
                color: "#2E6B4E",
              }}
            >
              <Compass strokeWidth={2} className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-[19px] leading-tight font-bold text-[var(--text-primary)]">
                What to do today
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                {conditionTag}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("hikes")}
            className="shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-transform active:scale-95"
            style={{
              background: "var(--season-primary-soft)",
              color: "var(--season-primary)",
            }}
          >
            All hikes →
          </button>
        </div>

        <div className="space-y-2.5">
          {/* Featured Full-Bleed Lead Photo Card */}
          {leadIdea && (
            <button
              type="button"
              onClick={() => handleIdeaClick(leadIdea.action)}
              className="surface-card group relative block h-56 w-full overflow-hidden text-left transition-transform active:scale-[0.99]"
            >
              <img
                src={leadIdea.image}
                alt={leadIdea.title}
                loading="lazy"
                className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(12,14,17,0.14) 0%, rgba(12,14,17,0.18) 44%, rgba(12,14,17,0.86) 100%)",
                }}
              />
              <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-500/24 px-3 py-1 text-[10.5px] font-semibold text-white ring-1 ring-emerald-300/35 backdrop-blur-md">
                  {leadIdea.badge}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white ring-1 ring-white/25 backdrop-blur-md">
                  <ArrowUpRight strokeWidth={2} className="h-4 w-4" />
                </span>
              </div>
              <div className="absolute inset-x-4 bottom-4 text-white">
                <p className="text-[20px] leading-tight font-bold text-white drop-shadow-xs">
                  {leadIdea.title}
                </p>
                <p className="mt-1 truncate text-xs text-white/88">
                  {leadIdea.shortLine}
                </p>
              </div>
            </button>
          )}

          {/* Secondary 2-Column Visual Bento Cards */}
          {secondaryIdeas.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5">
              {secondaryIdeas.map((idea) => (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => handleIdeaClick(idea.action)}
                  className="surface-card group relative block h-44 w-full overflow-hidden text-left transition-transform active:scale-[0.98]"
                >
                  <img
                    src={idea.image}
                    alt={idea.title}
                    loading="lazy"
                    className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(12,14,17,0.14) 0%, rgba(12,14,17,0.15) 40%, rgba(12,14,17,0.86) 100%)",
                    }}
                  />
                  <span className="absolute top-2.5 left-2.5 max-w-[85%] truncate rounded-full bg-black/52 px-2.5 py-0.5 text-[9.5px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                    {idea.badge}
                  </span>
                  <div className="absolute inset-x-3 bottom-3 text-white">
                    <p className="line-clamp-2 text-[14px] leading-snug font-bold text-white">
                      {idea.title}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-white/82">
                      {idea.shortLine}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Guided Tours & Lessons — Full-Bleed Portrait Story Rail */}
      <section className="space-y-3" aria-label="Guided tours and lessons">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
              style={{
                background: "rgba(2, 132, 199, 0.12)",
                color: "#0369A1",
              }}
            >
              <Sparkles strokeWidth={2} className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-[19px] leading-tight font-bold text-[var(--text-primary)]">
                Tours &amp; lessons
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                Local guides · STF &amp; Abisko operators
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("activities")}
            className="shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-transform active:scale-95"
            style={{
              background: "rgba(2, 132, 199, 0.11)",
              color: "#0369A1",
            }}
          >
            All {ACTIVITIES.length} →
          </button>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {featuredTours.map((tour) => (
            <button
              key={tour.id}
              type="button"
              onClick={() => onOpenExplore("activities", tour.id)}
              className="surface-card group relative h-56 w-44 shrink-0 overflow-hidden text-left transition-transform active:scale-[0.98]"
            >
              <img
                src={tour.image}
                alt={tour.name}
                loading="lazy"
                className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(12,14,17,0.16) 0%, rgba(12,14,17,0.1) 45%, rgba(12,14,17,0.88) 100%)",
                }}
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                {tour.duration}
              </span>
              <div className="absolute inset-x-3 bottom-3 text-white">
                {tour.provider && (
                  <p className="truncate text-[10px] font-medium text-white/75">
                    {tour.provider.split("·")[0].trim()}
                  </p>
                )}
                <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug font-bold text-white">
                  {tour.name}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Are You Hungry? — Clean Full-Bleed 2x2 Visual Grid */}
      <section className="space-y-3" aria-label="Where to eat">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
              style={{
                background: "rgba(180, 83, 9, 0.12)",
                color: "#B45309",
              }}
            >
              <Utensils strokeWidth={2} className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-[19px] leading-tight font-bold text-[var(--text-primary)]">
                Are you hungry?
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                Restaurants, cafés &amp; mountain dining
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("eat")}
            className="shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-transform active:scale-95"
            style={{
              background: "rgba(180, 83, 9, 0.11)",
              color: "#B45309",
            }}
          >
            All {EAT_PLACES.length} →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {hungryPicks.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => onOpenExplore("eat", place.id)}
              className="surface-card group relative h-36 overflow-hidden text-left transition-transform active:scale-[0.98]"
            >
              <img
                src={place.image}
                alt={place.name}
                loading="lazy"
                className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(12,14,17,0.12) 0%, rgba(12,14,17,0.16) 42%, rgba(12,14,17,0.86) 100%)",
                }}
              />
              <span className="absolute top-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[9.5px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                {place.booking}
              </span>
              <div className="absolute inset-x-3 bottom-2.5 text-white">
                <p className="truncate text-[13px] font-bold text-white">
                  {place.name}
                </p>
                <p className="truncate text-[10.5px] text-white/75">
                  {place.hubLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Color-Coded 4-Column Quick Dock */}
      <section
        className="surface-card grid grid-cols-4 gap-1.5 p-2.5"
        aria-label="Quick essentials"
      >
        {(
          [
            {
              id: "quick-map",
              label: "Map",
              Icon: Map,
              bg: "rgba(2, 132, 199, 0.12)",
              fg: "#0369A1",
              onClick: () => onOpenTab("map"),
            },
            {
              id: "quick-nature",
              label: "Nature",
              Icon: Trees,
              bg: "rgba(46, 107, 78, 0.12)",
              fg: "#2E6B4E",
              onClick: () => onOpenTab("nature"),
            },
            {
              id: "quick-stay",
              label: "Stay",
              Icon: BedDouble,
              bg: "rgba(180, 83, 9, 0.12)",
              fg: "#B45309",
              onClick: () => onOpenExplore("stay"),
            },
            {
              id: "quick-transport",
              label: "Travel",
              Icon: TrainFront,
              bg: "rgba(185, 74, 56, 0.12)",
              fg: "#A84232",
              onClick: () => onOpenExplore("transport"),
            },
          ] as const
        ).map(({ id, label, Icon, bg, fg, onClick }) => (
          <button
            key={id}
            id={id}
            type="button"
            onClick={onClick}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl py-2.5 transition-colors hover:bg-[var(--bg-surface-subtle)] active:scale-95"
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-2xs"
              style={{ background: bg, color: fg }}
            >
              <Icon strokeWidth={1.9} className="h-5 w-5" />
            </div>
            <span className="text-[11px] font-bold text-[var(--text-primary)]">
              {label}
            </span>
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
                  onClick={() => onOpenExplore(item.exploreSub, item.id)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {item.name}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {item.meta}
                    </p>
                  </div>
                  <ChevronRight
                    strokeWidth={1.8}
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(item.id)}
                  className="shrink-0 pl-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* One-Tap PWA Install Card (hidden automatically once installed on Home Screen) */}
      <InstallAppCard />
    </div>
  );
}
