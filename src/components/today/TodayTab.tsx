import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Backpack,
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
  Coffee,
  Droplets,
  Leaf,
  Moon,
  MoonStar,
  Mountain,
  RefreshCw,
  ShieldCheck,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  Sunrise,
  Thermometer,
  TrainFront,
  Umbrella,
  Utensils,
  Wind,
  X,
} from "lucide-react";
import type {
  AstronomyData,
  AuroraSnapshot,
  ExploreSubTabId,
  MainTabId,
  SeasonId,
  VerdictResult,
  WeatherSnapshot,
} from "@/lib/types";
import { computeFeelsLikeC, windCompassLabel } from "@/lib/liveFeeds";
import {
  formatTempValue,
  formatWindValue,
  type TempUnit,
  type WindUnit,
} from "@/lib/appPrefs";
import { buildAuroraTonightPlan } from "@/lib/auroraTimeline";
import {
  getLayeringAdvice,
  getSeasonalPhoto,
  getSeasonProfile,
} from "@/lib/seasons";
import { HIKES } from "@/data/hikes";
import { ACTIVITIES } from "@/data/skiAndActivities";
import { EAT_PLACES, STAY_PLACES } from "@/data/stayAndEat";
import {
  CloudberryIcon,
  KungsledenGateIcon,
  WinterCrossIcon,
} from "@/components/icons/AbiskoIcons";
import { TripPlannerCard } from "./TripPlannerCard";
import { InstallAppCard } from "./InstallAppCard";
import { EmergencyRescueCard } from "@/components/common/EmergencyRescue";
import {
  AuroraCurtainSvg,
  LaplandHeritageGraphicSvg,
  SunArcGraphicSvg,
  WeatherGraphicSvg,
} from "./ArcticGraphics";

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
  aurora: AuroraSnapshot;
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
  onOpenLiveCam: () => void;
  onOpenExplore: (sub: ExploreSubTabId, itemId?: string) => void;
  onOpenNatureTopic: (
    topic:
      | "rules"
      | "animals"
      | "flowers"
      | "mountains"
      | "water"
      | "sami"
      | "aurora"
  ) => void;
  onLocateOnMap: (pinId?: string) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  tempUnit?: TempUnit;
  windUnit?: WindUnit;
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
          id: "win-canyon",
          badge: "Boots + spikes · 1–2 h",
          title: "Abisko Canyon & Frozen Gorge",
          shortLine: "Easy walk from STF · stay behind rails",
          image: "./images/nature-canyon.jpg",
          action: { kind: "explore", sub: "hikes", itemId: "abisko-canyon-delta" },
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
          id: "sum-canyon",
          badge: "Easy · 1.5–2 h",
          title: "Abisko Canyon & Delta",
          shortLine: "Turquoise gorge & Torneträsk views",
          image: "./images/nature-canyon.jpg",
          action: { kind: "explore", sub: "hikes", itemId: "abisko-canyon-delta" },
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
  aurora,
  astronomy,
  verdict,
  isDarkForAurora,
  activeSeason,
  detectedSeason,
  onSelectSeason,
  isRefreshing,
  onRefreshLive,
  onOpenTab,
  onOpenLiveCam: _onOpenLiveCam,
  onOpenExplore,
  onOpenNatureTopic,
  onLocateOnMap,
  savedIds,
  onToggleSave,
  tempUnit = "C",
  windUnit = "ms",
}: TodayTabProps) {
  const [selectedFavId, setSelectedFavId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<
    "weather" | "daylight" | "wear" | null
  >(null);

  const scrollToDrawer = (panel: "weather" | "daylight" | "wear", flash = false) => {
    setTimeout(() => {
      const el = document.getElementById(`today-${panel}-panel`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if (flash) {
          el.classList.remove("target-focus-flash");
          void el.offsetWidth;
          el.classList.add("target-focus-flash");
        }
      }
    }, 80);
  };

  const togglePanel = (panel: "weather" | "daylight" | "wear") => {
    setActivePanel((prev) => {
      const next = prev === panel ? null : panel;
      if (next) scrollToDrawer(next, false);
      return next;
    });
  };

  const openWeatherAndScroll = () => {
    setActivePanel("weather");
    scrollToDrawer("weather", true);
  };

  const tonightPlan = useMemo(
    () => buildAuroraTonightPlan(weather, aurora, astronomy, verdict, true),
    [weather, aurora, astronomy, verdict]
  );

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

  const { conditionTag, ideas: todayIdeas } = getSmartTodayPlan(
    activeSeason,
    weather,
    !isPreviewingOtherSeason
  );

  const featuredTours = ACTIVITIES.filter((a) =>
    a.seasons.includes(activeSeason)
  ).slice(0, 5);

  const hungryIds =
    activeSeason === "winter"
      ? [
          "restaurant-kungsleden",
          "brasserie-fjallkoket",
          "sky-station-cafe",
          "godisfabriken",
        ]
      : [
          "restaurant-kungsleden",
          "bistro-storstugan",
          "brasserie-fjallkoket",
          "godisfabriken",
        ];

  const hungryPicks = hungryIds
    .map((id) => EAT_PLACES.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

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

  // Honest Aurora card gradient — vivid emerald ONLY when sky is genuinely dark AND aurora is active!
  const auroraTileGlow = isBrightAllNight
    ? "linear-gradient(145deg, #1B3A63 0%, #9A5518 56%, #D97706 100%)"
    : isDaylightBeforeDark
      ? "linear-gradient(145deg, #152142 0%, #2C396B 56%, #7C4434 100%)"
      : verdict.tone === "go"
        ? "linear-gradient(145deg, #041D1A 0%, #0A463A 54%, #10765C 100%)"
        : verdict.tone === "wait"
          ? "linear-gradient(145deg, #0F172F 0%, #1E2554 58%, #362C52 100%)"
          : "linear-gradient(145deg, #0E1525 0%, #19243D 58%, #26324E 100%)";

  const auroraSvgMode: "active" | "wait" | "quiet" | "twilight" | "midnight-sun" =
    isBrightAllNight
      ? "midnight-sun"
      : isDaylightBeforeDark
        ? "twilight"
        : verdict.tone === "go"
          ? "active"
          : verdict.tone === "wait"
            ? "wait"
            : "quiet";

  const auroraDotColor = isBrightAllNight
    ? "#FDE047"
    : isDaylightBeforeDark
      ? "#FBBF24"
      : verdict.tone === "go"
        ? "#4ADE80"
        : verdict.tone === "wait"
          ? "#FBBF24"
          : "#94A3B8";

  // Condition-adaptive high-contrast palettes for Weather, Daylight, and Clothes tiles
  const weatherSym = (weather.symbolCode ?? "").toLowerCase();
  const isClearWarm =
    (weatherSym.includes("clear") || weatherSym.includes("fair")) &&
    weather.temperatureC >= 2;
  const weatherCardBg = isClearWarm
    ? "linear-gradient(145deg, #0369A1 0%, #0284C7 56%, #0EA5E9 100%)"
    : weather.temperatureC <= -12
      ? "linear-gradient(145deg, #0A2744 0%, #0E4775 56%, #1368A1 100%)"
      : "linear-gradient(145deg, #0C365C 0%, #12568A 56%, #1D75B0 100%)";

  const daylightIsBright = isPreviewingOtherSeason
    ? activeSeason !== "winter"
    : !astronomy.isDarkEnough && !astronomy.isPolarNight;

  const daylightCardBg = daylightIsBright
    ? "linear-gradient(145deg, #9A3412 0%, #C25E0A 54%, #E59819 100%)"
    : "linear-gradient(145deg, #1A1744 0%, #312570 55%, #6B2D6C 100%)";

  // Used inside the Daylight explainer drawer
  const daylightTint = daylightIsBright
    ? {
        bg: "linear-gradient(155deg, rgba(245, 158, 11, 0.14) 0%, rgba(251, 191, 36, 0.05) 100%)",
        border: "rgba(217, 119, 6, 0.28)",
        badgeBg: "rgba(245, 158, 11, 0.18)",
        accent: "#B45309",
      }
    : {
        bg: "linear-gradient(155deg, rgba(99, 102, 241, 0.14) 0%, rgba(168, 85, 247, 0.05) 100%)",
        border: "rgba(99, 102, 241, 0.28)",
        badgeBg: "rgba(99, 102, 241, 0.18)",
        accent: "#4338CA",
      };

  const wearCardBg =
    effectiveFeelsLike <= -10 || activeSeason === "winter"
      ? "linear-gradient(145deg, #0A3A3D 0%, #0F5E60 56%, #167E78 100%)"
      : effectiveFeelsLike <= 4
        ? "linear-gradient(145deg, #7A2B11 0%, #A93E18 56%, #CB5924 100%)"
        : "linear-gradient(145deg, #123D2B 0%, #1D5E41 56%, #2C8058 100%)";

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
        <div className="relative h-[410px] w-full overflow-hidden sm:h-[445px] lg:h-[480px]">
          <img
            key={`${season.id}-${heroScene.image}`}
            src={getSeasonalPhoto(heroScene.image, activeSeason)}
            alt={heroScene.alt}
            className="night-media-filter animate-photo-reveal h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{ background: heroScene.overlay }}
          />

          {/* Top Floating Bar: Date + Compact Weather Pill (calm & minimal) */}
          <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/48 px-3 py-1.5 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
              <ActiveSeasonIcon strokeWidth={2} className="h-3.5 w-3.5 text-sky-200" />
              <span>{astronomy.localDateStr}</span>
            </span>

            <button
              type="button"
              id="today-weather-toggle"
              aria-expanded={activePanel === "weather"}
              onClick={openWeatherAndScroll}
              className="mono-num inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-950/68 px-3 py-1.5 text-[11.5px] font-bold text-white ring-1 ring-sky-300/35 backdrop-blur-md transition-transform active:scale-95"
              title="Open live Abisko weather & forecast"
            >
              <CurrentWeatherIcon strokeWidth={2} className="h-3.5 w-3.5 text-sky-300" />
              <span>{formatTempValue(weather.temperatureC, tempUnit)}</span>
              <ChevronDown strokeWidth={2.2} className="h-3.5 w-3.5 text-sky-200" />
            </button>
          </div>

          {/* Clean Hero Greeting + Sky Mood Pill */}
          <div className="absolute inset-x-5 bottom-5 text-white">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] font-bold text-white ring-1 ring-white/20 backdrop-blur-md">
              <span className="relative flex h-2 w-2 items-center justify-center">
                {auroraSvgMode === "active" && (
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                    style={{ background: auroraDotColor }}
                  />
                )}
                <span
                  className="relative h-2 w-2 rounded-full"
                  style={{
                    background: auroraDotColor,
                    boxShadow: `0 0 8px ${auroraDotColor}`,
                  }}
                />
              </span>
              <span>{heroScene.badge}</span>
            </span>
            <h1 className="font-display text-[34px] leading-[1.04] font-extrabold tracking-[-0.03em] text-white drop-shadow-md">
              {astronomy.timeGreeting}
            </h1>
          </div>
        </div>

        {/* High-Contrast Vivid 2x2 Arctic Conditions Hub with Custom Graphics */}
        <div className="grid grid-cols-2 gap-2.5 p-3">
          {/* 1. Weather Card — Deep Glacier Sapphire + Mountain & Live Sky Graphic */}
          <button
            type="button"
            id="today-weather-tile"
            onClick={() => togglePanel("weather")}
            aria-expanded={activePanel === "weather"}
            className="today-vivid-card relative flex min-h-[146px] flex-col justify-between overflow-hidden rounded-[22px] border border-white/15 p-3.5 text-left text-white shadow-md transition-transform active:scale-[0.98]"
            style={{
              background: weatherCardBg,
              boxShadow:
                activePanel === "weather"
                  ? "0 0 0 2.5px #38BDF8, 0 10px 24px -10px rgba(3, 105, 161, 0.55)"
                  : "0 8px 20px -12px rgba(10, 39, 68, 0.55)",
            }}
          >
            <WeatherGraphicSvg
              symbolCode={weather.symbolCode}
              isDark={astronomy.isDarkEnough}
              windSpeedMs={weather.windSpeedMs}
            />

            <div className="relative flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/18 text-sky-100 ring-1 ring-white/20 backdrop-blur-xs">
                  <CurrentWeatherIcon strokeWidth={2.1} className="h-4 w-4" />
                </span>
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-sky-100">
                  Weather
                </span>
              </div>
              {activePanel === "weather" ? (
                <ChevronUp
                  strokeWidth={2.2}
                  className="h-4 w-4 shrink-0 text-white"
                />
              ) : (
                <ChevronDown
                  strokeWidth={2.1}
                  className="h-4 w-4 shrink-0 text-white/75"
                />
              )}
            </div>

            <div className="relative mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="mono-num text-[28px] leading-none font-extrabold tracking-tight text-white drop-shadow-xs">
                  {formatTempValue(weather.temperatureC, tempUnit)}
                </span>
                <span className="text-[11px] font-bold text-sky-100/95">
                  {currentWeatherInfo.label}
                </span>
              </div>
            </div>

            <div className="relative mt-2.5 space-y-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/28">
                <div
                  className="h-full rounded-full bg-sky-200 transition-all duration-500"
                  style={{
                    width: `${Math.max(10, 100 - weather.clouds.total)}%`,
                  }}
                />
              </div>
              <p className="mono-num text-[9.5px] font-semibold tracking-tight text-white/88">
                Feels {formatTempValue(liveFeelsLike, tempUnit)} ·{" "}
                {formatWindValue(weather.windSpeedMs, windUnit)} {windDir}
              </p>
            </div>
          </button>

          {/* 2. Honest Aurora / Arctic Sky Card — Lapporten Silhouette + Live Ribbons */}
          <button
            type="button"
            id="today-aurora-banner"
            onClick={() => onOpenTab("aurora")}
            className={`today-vivid-card relative flex min-h-[146px] flex-col justify-between overflow-hidden rounded-[22px] border p-3.5 text-left text-white shadow-md transition-transform active:scale-[0.98] ${
              auroraSvgMode === "active"
                ? "animate-aurora-card-halo border-emerald-300/45"
                : "border-white/15"
            }`}
            style={{
              background: auroraTileGlow,
              boxShadow:
                auroraSvgMode === "active"
                  ? undefined
                  : "0 8px 20px -12px rgba(4, 29, 26, 0.6)",
            }}
          >
            <AuroraCurtainSvg mode={auroraSvgMode} />

            <div className="relative flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/16 ring-1 ring-white/20 backdrop-blur-xs ${
                    auroraSvgMode === "active" ? "animate-aurora-bell-halo" : ""
                  }`}
                  style={{ color: auroraDotColor }}
                >
                  <AuroraIcon strokeWidth={2.1} className="h-4 w-4" />
                </span>
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-white/92">
                  {isBrightAllNight
                    ? isSummerSeason
                      ? "Midnight Sun"
                      : "Bright Nights"
                    : "Aurora"}
                </span>
              </div>
              <ArrowUpRight
                strokeWidth={2.2}
                className={`h-4 w-4 shrink-0 text-white/85 ${
                  auroraSvgMode === "active" ? "animate-aurora-nudge" : ""
                }`}
              />
            </div>

            <div className="relative mt-2">
              <p className="line-clamp-2 text-[15.5px] leading-tight font-extrabold text-white drop-shadow-xs">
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

            <div className="relative mt-2">
              <span
                className={`inline-flex max-w-full items-center gap-1.5 truncate rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white ring-1 backdrop-blur-xs ${
                  auroraSvgMode === "active"
                    ? "animate-aurora-pill bg-emerald-950/65 ring-emerald-300/50"
                    : "bg-black/40 ring-white/20"
                }`}
              >
                <span className="relative flex h-1.5 w-1.5 shrink-0 items-center justify-center">
                  {auroraSvgMode === "active" && (
                    <span
                      className="absolute inline-flex h-2.5 w-2.5 animate-ping rounded-full opacity-75"
                      style={{ background: auroraDotColor }}
                    />
                  )}
                  <span
                    className="relative h-1.5 w-1.5 rounded-full"
                    style={{
                      background: auroraDotColor,
                      boxShadow: `0 0 6px ${auroraDotColor}`,
                    }}
                  />
                </span>
                <span className="truncate">
                  {isBrightAllNight
                    ? "Returns late Aug"
                    : tonightPlan.bestWindowBadge}
                </span>
              </span>
            </div>
          </button>

          {/* 3. Daylight / Polar Night Card — Deep Twilight Indigo or Solar Gold + Live Sun Arc */}
          <button
            type="button"
            id="today-daylight-toggle"
            onClick={() => togglePanel("daylight")}
            aria-expanded={activePanel === "daylight"}
            className="today-vivid-card relative flex min-h-[146px] flex-col justify-between overflow-hidden rounded-[22px] border border-white/15 p-3.5 text-left text-white shadow-md transition-transform active:scale-[0.98]"
            style={{
              background: daylightCardBg,
              boxShadow:
                activePanel === "daylight"
                  ? "0 0 0 2.5px #F472B6, 0 10px 24px -10px rgba(49, 37, 112, 0.55)"
                  : "0 8px 20px -12px rgba(26, 23, 68, 0.55)",
            }}
          >
            <SunArcGraphicSvg
              astronomy={astronomy}
              activeSeason={activeSeason}
              isPreviewingOtherSeason={isPreviewingOtherSeason}
            />

            <div className="relative flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/18 text-amber-200 ring-1 ring-white/20 backdrop-blur-xs">
                  <DaylightConditionIcon
                    astronomy={astronomy}
                    activeSeason={activeSeason}
                    isPreviewingOtherSeason={isPreviewingOtherSeason}
                    strokeWidth={2.1}
                    className="h-4 w-4"
                  />
                </span>
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-white/92">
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
                  strokeWidth={2.2}
                  className="h-4 w-4 shrink-0 text-white"
                />
              ) : (
                <ChevronDown
                  strokeWidth={2.1}
                  className="h-4 w-4 shrink-0 text-white/75"
                />
              )}
            </div>

            <p className="relative mt-2.5 text-[16px] leading-snug font-extrabold tracking-tight text-white drop-shadow-xs">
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

            <p className="relative mt-1.5 text-[10.5px] leading-snug font-semibold text-white/85">
              {isPreviewingOtherSeason
                ? season.months
                : astronomy.daylightSubShort}
            </p>
          </button>

          {/* 4. What to Wear Card — Swedish Lapland Reindeer & Ledkryss Motif (details hidden until tapped) */}
          <button
            type="button"
            id="today-wear-toggle"
            onClick={() => togglePanel("wear")}
            aria-expanded={activePanel === "wear"}
            className="today-vivid-card relative flex min-h-[146px] flex-col justify-between overflow-hidden rounded-[22px] border border-white/15 p-3.5 text-left text-white shadow-md transition-transform active:scale-[0.98]"
            style={{
              background: wearCardBg,
              boxShadow:
                activePanel === "wear"
                  ? "0 0 0 2.5px #2DD4BF, 0 10px 24px -10px rgba(15, 94, 96, 0.55)"
                  : "0 8px 20px -12px rgba(10, 58, 61, 0.55)",
            }}
          >
            <LaplandHeritageGraphicSvg />

            <div className="relative flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/18 text-teal-100 ring-1 ring-white/20 backdrop-blur-xs">
                  <WearIcon strokeWidth={2.1} className="h-4 w-4" />
                </span>
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-white/92">
                  Clothes
                </span>
              </div>
              {activePanel === "wear" ? (
                <ChevronUp
                  strokeWidth={2.2}
                  className="h-4 w-4 shrink-0 text-white"
                />
              ) : (
                <ChevronDown
                  strokeWidth={2.1}
                  className="h-4 w-4 shrink-0 text-white/75"
                />
              )}
            </div>

            <p className="relative mt-2.5 text-[15.5px] leading-snug font-extrabold tracking-tight text-white drop-shadow-xs">
              {layering.headline}
            </p>

            <p className="relative mt-1.5 text-[10.5px] leading-snug font-semibold text-white/85">
              {layering.shortHint}
            </p>
          </button>
        </div>

        {/* Drawer 1: Live Weather Forecast (MET Norway) */}
        {activePanel === "weather" && (
          <div
            id="today-weather-panel"
            className="scroll-mt-16 space-y-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"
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
              className="today-vivid-card flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{
                background: "linear-gradient(135deg, #134E36 0%, #1E7A52 100%)",
              }}
            >
              <KungsledenGateIcon strokeWidth={2.1} className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-[20px] leading-tight font-extrabold text-[var(--text-primary)]">
                What to do today
              </h2>
              <p className="mt-0.5 text-[11.5px] font-medium text-[var(--text-secondary)]">
                {conditionTag}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("hikes")}
            className="shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition-transform active:scale-95"
            style={{
              background: "var(--season-primary)",
              color: "var(--season-ink)",
              borderColor: "transparent",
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
              className="surface-card group relative block h-60 w-full overflow-hidden text-left shadow-md transition-transform active:scale-[0.99]"
            >
              <img
                src={getSeasonalPhoto(leadIdea.image, activeSeason)}
                alt={leadIdea.title}
                loading="lazy"
                className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,12,18,0.18) 0%, rgba(8,12,18,0.12) 38%, rgba(8,12,18,0.90) 100%)",
                }}
              />
              <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-600/90 px-3 py-1 text-[10.5px] font-bold text-white shadow-sm ring-1 ring-white/25 backdrop-blur-md">
                  {leadIdea.badge}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/30 backdrop-blur-md">
                  <ArrowUpRight strokeWidth={2.2} className="h-4 w-4" />
                </span>
              </div>
              <div className="absolute inset-x-4 bottom-4 text-white">
                <p className="text-[21px] leading-tight font-extrabold text-white drop-shadow-sm">
                  {leadIdea.title}
                </p>
                <p className="mt-1 truncate text-xs font-medium text-white/90">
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
                  className="surface-card group relative block h-44 w-full overflow-hidden text-left shadow-sm transition-transform active:scale-[0.98]"
                >
                  <img
                    src={getSeasonalPhoto(idea.image, activeSeason)}
                    alt={idea.title}
                    loading="lazy"
                    className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(8,12,18,0.16) 0%, rgba(8,12,18,0.14) 38%, rgba(8,12,18,0.90) 100%)",
                    }}
                  />
                  <span className="absolute top-2.5 left-2.5 max-w-[85%] truncate rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[9.5px] font-bold text-white ring-1 ring-white/25 backdrop-blur-md">
                    {idea.badge}
                  </span>
                  <div className="absolute inset-x-3 bottom-3 text-white">
                    <p className="line-clamp-2 text-[14.5px] leading-snug font-extrabold text-white drop-shadow-xs">
                      {idea.title}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] font-medium text-white/86">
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
              className="today-vivid-card flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{
                background: "linear-gradient(135deg, #0C4A6E 0%, #0284C7 100%)",
              }}
            >
              <Sparkles strokeWidth={2.1} className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-[20px] leading-tight font-extrabold text-[var(--text-primary)]">
                Tours &amp; lessons
              </h2>
              <p className="mt-0.5 text-[11.5px] font-medium text-[var(--text-secondary)]">
                Local guides · STF &amp; Abisko operators
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("activities")}
            className="shrink-0 rounded-full border border-sky-600/25 bg-sky-600/12 px-3 py-1.5 text-[11.5px] font-bold text-sky-700 transition-transform active:scale-95 dark:text-sky-300"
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
              className="surface-card group relative h-56 w-44 shrink-0 overflow-hidden text-left shadow-sm transition-transform active:scale-[0.98]"
            >
              <img
                src={getSeasonalPhoto(tour.image, activeSeason, tour.seasonalImages)}
                alt={tour.name}
                loading="lazy"
                className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,12,18,0.18) 0%, rgba(8,12,18,0.10) 42%, rgba(8,12,18,0.92) 100%)",
                }}
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-sky-950/80 px-2.5 py-0.5 text-[10px] font-bold text-sky-100 ring-1 ring-sky-300/35 backdrop-blur-md">
                {tour.duration}
              </span>
              <div className="absolute inset-x-3 bottom-3 text-white">
                {tour.provider && (
                  <p className="truncate text-[10px] font-semibold text-sky-200/90">
                    {tour.provider.split("·")[0].trim()}
                  </p>
                )}
                <p className="mt-0.5 line-clamp-2 text-[14px] leading-snug font-extrabold text-white drop-shadow-xs">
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
              className="today-vivid-card flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{
                background: "linear-gradient(135deg, #9A3412 0%, #D97706 100%)",
              }}
            >
              <CloudberryIcon strokeWidth={2} className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-[20px] leading-tight font-extrabold text-[var(--text-primary)]">
                Are you hungry?
              </h2>
              <p className="mt-0.5 text-[11.5px] font-medium text-[var(--text-secondary)]">
                Lapland dining, STF fika &amp; groceries
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("eat")}
            className="shrink-0 rounded-full border border-amber-700/25 bg-amber-600/12 px-3 py-1.5 text-[11.5px] font-bold text-amber-800 transition-transform active:scale-95 dark:text-amber-300"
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
              className="surface-card group relative h-38 overflow-hidden text-left shadow-sm transition-transform active:scale-[0.98]"
            >
              <img
                src={getSeasonalPhoto(place.image, activeSeason, place.seasonalImages)}
                alt={place.name}
                loading="lazy"
                className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,12,16,0.14) 0%, rgba(10,12,16,0.16) 40%, rgba(10,12,16,0.90) 100%)",
                }}
              />
              <span className="absolute top-2 left-2 rounded-full bg-amber-950/80 px-2.5 py-0.5 text-[9.5px] font-bold text-amber-100 ring-1 ring-amber-300/35 backdrop-blur-md">
                {place.booking}
              </span>
              <div className="absolute inset-x-3 bottom-2.5 text-white">
                <p className="truncate text-[13.5px] font-extrabold text-white drop-shadow-xs">
                  {place.name}
                </p>
                <p className="truncate text-[10.5px] font-medium text-white/82">
                  {place.hubLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Find Your Own Abisko — Quiet Moments & Respectful Exploration */}
      {(() => {
        const isSnow = activeSeason === "winter" || activeSeason === "spring";
        const localFavorites = [
          {
            id: "fav-kokkaffe",
            tag: "By the fire",
            title: "Kokkaffe over fire",
            meta: "Torneträsk shore shelter",
            image: "./images/fav-kokkaffe.jpg",
            Icon: Coffee,
            pillBg: "rgba(180, 83, 9, 0.80)",
            where: "Designated lakeside fireplaces along Torneträsk shore (10 min walk from STF Turiststation) or inside Abisko Guesthouse courtyard.",
            story:
              "Nothing tastes quite like traditional Swedish kokkaffe — coarsely ground coffee boiled straight in a soot-blackened kettle over birchwood flames, then settled with a splash of cold lake water.",
            tip: "Use only designated park fireplaces (never light fires directly on fragile tundra moss), bring dry birch or buy firewood at STF, and make sure embers are completely out before leaving.",
            actionLabel: "Show shore trail",
            exploreSub: "hikes" as ExploreSubTabId,
            exploreItemId: "tornetrask-shore-picnic",
            mapPinId: "map-tornetrask-picnic",
          },
          {
            id: "fav-fika",
            tag: "Afternoon pause",
            title: "Cinnamon buns",
            meta: "Abisko Mountain Lodge",
            image: "./images/fav-kanelbulle.jpg",
            Icon: Sparkles,
            pillBg: "rgba(154, 52, 18, 0.80)",
            where: "Abisko Mountain Lodge lounge (Abisko Östra, 5 min from station).",
            story:
              "Warm cardamom-spiced Swedish kanelbullar dusted with pearl sugar, enjoyed beside the crackling timber fireplace after a crisp walk in the valley — a genuine local afternoon ritual.",
            tip: "Drop in quietly mid-afternoon (around 14:30–16:00) outside the dinner rush, and pair it with freshly brewed coffee.",
            actionLabel: "See Lodge & Eat",
            exploreSub: "eat" as ExploreSubTabId,
            exploreItemId: "brasserie-fjallkoket",
            mapPinId: "map-lodge",
          },
          {
            id: "fav-view",
            tag: "Open horizon",
            title: "Mt. Njullá & Lapporten",
            meta: "Quiet ridge panorama",
            image: getSeasonalPhoto("./images/place-njulla.jpg", activeSeason),
            Icon: Mountain,
            pillBg: "rgba(3, 105, 161, 0.80)",
            where: "Mt. Njullá chairlift / upper ridge overlooking Lake Torneträsk & Lapporten (900–1,164 m).",
            story:
              "Rise smoothly above the birch treeline for one of Sweden's widest horizons — seeing Lapporten's glacial U-shaped valley, the frozen or shimmering sweep of Lake Torneträsk, and snow-dusted peaks stretching toward Norway.",
            tip: "It's always 5–8°C colder and much windier on the ridge than in the village. Bring a wind shell, goggles or sunglasses, and extra warm layer.",
            actionLabel: "See Njullá trail",
            exploreSub: "hikes" as ExploreSubTabId,
            exploreItemId: "njulla-summit",
            mapPinId: "map-njulla",
          },
          {
            id: "fav-thrill",
            tag: "With a guide",
            title: isSnow ? "Ice climbing" : "Kåppasjokk cave",
            meta: "Certified local guides",
            image: isSnow
              ? "./images/activity-ice-climbing.jpg"
              : getSeasonalPhoto("./images/bjorkliden-cave.jpg", activeSeason),
            Icon: isSnow ? Snowflake : Mountain,
            pillBg: "rgba(15, 118, 110, 0.80)",
            where: isSnow
              ? "Frozen waterfalls in Abisko Canyon & nearby cliffs (guided only)."
              : "Kåppashålsgrottan limestone karst system above Björkliden.",
            story: isSnow
              ? "Climb shimmering curtains of solid blue Arctic ice with crampons and ice axes on a safe top-rope belay — beginner-friendly and run by experienced local mountain guides."
              : "Explore echoing subterranean chambers carved by rushing glacial meltwater through soluble limestone bedrock — one of Sweden's longest karst cave systems.",
            tip: isSnow
              ? "All technical gear, helmets & boots are provided. Never step onto river ice in Abisko Canyon on your own."
              : "Enter caves strictly with a certified Björkliden guide (helmets, headlamps & overalls included).",
            actionLabel: "See guided tour",
            exploreSub: "activities" as ExploreSubTabId,
            exploreItemId: isSnow ? "ice-climbing" : "kappasjokk-cave-tour",
            mapPinId: isSnow ? "map-canyon" : "map-kappasjokk-cave",
          },
          {
            id: "fav-dinner",
            tag: "Local table",
            title: "Brasserie Fjällköket",
            meta: "Small kitchen · book ahead",
            image: "./images/eat-fjallkoket.jpg",
            Icon: Utensils,
            pillBg: "rgba(124, 45, 18, 0.82)",
            where: "Inside Abisko Mountain Lodge (Abisko Östra).",
            story:
              "Intimate wood-lined dining room cooking seasonal Arctic ingredients — Torneträsk Arctic char, local moose, wild mushrooms, and cloudberries — in a calm, unhurried atmosphere.",
            tip: "Only a small number of tables each evening. Reserve ahead directly with Abisko Mountain Lodge so you don't miss out.",
            actionLabel: "Dining details",
            exploreSub: "eat" as ExploreSubTabId,
            exploreItemId: "brasserie-fjallkoket",
            mapPinId: "map-fjallkoket",
          },
          {
            id: "fav-quiet",
            tag: "Stillness",
            title: "Stornabben at dusk",
            meta: "2.5 km RT · peaceful view",
            image: getSeasonalPhoto("./images/place-stornabben.jpg", activeSeason),
            Icon: MoonStar,
            pillBg: "rgba(6, 95, 70, 0.82)",
            where: "Short hilltop trail starting south from Abisko Östra (495 m).",
            story:
              "A gentle birch-forest climb that takes you above village roofs into complete silence — watching pastel Polar Night twilight, golden summer sun, or crisp autumn ruska spread across Lake Torneträsk and Lapporten.",
            tip: "In winter, pack microspikes and a red-mode headlamp for the way down so you preserve your night vision (and others').",
            actionLabel: "Trail & GPX",
            exploreSub: "hikes" as ExploreSubTabId,
            exploreItemId: "stornabben",
            mapPinId: "map-stornabben",
          },
        ];

        const activeFav = localFavorites.find((f) => f.id === selectedFavId) ?? null;

        return (
          <section className="space-y-3" aria-label="Find your own Abisko">
            <div className="px-0.5">
              <p className="mono-num text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--season-primary)]">
                Explore at your own pace
              </p>
              <h2 className="font-display mt-0.5 text-[22px] leading-tight font-semibold text-[var(--text-primary)]">
                Find Your Own Abisko
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                Quiet places and local rituals — tap any photo to read more
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {localFavorites.map((fav) => (
                <button
                  key={fav.id}
                  type="button"
                  onClick={() => setSelectedFavId(fav.id)}
                  className="surface-card group relative h-40 overflow-hidden text-left ring-1 ring-white/10 transition-transform active:scale-[0.98]"
                >
                  <img
                    src={fav.image}
                    alt={fav.title}
                    loading="lazy"
                    className="night-media-filter h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(10,14,18,0.06) 15%, rgba(10,14,18,0.90) 100%)",
                    }}
                  />
                  <span
                    className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold text-white ring-1 ring-white/20 backdrop-blur-md"
                    style={{ background: fav.pillBg }}
                  >
                    <fav.Icon strokeWidth={2.2} className="h-2.5 w-2.5 shrink-0" />
                    <span>{fav.tag}</span>
                  </span>
                  <div className="absolute inset-x-3 bottom-2.5 text-white">
                    <p className="font-display text-[14px] leading-snug font-semibold text-white">
                      {fav.title}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] font-medium text-white/80">
                      {fav.meta}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Quiet Stewardship Card */}
            <button
              type="button"
              onClick={() => onOpenNatureTopic("rules")}
              className="group block w-full overflow-hidden rounded-[22px] border p-4 text-left transition-transform active:scale-[0.99]"
              style={{
                background:
                  "linear-gradient(145deg, color-mix(in srgb, var(--season-soft) 88%, var(--bg-surface) 12%) 0%, var(--bg-surface) 100%)",
                borderColor: "color-mix(in srgb, var(--season-primary) 22%, var(--border-subtle) 78%)",
                boxShadow: "0 6px 20px -10px color-mix(in srgb, var(--season-primary) 20%, transparent 80%)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      background: "color-mix(in srgb, var(--season-primary) 16%, transparent 84%)",
                      color: "var(--season-primary)",
                    }}
                  >
                    <Leaf strokeWidth={2} className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] leading-tight font-semibold text-[var(--text-primary)]">
                      Explore with respect
                    </p>
                    <p className="text-[10.5px] font-medium text-[var(--text-muted)]">
                      Abisko is a living national park &amp; home
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[var(--season-primary)] transition-transform group-hover:translate-x-0.5">
                  <span>Guide</span>
                  <ChevronRight strokeWidth={2.2} className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  { icon: Mountain, label: "Nature", note: "Stay on marked trails" },
                  { icon: Sparkles, label: "Wildlife", note: "Watch quietly afar" },
                  { icon: Coffee, label: "Locals", note: "Respect homes & herds" },
                  { icon: ShieldCheck, label: "Rules", note: "Leave zero trace" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-2.5 py-2"
                  >
                    <item.icon
                      strokeWidth={2}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--season-primary)]"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] leading-tight font-bold text-[var(--text-primary)]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[10px] leading-snug text-[var(--text-secondary)]">
                        {item.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </button>

            {/* Detail Modal / Sheet when a Local Favorite is tapped */}
            {activeFav && (
              <div
                className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-3 backdrop-blur-xs sm:items-center"
                role="dialog"
                aria-modal="true"
                aria-label={activeFav.title}
                onClick={() => setSelectedFavId(null)}
              >
                <div
                  className="surface-card w-full max-w-md overflow-hidden shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative h-60 w-full overflow-hidden">
                    <img
                      src={activeFav.image}
                      alt={activeFav.title}
                      className="night-media-filter h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(10,14,18,0.22) 0%, rgba(10,14,18,0.12) 45%, rgba(10,14,18,0.90) 100%)",
                      }}
                    />
                    <span
                      className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold text-white ring-1 ring-white/25 backdrop-blur-md"
                      style={{ background: activeFav.pillBg }}
                    >
                      <activeFav.Icon strokeWidth={2.2} className="h-3 w-3" />
                      <span>{activeFav.tag}</span>
                    </span>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setSelectedFavId(null)}
                      className="absolute top-3.5 right-3.5 rounded-full bg-black/55 p-2 text-white ring-1 ring-white/20 backdrop-blur-md"
                    >
                      <X strokeWidth={2.2} className="h-4 w-4" />
                    </button>
                    <div className="absolute inset-x-4 bottom-3.5 text-white">
                      <h3 className="font-display text-2xl leading-tight font-semibold text-white">
                        {activeFav.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-white/85">
                        {activeFav.meta}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 p-4 text-xs">
                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {activeFav.story}
                    </p>
                    <div className="rounded-xl bg-[var(--bg-surface-subtle)] p-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                      <strong className="font-bold text-[var(--text-primary)]">
                        Where:{" "}
                      </strong>
                      {activeFav.where}
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] p-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                      <strong className="font-bold text-[var(--season-primary)]">
                        Gentle local tip:{" "}
                      </strong>
                      {activeFav.tip}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const { exploreSub, exploreItemId } = activeFav;
                          setSelectedFavId(null);
                          onOpenExplore(exploreSub, exploreItemId);
                        }}
                        className="flex-1 rounded-xl px-4 py-2.5 text-xs font-bold"
                        style={{
                          background: "var(--season-primary)",
                          color: "var(--season-ink)",
                        }}
                      >
                        {activeFav.actionLabel} →
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const pin = activeFav.mapPinId;
                          setSelectedFavId(null);
                          onLocateOnMap(pin);
                        }}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)]"
                      >
                        Map
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Compact Practical Quick Links */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                id="today-gear-rental-card"
                onClick={() => onOpenExplore("seasons")}
                className="surface-card flex flex-col items-center gap-1.5 rounded-[18px] px-2 py-3 text-center transition-transform active:scale-[0.97]"
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{
                    background: "color-mix(in srgb, var(--season-primary) 13%, transparent 87%)",
                    color: "var(--season-primary)",
                  }}
                >
                  <Backpack strokeWidth={2} className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <span className="block text-[11.5px] leading-tight font-bold text-[var(--text-primary)]">
                    Good to know
                  </span>
                  <span className="mt-0.5 block text-[9.5px] font-medium text-[var(--text-muted)]">
                    Tips &amp; gear
                  </span>
                </div>
              </button>

              <button
                type="button"
                id="today-transport-card"
                onClick={() => onOpenExplore("transport")}
                className="surface-card flex flex-col items-center gap-1.5 rounded-[18px] px-2 py-3 text-center transition-transform active:scale-[0.97]"
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{
                    background: "color-mix(in srgb, var(--season-primary) 13%, transparent 87%)",
                    color: "var(--season-primary)",
                  }}
                >
                  <TrainFront strokeWidth={2} className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <span className="block text-[11.5px] leading-tight font-bold text-[var(--text-primary)]">
                    Travel A→B
                  </span>
                  <span className="mt-0.5 block text-[9.5px] font-medium text-[var(--text-muted)]">
                    Train &amp; bus
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenNatureTopic("rules")}
                className="surface-card flex flex-col items-center gap-1.5 rounded-[18px] px-2 py-3 text-center transition-transform active:scale-[0.97]"
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{
                    background: "color-mix(in srgb, var(--season-primary) 13%, transparent 87%)",
                    color: "var(--season-primary)",
                  }}
                >
                  {activeSeason === "winter" || activeSeason === "spring" ? (
                    <WinterCrossIcon strokeWidth={2} className="h-[18px] w-[18px]" />
                  ) : (
                    <ShieldCheck strokeWidth={2} className="h-[18px] w-[18px]" />
                  )}
                </span>
                <div>
                  <span className="block text-[11.5px] leading-tight font-bold text-[var(--text-primary)]">
                    National Park
                  </span>
                  <span className="mt-0.5 block text-[9.5px] font-medium text-[var(--text-muted)]">
                    Rules &amp; map
                  </span>
                </div>
              </button>
            </div>

            <EmergencyRescueCard />
          </section>
        );
      })()}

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
