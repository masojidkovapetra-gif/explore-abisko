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
): { conditionNote: string; ideas: TodayIdea[] } {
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
        conditionNote: isBitterCold
          ? "Crisp Arctic freeze today — favor sheltered walks, warm indoor stops, and guided tours with expedition suits."
          : isWindy
            ? "Breezy on the open lake today — sheltered birch woods and cozy indoor spots feel best."
            : "Fresh snow falling in the valley — stick to close, sheltered paths and warm up with fika or sauna.",
        ideas: [
          {
            id: "win-sheltered-canyon",
            badge: "30–45 min · Sheltered",
            title: "Frozen Abisko Canyon Overlook",
            detail:
              "Just minutes from STF Turiststation — dramatic blue ice walls with an easy escape back into the warm lounge.",
            image: "./images/nature-canyon.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "win-cozy-sauna",
            badge: "Warm & cozy",
            title: "Naturum Museum & Wood-Fired Sauna",
            detail:
              "Explore free Sámi & Arctic wildlife exhibits at Naturum, then warm up in a Nordic sauna.",
            image: "./images/activity-sauna.jpg",
            action: { kind: "explore", sub: "activities" },
          },
          {
            id: "win-guided-suit",
            badge: "Thermal suits included",
            title: "Guided Ice Climbing or Sámi Excursion",
            detail:
              "Local guides lend full Arctic overalls and pick the calmest spots in the valley.",
            image: "./images/activity-ice-climbing.jpg",
            action: { kind: "explore", sub: "activities" },
          },
        ],
      };
    }

    return {
      conditionNote: isClear
        ? "Clear Blue-Hole skies today — panoramic winter viewpoints and crisp valley walks are shining."
        : "Calm Arctic winter day — ideal for snowy local trails, ski lessons, or a guided excursion.",
      ideas: [
        {
          id: "win-kungsleden",
          badge: "45 min · Must-do",
          title: "Kungsleden Portal & Frozen Canyon",
          detail:
            "Walk beneath the wooden King's Trail archway and follow snowy boardwalks above frozen turquoise rapids.",
          image: "./images/place-kungsleden.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "win-stornabben",
          badge: "1 h · Panoramic",
          title: "Blue-Hour Walk to Stornabben",
          detail:
            "Gentle snow path from Abisko Östra to a 360° rocky headland facing Lapporten & Lake Torneträsk.",
          image: "./images/place-stornabben.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "win-ski-lesson",
          badge: "Beginner friendly",
          title: "STF Nordic Ski Lesson or Snowmobile",
          detail:
            "Try classic cross-country skiing from STF or glide across snowy highlands outside the park.",
          image: "./images/activity-stf-ski.jpg",
          action: { kind: "explore", sub: "activities" },
        },
      ],
    };
  }

  if (season === "spring") {
    if (isWindy || isSnowing) {
      return {
        conditionNote:
          "Blustery spring mountain weather — stay sheltered among the birch trees or join a cozy local tour.",
        ideas: [
          {
            id: "spr-njakajaure",
            badge: "1.5 h · Sheltered forest",
            title: "Snowshoe Loop to Lake Njakajaure",
            detail:
              "Protected birch woods where willow ptarmigan and moose shelter from valley gusts.",
            image: "./images/place-abiskojaure.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "spr-sami",
            badge: "Cultural trip",
            title: "Sámi Culture & Reindeer Experience",
            detail:
              "Meet Sámi hosts inside a warm lávvu as spring migration begins across Sápmi.",
            image: "./images/activity-sami-tour.jpg",
            action: { kind: "explore", sub: "activities" },
          },
          {
            id: "spr-canyon",
            badge: "45 min · Easy",
            title: "Melting Ice & Rapids at Abisko Canyon",
            detail:
              "Listen to spring snowmelt rushing beneath blue ice shelves right next to STF.",
            image: "./images/nature-canyon.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
        ],
      };
    }

    return {
      conditionNote:
        "Bright Arctic spring-winter — bring sunglasses, sunscreen, and a warm thermos for sunny snow adventures.",
      ideas: [
        {
          id: "spr-ski",
          badge: "Peak spring snow",
          title: "Sunny Skiing at Björkliden or Riksgränsen",
          detail:
            "Long sunlit days, soft corn snow, and direct train access straight to the slopes.",
          image: "./images/place-riksgransen.jpg",
          action: { kind: "explore", sub: "ski" },
        },
        {
          id: "spr-stornabben",
          badge: "1 h · Sunlit lake",
          title: "Lakeside Walk to Stornabben",
          detail:
            "Sparkling frozen Lake Torneträsk under bright spring light with Lapporten straight ahead.",
          image: "./images/place-stornabben.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "spr-fishing",
          badge: "3 h · Classic spring",
          title: "Ice Fishing or Snowmobile Tour",
          detail:
            "Sit on a reindeer hide on frozen Torneträsk with hot lingonberry juice or explore the fells.",
          image: "./images/activity-snowmobile.jpg",
          action: { kind: "explore", sub: "activities" },
        },
      ],
    };
  }

  if (season === "summer") {
    if (isRainy || isWindy) {
      return {
        conditionNote:
          "Showery or breezy on the high ridges today — keep to lush valley trails, waterfalls, and cozy stops.",
        ideas: [
          {
            id: "sum-rain-canyon",
            badge: "45 min · Dramatic water",
            title: "Abisko Canyon & Silverfallet Waterfall",
            detail:
              "Rain swells the turquoise glacial rapids — waterproof jacket on, zero high-ridge exposure.",
            image: "./images/nature-canyon.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "sum-rain-njakajaure",
            badge: "1.5 h · Sheltered",
            title: "Birch Forest Loop to Lake Njakajaure",
            detail:
              "Fresh forest scent, dolomite marble cliffs, and calm sheltered boardwalks.",
            image: "./images/place-abiskojaure.jpg",
            action: { kind: "explore", sub: "hikes" },
          },
          {
            id: "sum-rain-naturum",
            badge: "Indoors & local",
            title: "Naturum Abisko & Sámi Heritage",
            detail:
              "Discover Abisko's rare orchids, geology, and reindeer culture indoors, then grab warm fika.",
            image: "./images/nature-sami.jpg",
            action: { kind: "nature" },
          },
        ],
      };
    }

    return {
      conditionNote:
        "24-hour Midnight Sun daylight — enjoy long unhurried mountain hikes, alpine flowers, and crystal glacial lakes.",
      ideas: [
        {
          id: "sum-kungsleden",
          badge: "1.5 h+ · Iconic",
          title: "Walk the Start of Kungsleden",
          detail:
            "Step through the wooden archway and hike beside roaring turquoise rivers and suspension bridges.",
          image: "./images/place-kungsleden.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "sum-flowers",
          badge: "Botanical gem",
          title: "Mt. Njullá Chairlift & Alpine Orchids",
          detail:
            "Ride up to 900 m for panoramic views and rare Lapland rhododendrons on Blomsterbacken.",
          image: "./images/nature-flowers.jpg",
          action: { kind: "nature" },
        },
        {
          id: "sum-trollsjon",
          badge: "Day hike · 34 m clarity",
          title: "Hike to Crystal-Clear Trollsjön",
          detail:
            "Walk up boulder-strewn Kärkevagge valley to Sweden's clearest turquoise glacial lake.",
          image: "./images/place-trollsjon.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
      ],
    };
  }

  // Autumn (Sep–Nov)
  if (isRainy || isWindy) {
    return {
      conditionNote:
        "Crisp, breezy autumn weather — sheltered birch woods glow in gold and moose love quiet misty trails.",
      ideas: [
        {
          id: "aut-wet-njakajaure",
          badge: "1.5 h · Sheltered",
          title: "Lake Njakajaure Ruska & Moose Loop",
          detail:
            "Sheltered golden birch paths, glowing crimson dwarf birch, and prime moose spotting near dusk.",
          image: "./images/place-abiskojaure.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
        {
          id: "aut-wet-sauna",
          badge: "Cozy reset",
          title: "Wood-Fired Sauna & Lake Dip",
          detail:
            "Warm up in cedar steam after an autumn walk and take a crisp plunge in Torneträsk.",
          image: "./images/activity-sauna.jpg",
          action: { kind: "explore", sub: "activities" },
        },
        {
          id: "aut-wet-canyon",
          badge: "45 min · Easy",
          title: "Abisko Canyon & Warm Fika",
          detail:
            "Quick emerald gorge loop followed by hot cinnamon buns and coffee at Bistro Storstugan.",
          image: "./images/nature-canyon.jpg",
          action: { kind: "explore", sub: "hikes" },
        },
      ],
    };
  }

  return {
    conditionNote:
      "Golden Ruska season — crisp air, scarlet tundra, ripe berries by day, and aurora reflecting on open water by night.",
    ideas: [
      {
        id: "aut-njakajaure",
        badge: "1.5 h · Peak Ruska",
        title: "Golden Reflections at Lake Njakajaure",
        detail:
          "Fiery red dwarf birch reflected on mirror-calm water, plus the yellow dolomite marble cliff.",
        image: "./images/place-abiskojaure.jpg",
        action: { kind: "explore", sub: "hikes" },
      },
      {
        id: "aut-berries",
        badge: "Wildlife & flora",
        title: "Spot Moose & Taste Wild Cloudberries",
        detail:
          "Ripe cloudberries and bilberries are legal to pick inside the park — bring binoculars!",
        image: "./images/nature-cloudberry.jpg",
        action: { kind: "nature" },
      },
      {
        id: "aut-aurora",
        badge: "After dark",
        title: "Autumn Aurora Over Open Lake Water",
        detail:
          "Before Torneträsk freezes, Northern Lights double in the dark lake reflections.",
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
  const isPreviewingOtherSeason = activeSeason !== detectedSeason;
  const season = getSeasonProfile(activeSeason);
  const detectedProfile = getSeasonProfile(detectedSeason);

  // Use live temperature when on today's real season; typical seasonal temp when previewing another season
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

  const { conditionNote, ideas: todayIdeas } = getSmartTodayPlan(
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
    <div className="space-y-6">
      {/* 1. Editorial Welcome Hero & Daily Essentials */}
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
                "linear-gradient(180deg, rgba(8,14,24,0.18) 0%, rgba(8,14,24,0.28) 45%, var(--season-scrim) 100%)",
            }}
          />

          {/* Top quiet badges */}
          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/42 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
              <ActiveSeasonIcon strokeWidth={1.8} className="h-3.5 w-3.5 shrink-0" />
              <span>
                {season.shortName} · {astronomy.localDateStr}
              </span>
            </span>

            <button
              type="button"
              id="today-refresh-weather"
              onClick={onRefreshLive}
              disabled={isRefreshing}
              className="mono-num inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/42 px-3 py-1.5 text-[11px] font-medium text-white/95 backdrop-blur-md transition-opacity hover:bg-black/58"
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
                strokeWidth={1.8}
                className={`h-3 w-3 shrink-0 opacity-85 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          {/* Warm editorial serif greeting */}
          <div className="absolute inset-x-5 bottom-5 text-white">
            <h1 className="font-display text-[28px] leading-[1.12] font-semibold text-white">
              {astronomy.timeGreeting}
            </h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/90">
              {season.tagline}. {season.vibe}
            </p>
          </div>
        </div>

        {/* Big-Icon Daily Essentials: Daylight Left & What to Wear */}
        <div className="divide-y divide-[var(--border-subtle)] px-4 py-1">
          <div className="flex items-start gap-3.5 py-4">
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
              <p className="text-[13px] font-bold text-[var(--text-primary)]">
                {isPreviewingOtherSeason
                  ? `${season.shortName} daylight`
                  : "Daylight today"}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {isPreviewingOtherSeason
                  ? season.daylight
                  : astronomy.daylightSummary}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-4">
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
              <p className="text-[13px] font-bold text-[var(--text-primary)]">
                What to wear · {layering.headline}
                <span className="mono-num ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
                  {isPreviewingOtherSeason
                    ? `(${season.typicalTempC})`
                    : `(feels ${effectiveFeelsLike > 0 ? `+${effectiveFeelsLike}` : effectiveFeelsLike}°C)`}
                </span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {layering.layers}
              </p>
            </div>
          </div>

          {isPreviewingOtherSeason && (
            <div className="flex items-center justify-between gap-2 py-3 text-xs">
              <span className="text-[var(--text-muted)]">
                Previewing {season.name} guide
              </span>
              <button
                type="button"
                onClick={() => onSelectSeason(detectedSeason)}
                className="rounded-full bg-[var(--season-primary-soft)] px-3 py-1 font-semibold text-[var(--season-primary)]"
              >
                Back to today ({detectedProfile.shortName})
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Tonight's Northern Lights Invitation */}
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
              {isDarkForAurora ? (
                <>
                  <p
                    className="text-[11px] font-bold uppercase tracking-wider"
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
            strokeWidth={1.8}
            className="h-5 w-5 shrink-0 text-[var(--text-muted)]"
          />
        </button>
      )}

      {/* 3. What Can You Do Today? — Season & Weather Tailored */}
      <section className="space-y-3" aria-label="What you can do today">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              What can you do today?
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {conditionNote}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("hikes")}
            className="shrink-0 whitespace-nowrap pb-0.5 text-xs font-semibold text-[var(--season-primary)]"
          >
            All hikes →
          </button>
        </div>

        <div className="space-y-3">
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
                className="night-media-filter h-24 w-24 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-[var(--season-primary-soft)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--season-primary)]">
                  {idea.badge}
                </span>
                <p className="mt-1.5 text-[15px] leading-snug font-bold text-[var(--text-primary)]">
                  {idea.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {idea.detail}
                </p>
              </div>
              <ChevronRight
                strokeWidth={1.8}
                className="h-5 w-5 shrink-0 text-[var(--text-muted)]"
              />
            </button>
          ))}
        </div>
      </section>

      {/* 4. Guided Tours & Lessons */}
      <section className="space-y-3" aria-label="Guided tours and lessons">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Guided tours &amp; lessons
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {activeSeason === "summer"
                ? "Sky Station lift, Sámi culture, lake kayaking & sauna"
                : "Snowmobile, ice climbing, STF ski lessons, aurora & Sámi tours"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore("activities")}
            className="shrink-0 whitespace-nowrap pb-0.5 text-xs font-semibold text-[var(--season-primary)]"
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
              className="surface-card w-48 shrink-0 overflow-hidden text-left transition-transform active:scale-[0.99]"
            >
              <div className="relative h-28 w-full overflow-hidden">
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
                      "linear-gradient(180deg, rgba(6,12,20,0.08) 35%, rgba(6,12,20,0.8) 100%)",
                  }}
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-black/52 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                  {tour.duration}
                </span>
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-[13px] leading-snug font-bold text-[var(--text-primary)]">
                  {tour.name}
                </p>
                <p className="mono-num mt-1 truncate text-[10.5px] text-[var(--text-muted)]">
                  {tour.priceGuide}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Are You Hungry? */}
      <section className="space-y-3" aria-label="Where to eat">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Are you hungry?
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Mountain dining, drop-in fika &amp; the village supermarket
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenGuide("eat")}
            className="shrink-0 whitespace-nowrap pb-0.5 text-xs font-semibold text-[var(--season-primary)]"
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
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,12,20,0.08) 35%, rgba(6,12,20,0.8) 100%)",
                  }}
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-black/52 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                  {place.booking}
                </span>
              </div>
              <div className="p-3">
                <p className="line-clamp-1 text-[13px] font-bold text-[var(--text-primary)]">
                  {place.name}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                  {place.hubLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Explore More — Big Clear Icon Tiles */}
      <section className="space-y-3" aria-label="Quick navigation">
        <h2 className="font-display px-1 text-xl font-semibold text-[var(--text-primary)]">
          Quick essentials
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            id="quick-map"
            onClick={() => onOpenExplore("map")}
            className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--season-primary-soft)",
                  color: "var(--season-primary)",
                }}
              >
                <Map strokeWidth={1.8} className="h-5 w-5" />
              </div>
              <ArrowUpRight
                strokeWidth={1.7}
                className="h-4 w-4 text-[var(--text-muted)]"
              />
            </div>
            <div className="mt-3.5">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Valley Map
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Topo trails &amp; pins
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
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--season-primary-soft)",
                  color: "var(--season-primary)",
                }}
              >
                <Trees strokeWidth={1.8} className="h-5 w-5" />
              </div>
              <ArrowUpRight
                strokeWidth={1.7}
                className="h-4 w-4 text-[var(--text-muted)]"
              />
            </div>
            <div className="mt-3.5">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Nature &amp; Sápmi
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Animals, flora &amp; lake
              </p>
            </div>
          </button>

          <button
            type="button"
            id="quick-stay"
            onClick={() => onOpenGuide("stay")}
            className="surface-card flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--season-primary-soft)",
                  color: "var(--season-primary)",
                }}
              >
                <BedDouble strokeWidth={1.8} className="h-5 w-5" />
              </div>
              <ArrowUpRight
                strokeWidth={1.7}
                className="h-4 w-4 text-[var(--text-muted)]"
              />
            </div>
            <div className="mt-3.5">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Where to Stay
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Lodges &amp; cabins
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
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--season-primary-soft)",
                  color: "var(--season-primary)",
                }}
              >
                <TrainFront strokeWidth={1.8} className="h-5 w-5" />
              </div>
              <ArrowUpRight
                strokeWidth={1.7}
                className="h-4 w-4 text-[var(--text-muted)]"
              />
            </div>
            <div className="mt-3.5">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Trains &amp; Arrival
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Östra vs Turiststation
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Quiet Next-Days Temperature Strip */}
      {weather.dailyForecast && weather.dailyForecast.length > 0 && (
        <section className="surface-card flex items-center justify-between gap-2 px-4 py-3 text-xs">
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[var(--text-muted)]">
            <Compass strokeWidth={1.75} className="h-4 w-4" />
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
