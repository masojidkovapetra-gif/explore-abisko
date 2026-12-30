import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Backpack,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  ExternalLink,
  Footprints,
  MapPin,
  ShieldAlert,
  Snowflake,
  TrainFront,
} from "lucide-react";
import type {
  ExploreSubTabId,
  GuideSubTabId,
  SeasonId,
} from "@/lib/types";
import { HIKES } from "@/data/hikes";
import { ACTIVITIES, SKI_OPTIONS } from "@/data/skiAndActivities";
import { downloadTrailGpx, getTrailRouteByHikeId } from "@/data/trailGpx";
import { getSeasonalPhoto, getSeasonProfile } from "@/lib/seasons";
import { GuideTab } from "@/components/guide/GuideTab";
import {
  CloudberryIcon,
  KungsledenGateIcon,
  LapportenIcon,
  StfCabinIcon,
  WinterCrossIcon,
  type AbiskoIconComponent,
} from "@/components/icons/AbiskoIcons";
import {
  ExploreBannerGraphic,
  SamiDuodjiRibbon,
} from "@/components/today/ArcticGraphics";

interface ExploreTabProps {
  subTab: ExploreSubTabId;
  onChangeSubTab: (sub: ExploreSubTabId) => void;
  activeSeason: SeasonId;
  onSelectSeason: (season: SeasonId) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenGearGuide?: () => void;
  onLocateOnMap: (pinId?: string) => void;
  focusItemId?: string | null;
}

const GUIDE_SUB_TABS: readonly GuideSubTabId[] = [
  "stay",
  "eat",
  "transport",
  "seasons",
  "stories",
];

function isGuideSubTab(sub: ExploreSubTabId): sub is GuideSubTabId {
  return (GUIDE_SUB_TABS as readonly string[]).includes(sub);
}

const SEASON_GEAR_BANNER: Record<
  SeasonId,
  { title: string; detail: string }
> = {
  winter: {
    title: "Winter gear required",
    detail:
      "Showing winter-suitable routes only. Wear warm layers, microspikes, snowshoes, or touring skis — never enter backcountry wilderness without winter gear & headlamp.",
  },
  spring: {
    title: "Deep snow through May",
    detail:
      "Showing spring-suitable routes only. Bring snowshoes or skis, sunglasses, windproof shell & avalanche gear if going off-piste.",
  },
  summer: {
    title: "Pack for fast mountain weather",
    detail:
      "Bring hiking boots, waterproof shell, warm fleece, water & offline map — ridges turn cold and misty fast even in July.",
  },
  autumn: {
    title: "Early snow & fast dusk",
    detail:
      "Pack warm layers, waterproofs, headlamp & microspikes. High routes (Trollsjön, Njullá, Paddus) close once snow settles.",
  },
};

export function ExploreTab({
  subTab,
  onChangeSubTab,
  activeSeason,
  onSelectSeason,
  savedIds,
  onToggleSave,
  onOpenGearGuide,
  onLocateOnMap,
  focusItemId,
}: ExploreTabProps) {
  const [hikeFilter, setHikeFilter] = useState<
    "season" | "short" | "stf-huts" | "no-car"
  >("season");
  const [showOffSeasonHikes, setShowOffSeasonHikes] = useState(false);
  const [showAllSeasonTours, setShowAllSeasonTours] = useState(false);
  const [previewOffSeasonSki, setPreviewOffSeasonSki] = useState(false);
  const [expandedState, setExpandedState] = useState<{
    focusKey: string | null | undefined;
    id: string | null;
  }>({ focusKey: focusItemId, id: focusItemId ?? null });
  const [lastDoSub, setLastDoSub] = useState<"hikes" | "ski" | "activities">("hikes");
  const [lastGuideSub, setLastGuideSub] = useState<GuideSubTabId>("stay");

  const expandedId =
    expandedState.focusKey === focusItemId
      ? expandedState.id
      : (focusItemId ?? null);

  const setExpandedId = (
    next: string | null | ((prev: string | null) => string | null)
  ) => {
    setExpandedState((prev) => {
      const current =
        prev.focusKey === focusItemId ? prev.id : (focusItemId ?? null);
      const resolved = typeof next === "function" ? next(current) : next;
      return { focusKey: focusItemId, id: resolved };
    });
  };

  useEffect(() => {
    if (!focusItemId) return;
    const t = setTimeout(() => {
      document
        .getElementById(`explore-item-${focusItemId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 90);
    return () => clearTimeout(t);
  }, [focusItemId, subTab]);

  const season = getSeasonProfile(activeSeason);
  const isSnowSeason = activeSeason === "winter" || activeSeason === "spring";
  const gearBanner = SEASON_GEAR_BANNER[activeSeason];
  const inGuideGroup = isGuideSubTab(subTab);

  const doSubTabs: {
    id: "hikes" | "ski" | "activities";
    label: string;
    Icon: typeof Footprints;
  }[] = [
    {
      id: "hikes",
      label: isSnowSeason ? "Trails" : "Hikes",
      Icon: Footprints,
    },
    { id: "ski", label: "Ski", Icon: Snowflake },
    { id: "activities", label: "Tours", Icon: Compass },
  ];

  const guideSubTabs: {
    id: GuideSubTabId;
    label: string;
    Icon: AbiskoIconComponent;
  }[] = [
    { id: "stay", label: "Stay", Icon: StfCabinIcon },
    { id: "eat", label: "Eat", Icon: CloudberryIcon },
    { id: "transport", label: "Travel", Icon: TrainFront },
    { id: "seasons", label: "Practical", Icon: Backpack },
    { id: "stories", label: "About", Icon: LapportenIcon },
  ];

  const handleSelectSubTab = (next: ExploreSubTabId) => {
    if (isGuideSubTab(next)) {
      setLastGuideSub(next);
    } else {
      setLastDoSub(next);
    }
    onChangeSubTab(next);
    setExpandedId(null);
  };

  // Strictly match routes suitable for the active season
  const seasonalHikes = HIKES.filter((h) => h.seasons.includes(activeSeason));
  const offSeasonHikes = HIKES.filter((h) => !h.seasons.includes(activeSeason));

  const filteredHikes = seasonalHikes.filter((h) => {
    if (hikeFilter === "short") return h.under2h;
    if (hikeFilter === "stf-huts") {
      return h.tag === "Kungsleden" || h.tag === "STF Hut Trail";
    }
    if (hikeFilter === "no-car") return h.noCarNeeded;
    return true;
  });

  // Strictly match tours for active season by default
  const seasonalActivities = ACTIVITIES.filter((a) =>
    a.seasons.includes(activeSeason)
  );
  const filteredActivities = showAllSeasonTours
    ? ACTIVITIES
    : seasonalActivities;

  const isSkiSeason = activeSeason === "winter" || activeSeason === "spring";

  const toggleExpand = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const handleLocateOnMap = (pinId?: string) => {
    onLocateOnMap(pinId);
  };

  return (
    <div className="space-y-4">
      {/* Rich Seasonal Abisko Graphic Header: Do & Explore + Stay & Guide */}
      <section className="surface-card overflow-hidden">
        <div
          className="today-vivid-card relative overflow-hidden px-4 py-4 text-white"
          style={{ background: "var(--season-banner)" }}
        >
          <ExploreBannerGraphic />
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/18 text-white ring-1 ring-white/25 backdrop-blur-xs">
                <KungsledenGateIcon strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-[22px] leading-tight font-extrabold text-white drop-shadow-2xs">
                  Explore Abisko
                </h1>
                <p className="mt-0.5 text-[11.5px] font-medium text-white/84">
                  Kungsleden, ski, tours, STF stays &amp; A→B travel
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-white/18 px-2.5 py-1 text-[10.5px] font-bold text-white ring-1 ring-white/25 backdrop-blur-xs">
              {season.shortName}
            </span>
          </div>
        </div>
        <SamiDuodjiRibbon />

        <div className="space-y-2 p-3">
          {/* 2-Group Switcher */}
          <div
            className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] p-1"
            role="tablist"
            aria-label="Explore category"
          >
            <button
              type="button"
              id="explore-group-do"
              role="tab"
              aria-selected={!inGuideGroup}
              onClick={() => {
                if (inGuideGroup) handleSelectSubTab(lastDoSub);
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors"
              style={{
                background: !inGuideGroup
                  ? "var(--season-primary)"
                  : "transparent",
                color: !inGuideGroup
                  ? "var(--season-ink)"
                  : "var(--text-secondary)",
              }}
            >
              <KungsledenGateIcon strokeWidth={2} className="h-3.5 w-3.5" />
              <span>Do &amp; Explore</span>
            </button>
            <button
              type="button"
              id="explore-group-guide"
              role="tab"
              aria-selected={inGuideGroup}
              onClick={() => {
                if (!inGuideGroup) handleSelectSubTab(lastGuideSub);
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors"
              style={{
                background: inGuideGroup
                  ? "var(--season-primary)"
                  : "transparent",
                color: inGuideGroup
                  ? "var(--season-ink)"
                  : "var(--text-secondary)",
              }}
            >
              <StfCabinIcon strokeWidth={2} className="h-3.5 w-3.5" />
              <span>Stay &amp; Guide</span>
            </button>
          </div>

          {/* Contextual Sub-Tabs */}
          {!inGuideGroup ? (
            <div
              className="grid grid-cols-3 gap-1 rounded-2xl bg-[var(--bg-surface-subtle)] p-1"
              role="tablist"
              aria-label="Explore activity sections"
            >
              {doSubTabs.map(({ id, label, Icon }) => {
                const active = subTab === id;
                return (
                  <button
                    key={id}
                    id={`explore-sub-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectSubTab(id)}
                    className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-1 py-2 text-xs font-bold transition-colors"
                    style={{
                      background: active
                        ? "var(--bg-surface-solid)"
                        : "transparent",
                      color: active
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                    }}
                  >
                    <Icon
                      strokeWidth={2}
                      className="h-4 w-4 shrink-0"
                      style={{
                        color: active ? "var(--season-primary)" : "currentColor",
                      }}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className="grid grid-cols-5 gap-1 rounded-2xl bg-[var(--bg-surface-subtle)] p-1"
              role="tablist"
              aria-label="Guide sections"
            >
              {guideSubTabs.map(({ id, label, Icon }) => {
                const active = subTab === id;
                return (
                  <button
                    key={id}
                    id={`guide-sub-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectSubTab(id)}
                    className="flex flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl px-1 py-1.5 text-[10.5px] font-bold transition-colors"
                    style={{
                      background: active
                        ? "var(--bg-surface-solid)"
                        : "transparent",
                      color: active
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                    }}
                  >
                    <Icon
                      strokeWidth={2}
                      className="h-4 w-4 shrink-0"
                      style={{
                        color: active ? "var(--season-primary)" : "currentColor",
                      }}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 1. SEASON-MATCHED TRAILS & KUNGSLEDEN */}
      {subTab === "hikes" && (
        <section className="space-y-3" aria-label="Season-matched trails">
          {/* Seasonal Equipment & Wilderness Safety Card */}
          <div
            className="surface-card flex items-start gap-3 border-l-4 p-3.5 text-xs"
            style={{ borderLeftColor: "var(--season-primary)" }}
          >
            <div
              className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ background: "var(--season-primary)" }}
            >
              {isSnowSeason ? (
                <WinterCrossIcon strokeWidth={2.2} className="h-4.5 w-4.5" />
              ) : (
                <ShieldAlert strokeWidth={2} className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-[var(--text-primary)]">
                {gearBanner.title}
              </p>
              <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                {gearBanner.detail}
              </p>
              {onOpenGearGuide && (
                <button
                  type="button"
                  onClick={onOpenGearGuide}
                  className="mt-2 font-bold text-[var(--season-primary)]"
                >
                  Where to rent gear in Abisko →
                </button>
              )}
            </div>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-0.5">
            {(
              [
                {
                  id: "season",
                  label: `${season.shortName} (${seasonalHikes.length})`,
                },
                { id: "short", label: "Short (< 2h)" },
                { id: "stf-huts", label: "Kungsleden & STF Huts" },
                { id: "no-car", label: "No Car" },
              ] as const
            ).map((f) => {
              const active = hikeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setHikeFilter(f.id)}
                  className="shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                  style={{
                    background: active
                      ? "var(--season-primary)"
                      : "var(--bg-surface-elevated)",
                    color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {filteredHikes.map((hike) => {
            const isOpen = expandedId === hike.id;
            const isSaved = savedIds.includes(hike.id);
            const isKungsleden =
              hike.tag === "Kungsleden" || hike.tag === "STF Hut Trail";
            const displayTitle =
              isSnowSeason && hike.winterName ? hike.winterName : hike.name;
            const gearLine =
              hike.gearBySeason[activeSeason] ??
              "Dress for Arctic conditions & check weather";

            return (
              <article
                key={hike.id}
                id={`explore-item-${hike.id}`}
                className="surface-card overflow-hidden"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={getSeasonalPhoto(
                      hike.image,
                      activeSeason,
                      hike.seasonalImages
                    )}
                    alt={displayTitle}
                    loading="lazy"
                    className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(16,16,14,0.1) 40%, rgba(16,16,14,0.8) 100%)",
                    }}
                  />

                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur-md"
                      style={{
                        background: isKungsleden
                          ? "var(--season-primary)"
                          : "rgba(0,0,0,0.48)",
                        color: "#ffffff",
                      }}
                    >
                      {hike.tag === "Kungsleden" && isSnowSeason
                        ? "Kungsleden · Skis / Snowshoes"
                        : hike.tag === "STF Hut Trail" && isSnowSeason
                          ? "STF Hut Route · Touring Skis"
                          : hike.tag}
                    </span>

                    <button
                      type="button"
                      aria-label={
                        isSaved
                          ? `Unsave ${displayTitle}`
                          : `Save ${displayTitle}`
                      }
                      onClick={() => onToggleSave(hike.id)}
                      className="rounded-full bg-black/45 p-2 text-white backdrop-blur-md"
                    >
                      <Bookmark
                        strokeWidth={1.8}
                        className="h-3.5 w-3.5"
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpand(hike.id)}
                    className="absolute inset-x-4 bottom-3 text-left text-white"
                  >
                    <h2 className="text-base font-bold leading-snug text-white">
                      {displayTitle}
                    </h2>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(hike.id)}
                  className="flex w-full items-start justify-between gap-2.5 px-4 py-3 text-left"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="mono-num text-xs leading-snug text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        {hike.distanceKm.split("·")[0].trim()}
                      </strong>{" "}
                      · {hike.duration} · {hike.difficulty}
                    </p>
                    <p className="flex items-start gap-1.5 text-[11px] leading-snug font-medium text-[var(--season-primary)]">
                      <Backpack strokeWidth={1.8} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{gearLine}</span>
                    </p>
                  </div>
                  <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                    {isOpen ? (
                      <ChevronUp strokeWidth={1.8} className="h-4 w-4" />
                    ) : (
                      <ChevronDown strokeWidth={1.8} className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                    <div className="rounded-xl bg-[var(--bg-surface-solid)] p-3 text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        {isSnowSeason
                          ? `${season.shortName} safety & gear: `
                          : "Gear & conditions: "}
                      </strong>
                      {isSnowSeason ? hike.winterNote : gearLine}
                    </div>

                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {hike.summary}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Start:{" "}
                      </strong>
                      {hike.trailhead}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--season-primary)]">
                        Tip:{" "}
                      </strong>
                      {hike.localTip}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {hike.mapPointId && (
                        <button
                          type="button"
                          onClick={() => handleLocateOnMap(hike.mapPointId)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] font-semibold text-[var(--text-primary)]"
                        >
                          <MapPin
                            strokeWidth={1.8}
                            className="h-3.5 w-3.5 text-[var(--season-primary)]"
                          />
                          Map
                        </button>
                      )}
                      {(() => {
                        const route = getTrailRouteByHikeId(hike.id);
                        if (!route) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => downloadTrailGpx(route)}
                            className="mono-num inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold"
                            style={{
                              background: "var(--season-primary)",
                              color: "var(--season-ink)",
                            }}
                            title={`Download 3D GPX (${route.points.length} GPS pts · ${route.minEleM}–${route.maxEleM} m)`}
                          >
                            <Download strokeWidth={1.9} className="h-3.5 w-3.5" />
                            GPX ({route.points.length} pts)
                          </button>
                        );
                      })()}
                      <a
                        href={`https://maps.google.com/?q=${hike.coordinates.lat},${hike.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] font-semibold text-[var(--season-primary)]"
                      >
                        GPS ↗
                      </a>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {/* Quiet Off-Season Section (Hidden by Default for Safety) */}
          {offSeasonHikes.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowOffSeasonHikes((v) => !v)}
                className="surface-card flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs text-[var(--text-muted)]"
              >
                <span>
                  {offSeasonHikes.length} other-season routes (not for{" "}
                  {season.shortName.toLowerCase()})
                </span>
                {showOffSeasonHikes ? (
                  <ChevronUp strokeWidth={1.8} className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronDown strokeWidth={1.8} className="h-4 w-4 shrink-0" />
                )}
              </button>

              {showOffSeasonHikes && (
                <div className="mt-2.5 space-y-2">
                  {offSeasonHikes.map((hike) => (
                    <div
                      key={hike.id}
                      className="surface-card flex items-center gap-3 p-3 opacity-75"
                    >
                      <img
                        src={getSeasonalPhoto(
                          hike.image,
                          hike.seasons[0] ?? activeSeason,
                          hike.seasonalImages
                        )}
                        alt={hike.name}
                        loading="lazy"
                        className="night-media-filter h-14 w-14 shrink-0 rounded-xl object-cover grayscale-[40%]"
                      />
                      <div className="min-w-0 text-xs">
                        <p className="truncate font-bold text-[var(--text-primary)]">
                          {hike.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--accent-stop)]">
                          Not recommended in {season.shortName.toLowerCase()}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                          {hike.winterNote}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 2. SKI — Strictly Matched to Winter / Spring */}
      {subTab === "ski" && (
        <section className="space-y-3" aria-label="Skiing">
          {!isSkiSeason && !previewOffSeasonSki ? (
            <div className="surface-card space-y-3 p-5 text-center text-xs">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--season-primary-soft)",
                  color: "var(--season-primary)",
                }}
              >
                <Snowflake strokeWidth={1.8} className="h-6 w-6" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Ski season runs Jan – May
              </h2>
              <p className="mx-auto max-w-xs leading-relaxed text-[var(--text-secondary)]">
                In {season.shortName.toLowerCase()}, Abisko&apos;s slopes are
                snow-free for hiking. Ski lifts open mid-February through May
                (with Midnight Sun skiing at Riksgränsen).
              </p>
              <button
                type="button"
                onClick={() => setPreviewOffSeasonSki(true)}
                className="rounded-full bg-[var(--bg-surface-elevated)] px-4 py-2 font-semibold text-[var(--text-primary)]"
              >
                Preview Winter &amp; Spring ski areas
              </button>
            </div>
          ) : (
            <>
              <a
                href="https://www.lavinprognoser.se/en/"
                target="_blank"
                rel="noopener noreferrer"
                className="surface-card flex items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle
                    strokeWidth={1.8}
                    className="h-4 w-4 shrink-0 text-[var(--accent-wait)]"
                  />
                  <span className="font-semibold text-[var(--text-primary)]">
                    Daily Avalanche Forecast (Required Off-Piste)
                  </span>
                </div>
                <span className="shrink-0 font-semibold text-[var(--season-primary)]">
                  Check ↗
                </span>
              </a>

              {SKI_OPTIONS.map((ski) => {
                const isOpen = expandedId === ski.id;
                const skiSeasonForPhoto = isSkiSeason ? activeSeason : "winter";
                return (
                  <article
                    key={ski.id}
                    id={`explore-item-${ski.id}`}
                    className="surface-card overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(ski.id)}
                      className="block w-full text-left"
                    >
                      <div className="relative h-40 w-full overflow-hidden">
                        <img
                          src={getSeasonalPhoto(
                            ski.image,
                            skiSeasonForPhoto,
                            ski.seasonalImages
                          )}
                          alt={ski.name}
                          loading="lazy"
                          className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(16,16,14,0.1) 40%, rgba(16,16,14,0.8) 100%)",
                          }}
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                            {ski.style} · {ski.seasonWindow}
                          </span>
                          {ski.avalancheGear && (
                            <span className="rounded-full bg-red-800/90 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                              Avalanche Gear
                            </span>
                          )}
                        </div>
                        <div className="absolute inset-x-4 bottom-3 text-white">
                          <h2 className="text-base font-bold text-white">
                            {ski.name}
                          </h2>
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-2.5 px-4 py-3 text-xs">
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="leading-snug font-medium text-[var(--text-primary)]">
                            {ski.level}
                          </p>
                          {!isOpen && (
                            <p className="leading-relaxed text-[var(--text-secondary)]">
                              {ski.summary}
                            </p>
                          )}
                        </div>
                        <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                          {isOpen ? (
                            <ChevronUp strokeWidth={1.8} className="h-4 w-4" />
                          ) : (
                            <ChevronDown strokeWidth={1.8} className="h-4 w-4" />
                          )}
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          {ski.summary}
                        </p>
                        <p className="text-[var(--text-secondary)]">
                          <strong className="font-semibold text-[var(--text-primary)]">
                            Gear &amp; Tip:{" "}
                          </strong>
                          {ski.tip}
                        </p>
                        {ski.link && (
                          <a
                            href={ski.link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[var(--season-primary)]"
                          >
                            <span>{ski.link.label}</span>
                            <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </>
          )}
        </section>
      )}

      {/* 3. TOURS & ACTIVITIES — Strictly Matched to Active Season by Default */}
      {subTab === "activities" && (
        <section className="space-y-3" aria-label="Guided tours and activities">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              {showAllSeasonTours
                ? `All seasons (${ACTIVITIES.length})`
                : `${season.shortName} tours (${seasonalActivities.length})`}
            </span>
            <button
              type="button"
              onClick={() => setShowAllSeasonTours((v) => !v)}
              className="text-[11px] font-semibold text-[var(--season-primary)]"
            >
              {showAllSeasonTours
                ? `Only ${season.shortName}`
                : "Show other seasons"}
            </button>
          </div>

          {filteredActivities.map((act) => {
            const isOpen = expandedId === act.id;
            const inSeason = act.seasons.includes(activeSeason);
            const photoSeason = inSeason
              ? activeSeason
              : (act.seasons[0] ?? activeSeason);
            return (
              <article
                key={act.id}
                id={`explore-item-${act.id}`}
                className="surface-card overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(act.id)}
                  className="block w-full text-left"
                >
                  <div className="relative h-40 w-full overflow-hidden">
                    <img
                      src={getSeasonalPhoto(
                        act.image,
                        photoSeason,
                        act.seasonalImages
                      )}
                      alt={act.name}
                      loading="lazy"
                      className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(16,16,14,0.1) 40%, rgba(16,16,14,0.8) 100%)",
                      }}
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        {act.duration}
                      </span>
                      {act.bookAhead && (
                        <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-amber-200 backdrop-blur-md">
                          Book ahead
                        </span>
                      )}
                      {!inSeason && (
                        <span className="rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-medium text-white/80 backdrop-blur-md">
                          Other season
                        </span>
                      )}
                    </div>
                    <div className="absolute inset-x-4 bottom-3 text-white">
                      <h2 className="text-base font-bold text-white">
                        {act.name}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2.5 px-4 py-3 text-xs">
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="mono-num leading-snug font-semibold text-[var(--text-primary)]">
                        {act.priceGuide}
                      </p>
                      {!isOpen && (
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          {act.summary}
                        </p>
                      )}
                    </div>
                    <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                      {isOpen ? (
                        <ChevronUp strokeWidth={1.8} className="h-4 w-4" />
                      ) : (
                        <ChevronDown strokeWidth={1.8} className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                    {act.provider && (
                      <p className="font-medium text-[var(--season-primary)]">
                        {act.provider}
                      </p>
                    )}
                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {act.summary}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Gear &amp; Note:{" "}
                      </strong>
                      {act.insiderTip}
                    </p>
                    {act.bookingUrl && (
                      <a
                        href={act.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--season-primary)]"
                      >
                        <span>Visit website</span>
                        <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* 4. STAY, EAT, TRAVEL, PRACTICAL & ABOUT (MERGED GUIDE) */}
      {isGuideSubTab(subTab) && (
        <GuideTab
          embedded
          subTab={subTab}
          onChangeSubTab={(next) => handleSelectSubTab(next)}
          activeSeason={activeSeason}
          onSelectSeason={onSelectSeason}
          savedIds={savedIds}
          onToggleSave={onToggleSave}
          onLocateOnMap={handleLocateOnMap}
          focusItemId={focusItemId}
        />
      )}
    </div>
  );
}
