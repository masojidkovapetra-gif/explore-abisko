import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Backpack,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Compass,
  Download,
  ExternalLink,
  Footprints,
  MapPin,
  ShieldAlert,
  Snowflake,
  Sparkles,
  TrainFront,
} from "lucide-react";
import type {
  ExploreSubTabId,
  GuideSubTabId,
  HikeTrail,
  SeasonId,
} from "@/lib/types";
import { HIKES } from "@/data/hikes";
import { ACTIVITIES, SKI_OPTIONS } from "@/data/skiAndActivities";
import { downloadTrailGpx, getTrailRouteByHikeId } from "@/data/trailGpx";
import { getSeasonalPhoto, getSeasonProfile, SEASONS } from "@/lib/seasons";
import { GuideTab } from "@/components/guide/GuideTab";
import {
  CloudberryIcon,
  KungsledenGateIcon,
  StfCabinIcon,
  WinterCrossIcon,
  type AbiskoIconComponent,
} from "@/components/icons/AbiskoIcons";
import {
  KungsledenDetailView,
  KungsledenEntryCard,
} from "@/components/explore/KungsledenGuideCard";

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
  onClearFocus?: () => void;
  showKungsledenGuide: boolean;
  onSetKungsledenGuide: (open: boolean) => void;
  kungsledenStageId: string | null;
  onSetKungsledenStageId: (stageId: string | null) => void;
}

const GUIDE_SUB_TABS: readonly GuideSubTabId[] = [
  "stay",
  "eat",
  "transport",
  "seasons",
];

function isGuideSubTab(sub: ExploreSubTabId): sub is GuideSubTabId {
  return (GUIDE_SUB_TABS as readonly string[]).includes(sub);
}

const SEASON_GEAR_BANNER: Record<SeasonId, { title: string }> = {
  winter: { title: "Winter gear required on trails" },
  spring: { title: "Deep snow persists through May" },
  summer: { title: "Pack for fast mountain weather" },
  autumn: { title: "Early frost & fast dusk" },
};

const HUB_DISPLAY_LABEL: Record<string, string> = {
  turiststation: "Abisko STF",
  ostra: "Abisko Östra",
  bjorkliden: "Björkliden",
  beyond: "STF Huts",
};

type TourAreaFilter = "all" | "abisko" | "bjorkliden";

function matchesAbiskoHub(hub: string): boolean {
  return hub === "turiststation" || hub === "ostra";
}

function getHikeAreaLabel(hike: HikeTrail): string {
  return HUB_DISPLAY_LABEL[hike.hub] ?? "Abisko";
}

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
  onClearFocus,
  showKungsledenGuide,
  onSetKungsledenGuide,
  kungsledenStageId,
  onSetKungsledenStageId,
}: ExploreTabProps) {
  const [tourArea, setTourArea] = useState<TourAreaFilter>("all");
  const [showOffSeasonHikes, setShowOffSeasonHikes] = useState(false);
  const [showAllSeasonTours, setShowAllSeasonTours] = useState(false);
  const [previewOffSeasonSki, setPreviewOffSeasonSki] = useState(false);
  const [seasonPickerOpen, setSeasonPickerOpen] = useState(false);
  const setShowKungsledenGuide = onSetKungsledenGuide;
  const setKungsledenStageId = onSetKungsledenStageId;
  const [expandedState, setExpandedState] = useState<{
    focusKey: string | null | undefined;
    id: string | null;
  }>({ focusKey: focusItemId, id: focusItemId ?? null });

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
  const isSkiSeason = activeSeason === "winter" || activeSeason === "spring";
  const gearBanner = SEASON_GEAR_BANNER[activeSeason];

  // All 8 Explore sections visible at once in a crisp 4x2 grid (no horizontal clipping)
  const navTiles: {
    id: ExploreSubTabId;
    label: string;
    Icon: AbiskoIconComponent | typeof Footprints;
  }[] = [
    { id: "hikes", label: isSnowSeason ? "Trails" : "Hikes", Icon: Footprints },
    { id: "ski", label: "Ski", Icon: Snowflake },
    { id: "activities", label: "Tours", Icon: Compass },
    { id: "stay", label: "Stay", Icon: StfCabinIcon },
    { id: "eat", label: "Eat", Icon: CloudberryIcon },
    { id: "transport", label: "Travel", Icon: TrainFront },
    { id: "seasons", label: "Good to Know", Icon: Backpack },
  ];

  const handleSelectSubTab = (next: ExploreSubTabId) => {
    onChangeSubTab(next);
    setExpandedId(null);
  };

  const toggleExpand = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  // Filter Trails strictly by active season first (unless off-season drawer opened)
  const kungsledenStageIds = new Set([
    "kungsleden-abiskojaure",
    "kungsleden-alesjaure",
    "kungsleden-tjaktja",
    "kungsleden-salka",
    "kungsleden-singi",
    "kungsleden-kebnekaise",
    "kungsleden-nikkaluokta",
    "kungsleden-kaitumjaure",
    "kungsleden-teusajaure",
    "kungsleden-saltoluokta",
  ]);
  const seasonalHikes = HIKES.filter(
    (h) => h.seasons.includes(activeSeason) && !kungsledenStageIds.has(h.id)
  );
  const offSeasonHikes = HIKES.filter(
    (h) => !h.seasons.includes(activeSeason) && !kungsledenStageIds.has(h.id)
  );

  const filteredHikes = seasonalHikes;

  const featuredHike = filteredHikes[0] ?? null;
  const remainingHikes = filteredHikes.slice(1);

  // Filter Tours by active season + area
  const seasonalActivities = ACTIVITIES.filter((a) =>
    a.seasons.includes(activeSeason)
  );
  const baseActivities = showAllSeasonTours ? ACTIVITIES : seasonalActivities;
  const filteredActivities = baseActivities.filter((a) => {
    if (tourArea === "abisko") return matchesAbiskoHub(a.hub);
    if (tourArea === "bjorkliden") return a.hub === "bjorkliden";
    return true;
  });

  const featuredTour = filteredActivities[0] ?? null;
  const remainingTours = filteredActivities.slice(1);

  const featuredSki = SKI_OPTIONS[0] ?? null;
  const remainingSki = SKI_OPTIONS.slice(1);

  const renderHikeExpanded = (hike: HikeTrail, gearLine: string) => {
    const route = getTrailRouteByHikeId(hike.id);
    return (
      <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
        <p className="leading-relaxed text-[var(--text-secondary)]">
          {hike.summary}
        </p>
        <div className="space-y-2 rounded-xl bg-[var(--bg-surface-solid)] p-2.5 text-[11.5px] text-[var(--text-secondary)]">
          <div>
            <strong className="font-semibold text-[var(--text-primary)]">
              Summer / Spring gear:{" "}
            </strong>
            {hike.gearBySeason.summer ?? hike.gearBySeason.spring ?? gearLine}
          </div>
          {hike.winterNote && (
            <div className="border-t border-[var(--border-subtle)] pt-2">
              <strong className="font-semibold text-[var(--text-primary)]">
                Winter conditions:{" "}
              </strong>
              {hike.winterNote}
            </div>
          )}
        </div>
        <p className="text-[11.5px] text-[var(--text-secondary)]">
          <strong className="font-semibold text-[var(--text-primary)]">
            Start:{" "}
          </strong>
          {hike.trailhead}
        </p>
        <p className="text-[11.5px] text-[var(--text-secondary)]">
          <strong className="font-semibold text-[var(--season-primary)]">
            Local tip:{" "}
          </strong>
          {hike.localTip}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {hike.mapPointId && (
            <button
              type="button"
              onClick={() => onLocateOnMap(hike.mapPointId)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] font-semibold text-[var(--text-primary)]"
            >
              <MapPin
                strokeWidth={1.8}
                className="h-3.5 w-3.5 text-[var(--season-primary)]"
              />
              Show on Map
            </button>
          )}
          {route && (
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
          )}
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
    );
  };

  const renderHikeCard = (hike: HikeTrail, isFeatured: boolean) => {
    const isOpen = expandedId === hike.id;
    const isSaved = savedIds.includes(hike.id);
    const displayTitle =
      isSnowSeason && hike.winterName ? hike.winterName : hike.name;
    const gearLine =
      hike.gearBySeason[activeSeason] ??
      "Dress for Arctic conditions & check weather";
    const route = getTrailRouteByHikeId(hike.id);
    const areaLabel = getHikeAreaLabel(hike);
    const shortDist = hike.distanceKm.split("·")[0].trim();

    if (isFeatured) {
      return (
        <article
          key={hike.id}
          id={`explore-item-${hike.id}`}
          className="surface-card overflow-hidden"
        >
          <div className="relative h-56 w-full overflow-hidden">
            <img
              src={getSeasonalPhoto(
                hike.image,
                activeSeason,
                hike.seasonalImages
              )}
              alt={displayTitle}
              className="night-media-filter animate-photo-reveal h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10,14,18,0.12) 25%, rgba(10,14,18,0.88) 100%)",
              }}
            />

            <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold backdrop-blur-md"
                style={{
                  background: "var(--season-primary)",
                  color: "var(--season-ink)",
                }}
              >
                <Sparkles strokeWidth={2.2} className="h-3 w-3" />
                Start exploring · {areaLabel}
              </span>
              <button
                type="button"
                aria-label={
                  isSaved ? `Unsave ${displayTitle}` : `Save ${displayTitle}`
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
              className="absolute inset-x-4 bottom-3.5 text-left text-white"
            >
              <h2 className="font-display text-xl leading-tight font-extrabold text-white drop-shadow-2xs">
                {displayTitle}
              </h2>
              <p className="mt-1 line-clamp-1 text-xs font-medium text-white/85">
                {hike.subtitle}
              </p>
              <div className="mono-num mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-white/90">
                <span className="rounded-full bg-white/18 px-2 py-0.5 backdrop-blur-xs">
                  {shortDist}
                </span>
                <span className="rounded-full bg-white/18 px-2 py-0.5 backdrop-blur-xs">
                  {hike.duration}
                </span>
                <span className="rounded-full bg-white/18 px-2 py-0.5 backdrop-blur-xs">
                  {hike.difficulty}
                </span>
                {route && (
                  <span className="rounded-full bg-white/18 px-2 py-0.5 backdrop-blur-xs">
                    GPX {route.points.length} pts
                  </span>
                )}
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => toggleExpand(hike.id)}
            className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-bold text-[var(--season-primary)]"
          >
            <span>{isOpen ? "Hide trail guide" : "Route details, map & GPX"}</span>
            {isOpen ? (
              <ChevronUp strokeWidth={2} className="h-4 w-4 shrink-0" />
            ) : (
              <ChevronDown strokeWidth={2} className="h-4 w-4 shrink-0" />
            )}
          </button>

          {isOpen && renderHikeExpanded(hike, gearLine)}
        </article>
      );
    }

    // Compact scannable card for remaining trails
    return (
      <article
        key={hike.id}
        id={`explore-item-${hike.id}`}
        className="surface-card overflow-hidden"
      >
        <div className="flex items-stretch">
          <button
            type="button"
            onClick={() => toggleExpand(hike.id)}
            className="relative h-28 w-28 shrink-0 overflow-hidden"
          >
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
            <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-xs">
              {areaLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleExpand(hike.id)}
            className="flex min-w-0 flex-1 flex-col justify-between p-3 text-left"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="line-clamp-2 text-[13.5px] leading-snug font-extrabold text-[var(--text-primary)]">
                  {displayTitle}
                </h3>
                <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                  {isOpen ? (
                    <ChevronUp strokeWidth={1.9} className="h-4 w-4" />
                  ) : (
                    <ChevronDown strokeWidth={1.9} className="h-4 w-4" />
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <p className="mono-num truncate text-[11px] font-medium text-[var(--text-secondary)]">
                {shortDist} · {hike.duration} · {hike.difficulty}
              </p>
              <span
                role="button"
                tabIndex={0}
                aria-label={
                  isSaved ? `Unsave ${displayTitle}` : `Save ${displayTitle}`
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(hike.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    e.preventDefault();
                    onToggleSave(hike.id);
                  }
                }}
                className="shrink-0 rounded-full p-1 text-[var(--text-muted)] hover:text-[var(--season-primary)]"
              >
                <Bookmark
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5"
                  fill={isSaved ? "var(--season-primary)" : "none"}
                  color={isSaved ? "var(--season-primary)" : "currentColor"}
                />
              </span>
            </div>
          </button>
        </div>

        {isOpen && renderHikeExpanded(hike, gearLine)}
      </article>
    );
  };

  const effectiveFocusedId = kungsledenStageId ?? focusItemId;
  const focusedHike =
    subTab === "hikes" && effectiveFocusedId
      ? HIKES.find((h) => h.id === effectiveFocusedId) ?? null
      : null;

  if (focusedHike) {
    const isSaved = savedIds.includes(focusedHike.id);
    const displayTitle =
      isSnowSeason && focusedHike.winterName
        ? focusedHike.winterName
        : focusedHike.name;
    const isOffSeason = !focusedHike.seasons.includes(activeSeason);
    const gearLine =
      focusedHike.gearBySeason[activeSeason] ??
      focusedHike.gearBySeason[focusedHike.seasons[0] ?? "summer"] ??
      "Dress for Arctic conditions & check weather";
    const areaLabel = getHikeAreaLabel(focusedHike);
    const shortDist = focusedHike.distanceKm.split("·")[0].trim();

    return (
      <div className="space-y-3" id={`explore-item-${focusedHike.id}`}>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            id="focused-hike-back-btn"
            onClick={() => {
              if (kungsledenStageId) {
                setKungsledenStageId(null);
              } else {
                onClearFocus?.();
              }
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1.5 text-[11.5px] font-bold text-[var(--text-primary)] transition-transform active:scale-95"
          >
            <ChevronLeft strokeWidth={2.2} className="h-3.5 w-3.5" />
            <span>
              {kungsledenStageId
                ? "Kungsleden"
                : `All ${isSnowSeason ? "trails" : "hikes"}`}
            </span>
          </button>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--text-secondary)]">
            {areaLabel}
          </span>
        </div>

        <article className="surface-card overflow-hidden">
          <div className="relative h-56 w-full overflow-hidden">
            <img
              src={getSeasonalPhoto(
                focusedHike.image,
                isOffSeason
                  ? (focusedHike.seasons[0] ?? activeSeason)
                  : activeSeason,
                focusedHike.seasonalImages
              )}
              alt={displayTitle}
              className="night-media-filter h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(6,10,16,0.88) 0%, rgba(6,10,16,0.2) 55%, transparent 100%)",
              }}
            />
            <button
              type="button"
              onClick={() => onToggleSave(focusedHike.id)}
              aria-label={isSaved ? "Remove bookmark" : "Save trail"}
              className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-transform active:scale-95"
            >
              <Bookmark
                strokeWidth={2}
                className="h-4 w-4"
                fill={isSaved ? "var(--season-primary)" : "none"}
                color={isSaved ? "var(--season-primary)" : "#FFFFFF"}
              />
            </button>
            <div className="absolute inset-x-4 bottom-3.5 text-white">
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                <span className="rounded-full bg-white/20 px-2 py-0.5 backdrop-blur-xs">
                  {focusedHike.difficulty}
                </span>
                <span className="mono-num rounded-full bg-white/20 px-2 py-0.5 backdrop-blur-xs">
                  {shortDist}
                </span>
                <span className="mono-num rounded-full bg-white/20 px-2 py-0.5 backdrop-blur-xs">
                  {focusedHike.duration}
                </span>
                {focusedHike.elevationGainM > 0 && (
                  <span className="mono-num rounded-full bg-white/20 px-2 py-0.5 backdrop-blur-xs">
                    +{focusedHike.elevationGainM} m
                  </span>
                )}
              </div>
              <h1 className="font-display text-[21px] leading-tight font-extrabold drop-shadow-xs">
                {displayTitle}
              </h1>
            </div>
          </div>

          {isOffSeason && (
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] bg-amber-500/12 px-4 py-2 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle strokeWidth={2} className="h-3.5 w-3.5 shrink-0" />
              <span>
                Not recommended in {season.shortName.toLowerCase()} — best in{" "}
                {focusedHike.seasons.join(" / ")}.
              </span>
            </div>
          )}

          {renderHikeExpanded(focusedHike, gearLine)}
        </article>
      </div>
    );
  }

  if (subTab === "hikes" && showKungsledenGuide) {
    return (
      <KungsledenDetailView
        activeSeason={activeSeason}
        onBack={() => setShowKungsledenGuide(false)}
        onOpenHike={(hikeId) => {
          setKungsledenStageId(hikeId);
          window.scrollTo({ top: 0, behavior: "auto" });
        }}
        onLocateOnMap={onLocateOnMap}
      />
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Clean Header + All 8 Sections Visible at Once (4×2 Grid — Zero Hidden Tabs) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2">
            <KungsledenGateIcon
              strokeWidth={2}
              className="h-5 w-5 shrink-0"
              style={{ color: "var(--season-primary)" }}
            />
            <h1 className="font-display text-[22px] leading-tight font-extrabold text-[var(--text-primary)]">
              Explore
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setSeasonPickerOpen((open) => !open)}
            aria-expanded={seasonPickerOpen}
            aria-label={`Change season (currently ${season.shortName})`}
            className="flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-primary)] transition-all active:scale-95"
            style={
              seasonPickerOpen
                ? {
                    borderColor: "var(--season-primary)",
                    color: "var(--season-primary)",
                  }
                : undefined
            }
          >
            <span>{season.shortName}</span>
            <ChevronDown
              strokeWidth={2.2}
              className={`h-3.5 w-3.5 transition-transform ${
                seasonPickerOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {seasonPickerOpen && (
          <div
            className="grid grid-cols-4 gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-1"
            role="radiogroup"
            aria-label="Select season"
          >
            {SEASONS.map((s) => {
              const active = s.id === activeSeason;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    onSelectSeason(s.id);
                    setSeasonPickerOpen(false);
                  }}
                  className="rounded-xl py-1.5 text-[11.5px] font-bold transition-all active:scale-95"
                  style={{
                    background: active ? "var(--season-primary)" : "transparent",
                    color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  }}
                >
                  {s.shortName}
                </button>
              );
            })}
          </div>
        )}

        <div
          className="grid grid-cols-4 gap-1.5"
          role="tablist"
          aria-label="Explore sections"
        >
          {navTiles.map(({ id, label, Icon }) => {
            const active = subTab === id;
            const isGoodToKnow = id === "seasons";
            return (
              <button
                key={id}
                id={`explore-sub-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectSubTab(id)}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 px-1 text-[10.5px] leading-tight font-bold transition-all active:scale-95"
                style={{
                  background: active
                    ? "var(--season-primary)"
                    : "var(--bg-surface-solid)",
                  color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  borderColor: active
                    ? "var(--season-primary)"
                    : "var(--border-subtle)",
                }}
              >
                <Icon strokeWidth={active ? 2.1 : 1.8} className="h-4.5 w-4.5" />
                <span className={isGoodToKnow ? "text-[10px]" : ""}>{label}</span>
              </button>
            );
          })}
          <button
            id="explore-sub-kungsleden"
            type="button"
            onClick={() => {
              onChangeSubTab("hikes");
              setShowKungsledenGuide(true);
            }}
            className="flex flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 px-1 text-[10.5px] leading-tight font-extrabold transition-all active:scale-95"
            style={{
              background: "rgba(13, 148, 136, 0.14)",
              borderColor: "rgba(13, 148, 136, 0.42)",
              color: "#0d9488",
            }}
          >
            <KungsledenGateIcon strokeWidth={2.1} className="h-4.5 w-4.5" />
            <span>Kungsleden</span>
          </button>
        </div>
      </section>

      {/* 1. TRAILS & KUNGSLEDEN */}
      {subTab === "hikes" && (
        <section className="space-y-2.5" aria-label="Season-matched trails">
          {/* Slim 1-Line Gear Link */}
          <button
            type="button"
            onClick={onOpenGearGuide}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-left text-[11.5px] transition-transform active:scale-[0.99]"
          >
            <span className="flex min-w-0 items-center gap-2">
              {isSnowSeason ? (
                <WinterCrossIcon
                  strokeWidth={2.2}
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--season-primary)" }}
                />
              ) : (
                <ShieldAlert
                  strokeWidth={2}
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--season-primary)" }}
                />
              )}
              <span className="truncate font-semibold text-[var(--text-primary)]">
                {gearBanner.title}
              </span>
            </span>
            {onOpenGearGuide && (
              <span className="shrink-0 font-bold text-[var(--season-primary)]">
                Rent →
              </span>
            )}
          </button>

          <KungsledenEntryCard
            activeSeason={activeSeason}
            onOpen={() => setShowKungsledenGuide(true)}
          />

          {featuredHike && renderHikeCard(featuredHike, true)}

          {remainingHikes.length > 0 && (
            <div className="space-y-2 pt-0.5 md:grid md:grid-cols-2 md:gap-2.5 md:space-y-0">
              {remainingHikes.map((hike) => renderHikeCard(hike, false))}
            </div>
          )}

          {filteredHikes.length === 0 && (
            <div className="surface-card p-5 text-center text-xs text-[var(--text-secondary)]">
              No {season.shortName.toLowerCase()} routes match this filter yet.
            </div>
          )}

          {/* Quiet Off-Season Drawer */}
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
                <div className="mt-2 space-y-2">
                  {offSeasonHikes.map((hike) => (
                    <div
                      key={hike.id}
                      className="surface-card flex items-center gap-3 p-2.5 opacity-75"
                    >
                      <img
                        src={getSeasonalPhoto(
                          hike.image,
                          hike.seasons[0] ?? activeSeason,
                          hike.seasonalImages
                        )}
                        alt={hike.name}
                        loading="lazy"
                        className="night-media-filter h-12 w-12 shrink-0 rounded-xl object-cover grayscale-[40%]"
                      />
                      <div className="min-w-0 text-xs">
                        <p className="truncate font-bold text-[var(--text-primary)]">
                          {hike.name}
                        </p>
                        <p className="mt-0.5 text-[10.5px] text-[var(--accent-stop)]">
                          Best in {hike.seasons.join(", ")}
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

      {/* 2. SKI — Resorts, Cross-Country & Off-Piste */}
      {subTab === "ski" && (
        <section className="space-y-2.5" aria-label="Skiing">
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
                In {season.shortName.toLowerCase()}, the slopes are snow-free for
                hiking. Lifts open Feb 4 at Björkliden and run into late May at
                Riksgränsen under the Midnight Sun.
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
                href="https://www.lavinprognoser.se/en/current-avalanche-bulletins/abisko_riksgransfjallen/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11.5px]"
              >
                <span className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                  <AlertTriangle
                    strokeWidth={1.9}
                    className="h-3.5 w-3.5 shrink-0 text-[var(--accent-wait)]"
                  />
                  Avalanche Forecast (required off-piste)
                </span>
                <span className="shrink-0 font-bold text-[var(--season-primary)]">
                  Check ↗
                </span>
              </a>

              {featuredSki && (() => {
                const isOpen = expandedId === featuredSki.id;
                const skiPhotoSeason = isSkiSeason ? activeSeason : "winter";
                return (
                  <article
                    id={`explore-item-${featuredSki.id}`}
                    className="surface-card overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(featuredSki.id)}
                      className="block w-full text-left"
                    >
                      <div className="relative h-56 w-full overflow-hidden">
                        <img
                          src={getSeasonalPhoto(
                            featuredSki.image,
                            skiPhotoSeason,
                            featuredSki.seasonalImages
                          )}
                          alt={featuredSki.name}
                          className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(10,14,18,0.12) 25%, rgba(10,14,18,0.88) 100%)",
                          }}
                        />
                        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold backdrop-blur-md"
                            style={{
                              background: "var(--season-primary)",
                              color: "var(--season-ink)",
                            }}
                          >
                            <Sparkles strokeWidth={2.2} className="h-3 w-3" />
                            {featuredSki.style}
                          </span>
                          {featuredSki.avalancheGear && (
                            <span className="rounded-full bg-red-800/90 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                              Avalanche Gear
                            </span>
                          )}
                        </div>
                        <div className="absolute inset-x-4 bottom-3.5 text-white">
                          <h2 className="font-display text-xl font-extrabold text-white">
                            {featuredSki.name}
                          </h2>
                          <p className="mt-1 text-xs font-medium text-white/85">
                            {featuredSki.seasonWindow} · {featuredSki.distanceFromAbisko}
                          </p>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleExpand(featuredSki.id)}
                      className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-bold text-[var(--season-primary)]"
                    >
                      <span>{isOpen ? "Hide details" : "Slopes, gear & pass info"}</span>
                      {isOpen ? (
                        <ChevronUp strokeWidth={2} className="h-4 w-4" />
                      ) : (
                        <ChevronDown strokeWidth={2} className="h-4 w-4" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          {featuredSki.summary}
                        </p>
                        <p className="text-[11.5px] text-[var(--text-secondary)]">
                          <strong className="font-semibold text-[var(--text-primary)]">
                            Gear &amp; tip:{" "}
                          </strong>
                          {featuredSki.tip}
                        </p>
                        {featuredSki.link && (
                          <a
                            href={featuredSki.link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-bold"
                            style={{
                              background: "var(--season-primary)",
                              color: "var(--season-ink)",
                            }}
                          >
                            <span>{featuredSki.link.label}</span>
                            <ExternalLink strokeWidth={2} className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })()}

              <div className="space-y-2 md:grid md:grid-cols-2 md:gap-2.5 md:space-y-0">
                {remainingSki.map((ski) => {
                  const isOpen = expandedId === ski.id;
                  const skiPhotoSeason = isSkiSeason ? activeSeason : "winter";
                  return (
                    <article
                      key={ski.id}
                      id={`explore-item-${ski.id}`}
                      className="surface-card overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleExpand(ski.id)}
                        className="flex w-full items-stretch text-left"
                      >
                        <div className="relative h-28 w-28 shrink-0 overflow-hidden">
                          <img
                            src={getSeasonalPhoto(
                              ski.image,
                              skiPhotoSeason,
                              ski.seasonalImages
                            )}
                            alt={ski.name}
                            loading="lazy"
                            className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                          />
                          <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-xs">
                            {ski.style}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="line-clamp-2 text-[13.5px] leading-snug font-extrabold text-[var(--text-primary)]">
                              {ski.name}
                            </h3>
                            <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                              {isOpen ? (
                                <ChevronUp strokeWidth={1.9} className="h-4 w-4" />
                              ) : (
                                <ChevronDown strokeWidth={1.9} className="h-4 w-4" />
                              )}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-medium text-[var(--text-secondary)]">
                            <span>{ski.seasonWindow}</span>
                            {ski.avalancheGear && (
                              <span className="rounded-full bg-red-800/12 px-1.5 py-0.5 font-bold text-red-700 dark:text-red-300">
                                Avalanche kit
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                          <p className="leading-relaxed text-[var(--text-secondary)]">
                            {ski.summary}
                          </p>
                          <p className="text-[11.5px] text-[var(--text-secondary)]">
                            <strong className="font-semibold text-[var(--text-primary)]">
                              Gear &amp; tip:{" "}
                            </strong>
                            {ski.tip}
                          </p>
                          {ski.link && (
                            <a
                              href={ski.link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-[var(--season-primary)]"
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
              </div>
            </>
          )}
        </section>
      )}

      {/* 3. TOURS & EXPERIENCES */}
      {subTab === "activities" && (
        <section className="space-y-2.5" aria-label="Guided tours and activities">
          {/* Area Filter + Season Toggle */}
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "abisko", label: "Abisko" },
                  { id: "bjorkliden", label: "Björkliden" },
                ] as const
              ).map((f) => {
                const active = tourArea === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTourArea(f.id)}
                    className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors"
                    style={{
                      background: active
                        ? "var(--text-primary)"
                        : "var(--bg-surface-solid)",
                      color: active
                        ? "var(--bg-surface-solid)"
                        : "var(--text-secondary)",
                      borderColor: active
                        ? "var(--text-primary)"
                        : "var(--border-subtle)",
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowAllSeasonTours((v) => !v)}
              className="shrink-0 text-[11px] font-bold text-[var(--season-primary)]"
            >
              {showAllSeasonTours ? `${season.shortName} only` : "All seasons"}
            </button>
          </div>

          {featuredTour && (() => {
            const isOpen = expandedId === featuredTour.id;
            const inSeason = featuredTour.seasons.includes(activeSeason);
            const photoSeason = inSeason
              ? activeSeason
              : (featuredTour.seasons[0] ?? activeSeason);
            return (
              <article
                id={`explore-item-${featuredTour.id}`}
                className="surface-card overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(featuredTour.id)}
                  className="block w-full text-left"
                >
                  <div className="relative h-56 w-full overflow-hidden">
                    <img
                      src={getSeasonalPhoto(
                        featuredTour.image,
                        photoSeason,
                        featuredTour.seasonalImages
                      )}
                      alt={featuredTour.name}
                      className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(10,14,18,0.12) 25%, rgba(10,14,18,0.88) 100%)",
                      }}
                    />
                    <div className="absolute inset-x-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className="inline-flex max-w-[calc(100%-88px)] items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold backdrop-blur-md"
                        style={{
                          background: "var(--season-primary)",
                          color: "var(--season-ink)",
                        }}
                      >
                        <Sparkles strokeWidth={2.2} className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {featuredTour.provider ?? "Local operator"}
                        </span>
                      </span>
                      {featuredTour.bookAhead && (
                        <span className="shrink-0 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-amber-200 backdrop-blur-md">
                          Book ahead
                        </span>
                      )}
                    </div>
                    <div className="absolute inset-x-4 bottom-3.5 text-white">
                      <h2 className="font-display text-xl font-extrabold text-white">
                        {featuredTour.name}
                      </h2>
                      <p className="mono-num mt-1 text-xs font-semibold text-white/90">
                        {featuredTour.duration} · {featuredTour.priceGuide}
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => toggleExpand(featuredTour.id)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-bold text-[var(--season-primary)]"
                >
                  <span>{isOpen ? "Hide details" : "Details & booking"}</span>
                  {isOpen ? (
                    <ChevronUp strokeWidth={2} className="h-4 w-4" />
                  ) : (
                    <ChevronDown strokeWidth={2} className="h-4 w-4" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                    {featuredTour.provider && (
                      <p className="font-semibold text-[var(--season-primary)]">
                        {featuredTour.provider}
                      </p>
                    )}
                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {featuredTour.summary}
                    </p>
                    <p className="text-[11.5px] text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Good to know:{" "}
                      </strong>
                      {featuredTour.insiderTip}
                    </p>
                    {featuredTour.bookingUrl && (
                      <a
                        href={featuredTour.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11.5px] font-bold"
                        style={{
                          background: "var(--season-primary)",
                          color: "var(--season-ink)",
                        }}
                      >
                        <span>Book / Visit website</span>
                        <ExternalLink strokeWidth={2} className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })()}

          <div className="space-y-2 md:grid md:grid-cols-2 md:gap-2.5 md:space-y-0">
            {remainingTours.map((act) => {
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
                    className="flex w-full items-stretch text-left"
                  >
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden">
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
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between px-3 py-2.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="line-clamp-2 text-[13.5px] leading-snug font-extrabold text-[var(--text-primary)]">
                            {act.name}
                          </h3>
                          <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                            {isOpen ? (
                              <ChevronUp strokeWidth={1.9} className="h-4 w-4" />
                            ) : (
                              <ChevronDown strokeWidth={1.9} className="h-4 w-4" />
                            )}
                          </span>
                        </div>
                        {act.provider && (
                          <p className="mt-0.5 truncate text-[11px] font-semibold text-[var(--season-primary)]">
                            {act.provider}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                        <span className="mono-num font-bold text-[var(--text-primary)]">
                          {act.duration}
                        </span>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span className="truncate font-medium text-[var(--text-secondary)]">
                          {act.priceGuide.split("·")[0].trim()}
                        </span>
                        {!inSeason && (
                          <span className="rounded-full bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[9.5px] font-semibold text-[var(--text-muted)]">
                            Other season
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                      <p className="leading-relaxed text-[var(--text-secondary)]">
                        {act.summary}
                      </p>
                      <p className="text-[11.5px] text-[var(--text-secondary)]">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Good to know:{" "}
                        </strong>
                        {act.insiderTip}
                      </p>
                      {act.bookingUrl && (
                        <a
                          href={act.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[var(--season-primary)]"
                        >
                          <span>Book / Visit website</span>
                          <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {filteredActivities.length === 0 && (
            <div className="surface-card p-5 text-center text-xs text-[var(--text-secondary)]">
              No {season.shortName.toLowerCase()} tours for this area — try tapping &quot;All seasons&quot;.
            </div>
          )}
        </section>
      )}

      {/* 4. STAY, EAT, TRAVEL, GEAR & ABOUT (EMBEDDED GUIDE) */}
      {isGuideSubTab(subTab) && (
        <GuideTab
          embedded
          subTab={subTab}
          onChangeSubTab={(next) => handleSelectSubTab(next)}
          activeSeason={activeSeason}
          onSelectSeason={onSelectSeason}
          savedIds={savedIds}
          onToggleSave={onToggleSave}
          onLocateOnMap={onLocateOnMap}
          focusItemId={focusItemId}
        />
      )}
    </div>
  );
}
