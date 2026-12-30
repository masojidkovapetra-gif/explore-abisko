import { useMemo, useState } from "react";
import {
  Backpack,
  BedDouble,
  ChevronRight,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Gauge,
  MapPin,
  PhoneCall,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Ticket,
  TrainFront,
  X,
} from "lucide-react";
import type { ExploreSubTabId, SeasonId } from "@/lib/types";
import {
  buildPlannerCatalog,
  normalizeSearchText,
  type PlannerActivityKind,
  type PlannerDifficulty,
  type PlannerGearMode,
  type PlannerGuidance,
  type PlannerItem,
  type PlannerSection,
  type PlannerStayEatFilter,
  type PlannerTimeBucket,
} from "@/data/plannerCatalog";
import type { TransportCategory, TransportRouteId } from "@/data/natureAndPlan";
import { downloadTrailGpx, getTrailRouteByHikeId } from "@/data/trailGpx";
import { getSeasonProfile } from "@/lib/seasons";
import {
  LapportenPlannerGraphic,
  SamiDuodjiRibbon,
} from "./ArcticGraphics";

interface TripPlannerCardProps {
  activeSeason: SeasonId;
  onOpenExploreItem: (sub: ExploreSubTabId, itemId?: string) => void;
  onLocateOnMap: (pinId?: string) => void;
}

const SECTION_TABS: {
  id: PlannerSection;
  label: string;
  Icon: typeof Compass;
}[] = [
  { id: "activities", label: "Activities", Icon: Compass },
  { id: "stay-eat", label: "Stay & Eat", Icon: BedDouble },
  { id: "transport", label: "Transport", Icon: TrainFront },
  { id: "gear", label: "Gear", Icon: Backpack },
];

const ACTIVITY_KINDS: { id: PlannerActivityKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "hikes", label: "Hikes" },
  { id: "tours", label: "Tours" },
  { id: "ski", label: "Ski" },
];

const TIME_OPTIONS: { id: PlannerTimeBucket; label: string }[] = [
  { id: "any", label: "Any time" },
  { id: "short", label: "< 2 h" },
  { id: "medium", label: "2–4 h" },
  { id: "long", label: "Half / Full day" },
];

const DIFFICULTY_OPTIONS: {
  id: PlannerDifficulty;
  label: string;
  dot?: string;
}[] = [
  { id: "any", label: "Any level" },
  { id: "easy", label: "Easy", dot: "#2E6B4E" },
  { id: "moderate", label: "Moderate", dot: "#B45309" },
  { id: "hard", label: "Challenging", dot: "#9E3D42" },
];

const STAY_EAT_FILTERS: { id: PlannerStayEatFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "stay", label: "Stay" },
  { id: "eat", label: "Eat & Café" },
  { id: "grocery", label: "Grocery" },
];

const TRANSPORT_ROUTES: { id: "all" | TransportRouteId; label: string }[] = [
  { id: "all", label: "All routes" },
  { id: "kiruna-airport", label: "Kiruna Airport" },
  { id: "stockholm", label: "Stockholm" },
  { id: "narvik", label: "Narvik" },
  { id: "local", label: "Local / Valley" },
];

const TRANSPORT_MODES: { id: "all" | TransportCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "train", label: "Trains" },
  { id: "bus", label: "Buses" },
  { id: "taxi", label: "Taxi" },
  { id: "other", label: "Flights & Car" },
];

function difficultyBadgeStyle(
  level: Exclude<PlannerDifficulty, "any">
): { bg: string; fg: string } {
  if (level === "easy") {
    return { bg: "var(--accent-go-soft)", fg: "var(--accent-go)" };
  }
  if (level === "moderate") {
    return { bg: "var(--accent-wait-soft)", fg: "var(--accent-wait)" };
  }
  return { bg: "var(--accent-stop-soft)", fg: "var(--accent-stop)" };
}

export function TripPlannerCard({
  activeSeason,
  onOpenExploreItem,
  onLocateOnMap,
}: TripPlannerCardProps) {
  const [section, setSection] = useState<PlannerSection>("activities");
  const [sectionExplicit, setSectionExplicit] = useState(false);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [anySeason, setAnySeason] = useState(false);

  // Activity-only filters
  const [activityKind, setActivityKind] = useState<PlannerActivityKind>("all");
  const [timeBucket, setTimeBucket] = useState<PlannerTimeBucket>("any");
  const [difficulty, setDifficulty] = useState<PlannerDifficulty>("any");
  const [guidance, setGuidance] = useState<PlannerGuidance>("any");
  const [gearMode, setGearMode] = useState<PlannerGearMode>("any");
  const [onlyStf, setOnlyStf] = useState(false);
  const [onlyNoCar, setOnlyNoCar] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);

  // Stay & Eat filters (NO difficulty or time!)
  const [stayEatFilter, setStayEatFilter] =
    useState<PlannerStayEatFilter>("all");
  const [onlySauna, setOnlySauna] = useState(false);
  const [onlyKitchen, setOnlyKitchen] = useState(false);

  // Transport filters (NO difficulty!)
  const [transportRoute, setTransportRoute] = useState<
    "all" | TransportRouteId
  >("all");
  const [transportMode, setTransportMode] = useState<"all" | TransportCategory>(
    "all"
  );

  // Detail modal & list expansion
  const [showAllResults, setShowAllResults] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PlannerItem | null>(null);

  const season = getSeasonProfile(activeSeason);
  const isSnowSeason = activeSeason === "winter" || activeSeason === "spring";

  const catalog = useMemo(
    () => buildPlannerCatalog(activeSeason),
    [activeSeason]
  );

  const clearSectionFilters = () => {
    setActivityKind("all");
    setTimeBucket("any");
    setDifficulty("any");
    setGuidance("any");
    setGearMode("any");
    setOnlyStf(false);
    setOnlyNoCar(false);
    setOnlyFree(false);
    setStayEatFilter("all");
    setOnlySauna(false);
    setOnlyKitchen(false);
    setTransportRoute("all");
    setTransportMode("all");
    setShowAllResults(false);
  };

  const resetAll = () => {
    setQuery("");
    setAnySeason(false);
    setSectionExplicit(false);
    clearSectionFilters();
  };

  const handleSelectSection = (next: PlannerSection) => {
    setSection(next);
    setSectionExplicit(true);
    clearSectionFilters();
  };

  const activeFilterCount = useMemo(() => {
    let count = anySeason ? 1 : 0;
    if (section === "activities") {
      if (activityKind !== "all") count++;
      if (timeBucket !== "any") count++;
      if (difficulty !== "any") count++;
      if (guidance !== "any") count++;
      if (gearMode !== "any") count++;
      if (onlyStf) count++;
      if (onlyNoCar) count++;
      if (onlyFree) count++;
    } else if (section === "stay-eat") {
      if (stayEatFilter !== "all") count++;
      if (onlyStf) count++;
      if (onlySauna) count++;
      if (onlyKitchen) count++;
    } else if (section === "transport") {
      if (transportRoute !== "all") count++;
      if (transportMode !== "all") count++;
    } else if (section === "gear") {
      if (gearMode !== "any") count++;
      if (onlyStf) count++;
    }
    return count;
  }, [
    section,
    anySeason,
    activityKind,
    timeBucket,
    difficulty,
    guidance,
    gearMode,
    onlyStf,
    onlyNoCar,
    onlyFree,
    stayEatFilter,
    onlySauna,
    onlyKitchen,
    transportRoute,
    transportMode,
  ]);

  const hasInteraction =
    query.trim().length > 0 ||
    activeFilterCount > 0 ||
    sectionExplicit ||
    showFilters;

  const matches = useMemo(() => {
    const tokens = normalizeSearchText(query)
      .split(" ")
      .filter((t) => t.length > 0);
    // When searching with text only (no explicit tab/filter), search across ALL sections!
    const searchEverywhere =
      tokens.length > 0 && !sectionExplicit && activeFilterCount === 0;

    return catalog.filter((item) => {
      if (!searchEverywhere && item.section !== section) return false;
      if (
        item.section === "activities" &&
        !anySeason &&
        !item.seasons.includes(activeSeason)
      ) {
        return false;
      }

      if (!searchEverywhere) {
        if (section === "activities") {
          if (
            activityKind !== "all" &&
            !item.activityKinds.includes(activityKind)
          ) {
            return false;
          }
          if (
            timeBucket !== "any" &&
            (!item.timeBuckets || !item.timeBuckets.includes(timeBucket))
          ) {
            return false;
          }
          if (difficulty !== "any" && item.difficulty !== difficulty) {
            return false;
          }
          if (guidance === "guided" && !item.guided) return false;
          if (guidance === "self-guided" && !item.selfGuided) return false;
          if (gearMode === "snowshoe" && !item.snowshoe) return false;
          if (gearMode === "ski" && !item.ski) return false;
          if (gearMode === "foot" && !item.onFoot) return false;
          if (onlyStf && !item.isStf) return false;
          if (onlyNoCar && !item.noCarNeeded) return false;
          if (onlyFree && !item.isFree) return false;
        } else if (section === "stay-eat") {
          if (stayEatFilter !== "all" && item.stayEatKind !== stayEatFilter) {
            return false;
          }
          if (onlyStf && !item.isStf) return false;
          if (onlySauna && !item.hasSauna) return false;
          if (onlyKitchen && !item.hasKitchen) return false;
        } else if (section === "transport") {
          if (
            transportRoute !== "all" &&
            (!item.transportRoutes ||
              !item.transportRoutes.includes(transportRoute))
          ) {
            return false;
          }
          if (
            transportMode !== "all" &&
            item.transportCategory !== transportMode
          ) {
            return false;
          }
        } else if (section === "gear") {
          if (gearMode === "snowshoe" && !item.snowshoe) return false;
          if (gearMode === "ski" && !item.ski) return false;
          if (onlyStf && !item.isStf) return false;
        }
      }

      if (tokens.length > 0) {
        return tokens.every((tok) => item.searchText.includes(tok));
      }
      return true;
    });
  }, [
    catalog,
    query,
    section,
    sectionExplicit,
    activeFilterCount,
    anySeason,
    activeSeason,
    activityKind,
    timeBucket,
    difficulty,
    guidance,
    gearMode,
    onlyStf,
    onlyNoCar,
    onlyFree,
    stayEatFilter,
    onlySauna,
    onlyKitchen,
    transportRoute,
    transportMode,
  ]);

  const visibleMatches = showAllResults ? matches : matches.slice(0, 5);

  const pillClass =
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-all active:scale-95";

  const pillStyle = (active: boolean) => ({
    background: active ? "var(--season-primary)" : "var(--bg-surface-solid)",
    color: active ? "var(--season-ink)" : "var(--text-primary)",
    borderColor: active ? "var(--season-primary)" : "var(--border-strong)",
  });

  const selectedRoute = selectedItem?.hikeId
    ? getTrailRouteByHikeId(selectedItem.hikeId)
    : undefined;

  return (
    <>
      <section
        id="homepage-trip-planner"
        aria-label="Abisko trip planner and search"
        className="surface-card overflow-hidden"
        style={{
          borderColor: "var(--season-primary)",
          borderWidth: "1.5px",
        }}
      >
        {/* Rich Seasonal Graphic Header Banner with Lapporten Silhouette & Topo Contours */}
        <div
          className="today-vivid-card relative overflow-hidden px-4 py-3.5 text-white"
          style={{ background: "var(--season-banner)" }}
        >
          <LapportenPlannerGraphic />
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/18 text-white ring-1 ring-white/25 backdrop-blur-xs">
                <Search strokeWidth={2.2} className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-[18px] leading-tight font-bold text-white drop-shadow-2xs">
                  Plan Your Abisko Trip
                </h2>
                <p className="mt-0.5 text-[11.5px] font-medium text-white/82">
                  Search hikes, tours, trains, stays &amp; gear
                </p>
              </div>
            </div>

            {section === "activities" && (
              <button
                type="button"
                onClick={() => {
                  setAnySeason((v) => !v);
                  setSectionExplicit(true);
                  setShowAllResults(false);
                }}
                className="shrink-0 rounded-full bg-white/18 px-2.5 py-1 text-[10.5px] font-bold text-white ring-1 ring-white/25 backdrop-blur-xs transition-colors hover:bg-white/26"
              >
                {anySeason ? "All seasons" : season.shortName}
              </button>
            )}
          </div>
        </div>
        <SamiDuodjiRibbon />

        <div className="space-y-3.5 p-4">

        {/* Clean Search Input + Hidden-by-Default Filter Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              strokeWidth={2}
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="planner-search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowAllResults(false);
              }}
              placeholder={
                section === "transport"
                  ? "Kiruna, Stockholm, Narvik, Bus…"
                  : section === "stay-eat"
                    ? "STF, Mountain Lodge, café…"
                    : isSnowSeason
                      ? "Snowshoe, ski, sauna, train…"
                      : "Hikes, STF, train, food…"
              }
              className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] py-2.5 pr-8 pl-10 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--season-primary)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X strokeWidth={2} className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            id="planner-filters-toggle"
            aria-expanded={showFilters}
            onClick={() => {
              setShowFilters((v) => !v);
              setSectionExplicit(true);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition-colors"
            style={{
              background:
                showFilters || activeFilterCount > 0
                  ? "var(--season-primary)"
                  : "var(--bg-surface-elevated)",
              color:
                showFilters || activeFilterCount > 0
                  ? "var(--season-ink)"
                  : "var(--text-primary)",
              borderColor:
                showFilters || activeFilterCount > 0
                  ? "var(--season-primary)"
                  : "var(--border-strong)",
            }}
          >
            <SlidersHorizontal strokeWidth={2} className="h-3.5 w-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="mono-num rounded-full bg-white/25 px-1.5 text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* 4 Clear Top-Level Section Tabs */}
        <div
          className="grid grid-cols-4 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] p-1"
          role="tablist"
          aria-label="Planner category"
        >
          {SECTION_TABS.map(({ id, label, Icon }) => {
            const active = section === id && (sectionExplicit || !query.trim());
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectSection(id)}
                className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-[11px] font-semibold transition-colors"
                style={{
                  background: active
                    ? "var(--bg-surface-solid)"
                    : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <Icon
                  strokeWidth={1.9}
                  className="h-4 w-4"
                  style={{
                    color: active ? "var(--season-primary)" : "currentColor",
                  }}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Hidden-by-Default Category-Specific Filter Drawer */}
        {showFilters && (
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
            {section === "activities" && (
              <>
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
                    <Compass
                      strokeWidth={1.9}
                      className="h-3.5 w-3.5 text-[var(--season-primary)]"
                    />
                    <span>Type</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ACTIVITY_KINDS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setActivityKind(opt.id);
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(activityKind === opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
                    <Clock
                      strokeWidth={1.9}
                      className="h-3.5 w-3.5 text-[var(--season-primary)]"
                    />
                    <span>Time</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {TIME_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setTimeBucket(
                            timeBucket === opt.id && opt.id !== "any"
                              ? "any"
                              : opt.id
                          );
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(timeBucket === opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
                    <Gauge
                      strokeWidth={1.9}
                      className="h-3.5 w-3.5 text-[var(--season-primary)]"
                    />
                    <span>Difficulty</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {DIFFICULTY_OPTIONS.map((opt) => {
                      const active = difficulty === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setDifficulty(
                              active && opt.id !== "any" ? "any" : opt.id
                            );
                            setShowAllResults(false);
                          }}
                          className={pillClass}
                          style={pillStyle(active)}
                        >
                          {opt.dot && (
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                background: active
                                  ? "var(--season-ink)"
                                  : opt.dot,
                              }}
                            />
                          )}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
                    <SlidersHorizontal
                      strokeWidth={1.9}
                      className="h-3.5 w-3.5 text-[var(--season-primary)]"
                    />
                    <span>Style &amp; Gear</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: "guided", label: "Guided" },
                        { id: "self-guided", label: "Self-guided" },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setGuidance(guidance === g.id ? "any" : g.id);
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(guidance === g.id)}
                      >
                        {g.label}
                      </button>
                    ))}
                    {(
                      [
                        ...(isSnowSeason
                          ? ([
                              { id: "snowshoe", label: "Snowshoe" },
                              { id: "ski", label: "Ski" },
                            ] as const)
                          : ([] as const)),
                        { id: "foot", label: "On foot" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setGearMode(gearMode === m.id ? "any" : m.id);
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(gearMode === m.id)}
                      >
                        {m.label}
                      </button>
                    ))}
                    {(
                      [
                        {
                          id: "stf",
                          label: "STF",
                          active: onlyStf,
                          toggle: () => setOnlyStf((v) => !v),
                        },
                        {
                          id: "nocar",
                          label: "No car",
                          active: onlyNoCar,
                          toggle: () => setOnlyNoCar((v) => !v),
                        },
                        {
                          id: "free",
                          label: "Free",
                          active: onlyFree,
                          toggle: () => setOnlyFree((v) => !v),
                        },
                      ] as const
                    ).map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => {
                          chip.toggle();
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(chip.active)}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {section === "stay-eat" && (
              <>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)]">
                    Place
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {STAY_EAT_FILTERS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setStayEatFilter(opt.id);
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(stayEatFilter === opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)]">
                    Features
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOnlyStf((v) => !v)}
                      className={pillClass}
                      style={pillStyle(onlyStf)}
                    >
                      STF Abisko
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnlySauna((v) => !v)}
                      className={pillClass}
                      style={pillStyle(onlySauna)}
                    >
                      Sauna
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnlyKitchen((v) => !v)}
                      className={pillClass}
                      style={pillStyle(onlyKitchen)}
                    >
                      Kitchen
                    </button>
                  </div>
                </div>
              </>
            )}

            {section === "transport" && (
              <>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)]">
                    Route
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {TRANSPORT_ROUTES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setTransportRoute(r.id);
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(transportRoute === r.id)}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)]">
                    Mode
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {TRANSPORT_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setTransportMode(m.id);
                          setShowAllResults(false);
                        }}
                        className={pillClass}
                        style={pillStyle(transportMode === m.id)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {section === "gear" && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-[var(--text-secondary)]">
                  Rental Gear
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setGearMode(gearMode === "snowshoe" ? "any" : "snowshoe")
                    }
                    className={pillClass}
                    style={pillStyle(gearMode === "snowshoe")}
                  >
                    Snowshoes
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGearMode(gearMode === "ski" ? "any" : "ski")
                    }
                    className={pillClass}
                    style={pillStyle(gearMode === "ski")}
                  >
                    Skis
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyStf((v) => !v)}
                    className={pillClass}
                    style={pillStyle(onlyStf)}
                  >
                    STF Fjällboden
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Route Bar when Transport tab is chosen (even with Filter closed) */}
        {section === "transport" && sectionExplicit && !showFilters && (
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {TRANSPORT_ROUTES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setTransportRoute(r.id);
                  setShowAllResults(false);
                }}
                className="shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors"
                style={{
                  background:
                    transportRoute === r.id
                      ? "var(--season-primary)"
                      : "var(--bg-surface-subtle)",
                  color:
                    transportRoute === r.id
                      ? "var(--season-ink)"
                      : "var(--text-secondary)",
                  borderColor:
                    transportRoute === r.id
                      ? "var(--season-primary)"
                      : "var(--border-subtle)",
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}

        {/* Results Count + Reset */}
        {hasInteraction && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                {matches.length}{" "}
                {matches.length === 1 ? "result" : "results"}
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--season-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--season-primary)]"
              >
                <RotateCcw strokeWidth={2} className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            {matches.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 text-xs">
                <p className="font-semibold text-[var(--text-primary)]">
                  No exact match for these filters.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {section === "activities" && !anySeason && (
                    <button
                      type="button"
                      onClick={() => setAnySeason(true)}
                      className="rounded-full px-3 py-1 text-[11px] font-semibold"
                      style={{
                        background: "var(--season-primary)",
                        color: "var(--season-ink)",
                      }}
                    >
                      Try all seasons
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetAll}
                    className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {visibleMatches.map((item) => {
                  const diffStyle = item.difficulty
                    ? difficultyBadgeStyle(item.difficulty)
                    : null;
                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] transition-colors hover:border-[var(--season-primary)]"
                    >
                      {/* Entire Card Clickable — Opens Item Directly (No 'Open' button!) */}
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="flex w-full items-center gap-3 p-2.5 text-left transition-transform active:scale-[0.99]"
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          className="night-media-filter h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1">
                            {item.difficultyLabel && diffStyle && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                                style={{
                                  background: diffStyle.bg,
                                  color: diffStyle.fg,
                                }}
                              >
                                {item.difficultyLabel}
                              </span>
                            )}
                            {item.timeLabel && (
                              <span className="mono-num inline-flex items-center gap-0.5 rounded-full bg-[var(--bg-surface-solid)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                                <Clock
                                  strokeWidth={2}
                                  className="h-2.5 w-2.5"
                                />
                                {item.timeLabel}
                              </span>
                            )}
                            <span className="rounded-full bg-[var(--season-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--season-primary)]">
                              {item.badge}
                            </span>
                            {item.isStf && (
                              <span className="rounded-full bg-[var(--bg-surface-solid)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-primary)]">
                                STF
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 truncate text-[13.5px] font-bold text-[var(--text-primary)]">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                            {item.durationOrPrice}
                          </p>
                        </div>
                        <ChevronRight
                          strokeWidth={1.9}
                          className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                        />
                      </button>

                      {/* Direct Ticket / Booking Shortcut on Transport & Bookable Cards */}
                      {item.section === "transport" && item.externalUrl && (
                        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2">
                          <span className="truncate text-[10.5px] text-[var(--text-muted)]">
                            {item.operator}
                          </span>
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold"
                            style={{
                              background: "var(--season-primary)",
                              color: "var(--season-ink)",
                            }}
                          >
                            <Ticket strokeWidth={1.9} className="h-3 w-3" />
                            <span>{item.bookingLabel ?? "Book Ticket"}</span>
                            <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}

                {matches.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAllResults((v) => !v)}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] py-2 text-xs font-semibold text-[var(--season-primary)]"
                  >
                    {showAllResults
                      ? "Show fewer"
                      : `Show all ${matches.length} results`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        </div>
      </section>

      {/* Focused Item Detail Modal (Opens Directly When Clicking Any Card) */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="surface-card max-h-[88dvh] w-full max-w-lg overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 w-full overflow-hidden">
              <img
                src={selectedItem.image}
                alt={selectedItem.title}
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16,16,14,0.18) 0%, rgba(16,16,14,0.78) 100%)",
                }}
              />
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md"
              >
                <X strokeWidth={2.2} className="h-4 w-4" />
              </button>

              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                    {selectedItem.badge}
                  </span>
                  {selectedItem.difficultyLabel && (
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                      {selectedItem.difficultyLabel}
                    </span>
                  )}
                  {selectedItem.timeLabel && (
                    <span className="mono-num rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                      {selectedItem.timeLabel}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-lg font-bold leading-snug text-white">
                  {selectedItem.title}
                </h3>
              </div>
            </div>

            <div className="space-y-3.5 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--season-primary)]">
                  {selectedItem.operator ?? selectedItem.subtitle}
                </span>
                <span className="mono-num">{selectedItem.durationOrPrice}</span>
              </div>

              <p className="leading-relaxed text-[var(--text-secondary)]">
                {selectedItem.fullSummary}
              </p>

              {selectedItem.details && selectedItem.details.length > 0 && (
                <ul className="space-y-1.5 text-[var(--text-secondary)]">
                  {selectedItem.details.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--season-primary)]" />
                      <span className="leading-relaxed">{line}</span>
                    </li>
                  ))}
                </ul>
              )}

              {selectedItem.gearNote && (
                <p className="rounded-2xl bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 leading-relaxed text-[var(--text-secondary)]">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Tip &amp; Gear:{" "}
                  </strong>
                  {selectedItem.gearNote}
                </p>
              )}

              {/* Direct Primary Action Buttons (Website / Tickets / GPX / Map) */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {selectedItem.externalUrl && (
                  <a
                    href={selectedItem.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                    style={{
                      background: "var(--season-primary)",
                      color: "var(--season-ink)",
                    }}
                  >
                    <span>
                      {selectedItem.bookingLabel ?? "Official Website"}
                    </span>
                    <ExternalLink strokeWidth={2} className="h-3.5 w-3.5" />
                  </a>
                )}

                {selectedItem.phone && (
                  <a
                    href={`tel:${selectedItem.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <PhoneCall strokeWidth={1.9} className="h-3.5 w-3.5" />
                    <span>Call</span>
                  </a>
                )}

                {selectedRoute && (
                  <button
                    type="button"
                    onClick={() => downloadTrailGpx(selectedRoute)}
                    className="mono-num inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    style={{
                      background: "var(--season-primary)",
                      color: "var(--season-ink)",
                    }}
                  >
                    <Download strokeWidth={2} className="h-3.5 w-3.5" />
                    <span>GPX ({selectedRoute.distanceKm} km)</span>
                  </button>
                )}

                {selectedItem.mapPinId && (
                  <button
                    type="button"
                    onClick={() => {
                      const pin = selectedItem.mapPinId;
                      setSelectedItem(null);
                      onLocateOnMap(pin);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <MapPin
                      strokeWidth={1.9}
                      className="h-3.5 w-3.5 text-[var(--season-primary)]"
                    />
                    <span>Show on Map</span>
                  </button>
                )}

                {selectedItem.targetExploreSub && (
                  <button
                    type="button"
                    onClick={() => {
                      const sub = selectedItem.targetExploreSub!;
                      const raw = selectedItem.rawId;
                      setSelectedItem(null);
                      onOpenExploreItem(sub, raw);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    <span>Full guide</span>
                    <ChevronRight strokeWidth={2} className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {selectedItem.secondaryLinks &&
                selectedItem.secondaryLinks.length > 1 && (
                  <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
                    {selectedItem.secondaryLinks.map((lnk) => (
                      <a
                        key={lnk.label}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1.5 text-[11px] font-semibold text-[var(--season-primary)]"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
