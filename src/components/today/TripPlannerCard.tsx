import { useMemo, useState } from "react";
import {
  ChevronRight,
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { ExploreSubTabId, MainTabId, SeasonId } from "@/lib/types";
import {
  buildPlannerCatalog,
  normalizeSearchText,
  type PlannerCategory,
  type PlannerGearMode,
  type PlannerGuidance,
  type PlannerItem,
} from "@/data/plannerCatalog";
import { getSeasonProfile } from "@/lib/seasons";

interface TripPlannerCardProps {
  activeSeason: SeasonId;
  onOpenTab: (tab: MainTabId) => void;
  onOpenExplore: (sub: ExploreSubTabId) => void;
  onLocateOnMap: (pinId?: string) => void;
}

interface PlannerPreset {
  id: string;
  label: string;
  apply: () => void;
}

const CATEGORY_OPTIONS: { id: PlannerCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "hikes", label: "Hikes" },
  { id: "tours", label: "Tours" },
  { id: "ski", label: "Ski" },
  { id: "stay-eat", label: "Stay & Eat" },
  { id: "gear-travel", label: "Gear & Travel" },
];

export function TripPlannerCard({
  activeSeason,
  onOpenTab,
  onOpenExplore,
  onLocateOnMap,
}: TripPlannerCardProps) {
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [anySeason, setAnySeason] = useState(false);
  const [category, setCategory] = useState<PlannerCategory>("all");
  const [guidance, setGuidance] = useState<PlannerGuidance>("any");
  const [gearMode, setGearMode] = useState<PlannerGearMode>("any");
  const [onlyStf, setOnlyStf] = useState(false);
  const [onlyShort, setOnlyShort] = useState(false);
  const [onlyNoCar, setOnlyNoCar] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);
  const [showAllResults, setShowAllResults] = useState(false);

  const season = getSeasonProfile(activeSeason);
  const isSnowSeason = activeSeason === "winter" || activeSeason === "spring";

  const catalog = useMemo(
    () => buildPlannerCatalog(activeSeason),
    [activeSeason]
  );

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    (guidance !== "any" ? 1 : 0) +
    (gearMode !== "any" ? 1 : 0) +
    (onlyStf ? 1 : 0) +
    (onlyShort ? 1 : 0) +
    (onlyNoCar ? 1 : 0) +
    (onlyFree ? 1 : 0) +
    (anySeason ? 1 : 0);

  const hasActiveSearchOrFilter = query.trim().length > 0 || activeFilterCount > 0;

  const resetFilters = () => {
    setQuery("");
    setAnySeason(false);
    setCategory("all");
    setGuidance("any");
    setGearMode("any");
    setOnlyStf(false);
    setOnlyShort(false);
    setOnlyNoCar(false);
    setOnlyFree(false);
    setShowAllResults(false);
  };

  const presets: PlannerPreset[] = useMemo(() => {
    if (activeSeason === "winter") {
      return [
        {
          id: "winter-snowshoe-stf",
          label: "Snowshoe · Guided · STF",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setGearMode("snowshoe");
            setGuidance("guided");
            setOnlyStf(true);
            setShowFilters(true);
          },
        },
        {
          id: "winter-ski-stf",
          label: "Ski lessons (STF)",
          apply: () => {
            resetFilters();
            setCategory("ski");
            setGuidance("guided");
            setOnlyStf(true);
            setShowFilters(true);
          },
        },
        {
          id: "winter-short",
          label: "Short walk (<2h)",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setOnlyShort(true);
            setShowFilters(true);
          },
        },
        {
          id: "winter-gear",
          label: "Rent winter gear",
          apply: () => {
            resetFilters();
            setCategory("gear-travel");
            setQuery("rent");
          },
        },
        {
          id: "winter-sauna",
          label: "Sauna & warm up",
          apply: () => {
            resetFilters();
            setQuery("sauna");
          },
        },
      ];
    }

    if (activeSeason === "spring") {
      return [
        {
          id: "spring-snowshoe-stf",
          label: "Snowshoe · Guided · STF",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setGearMode("snowshoe");
            setGuidance("guided");
            setOnlyStf(true);
            setShowFilters(true);
          },
        },
        {
          id: "spring-ski",
          label: "Spring skiing",
          apply: () => {
            resetFilters();
            setCategory("ski");
            setShowFilters(true);
          },
        },
        {
          id: "spring-sami",
          label: "Sámi & ice fishing",
          apply: () => {
            resetFilters();
            setCategory("tours");
            setGuidance("guided");
            setShowFilters(true);
          },
        },
        {
          id: "spring-short",
          label: "Short trail (<2h)",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setOnlyShort(true);
            setShowFilters(true);
          },
        },
      ];
    }

    if (activeSeason === "summer") {
      return [
        {
          id: "summer-guided-stf",
          label: "Guided hike · STF",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setGuidance("guided");
            setOnlyStf(true);
            setShowFilters(true);
          },
        },
        {
          id: "summer-short",
          label: "Easy walk (<2h)",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setOnlyShort(true);
            setShowFilters(true);
          },
        },
        {
          id: "summer-waterfalls",
          label: "Waterfalls & lakes",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setQuery("waterfall");
          },
        },
        {
          id: "summer-nocar",
          label: "No car needed",
          apply: () => {
            resetFilters();
            setCategory("hikes");
            setOnlyNoCar(true);
            setShowFilters(true);
          },
        },
      ];
    }

    return [
      {
        id: "autumn-short",
        label: "Ruska walk (<2h)",
        apply: () => {
          resetFilters();
          setCategory("hikes");
          setOnlyShort(true);
          setShowFilters(true);
        },
      },
      {
        id: "autumn-guided",
        label: "Guided Aurora & Sámi",
        apply: () => {
          resetFilters();
          setCategory("tours");
          setGuidance("guided");
          setShowFilters(true);
        },
      },
      {
        id: "autumn-sauna",
        label: "Sauna & dining",
        apply: () => {
          resetFilters();
          setQuery("sauna");
        },
      },
      {
        id: "autumn-stf",
        label: "STF Abisko",
        apply: () => {
          resetFilters();
          setOnlyStf(true);
          setShowFilters(true);
        },
      },
    ];
  }, [activeSeason]);

  const matches = useMemo(() => {
    const tokens = normalizeSearchText(query)
      .split(" ")
      .filter((t) => t.length > 0);

    return catalog.filter((item) => {
      if (!anySeason && !item.seasons.includes(activeSeason)) return false;
      if (category !== "all" && !item.categories.includes(category)) return false;
      if (guidance === "guided" && !item.guided) return false;
      if (guidance === "self-guided" && !item.selfGuided) return false;
      if (gearMode === "snowshoe" && !item.snowshoe) return false;
      if (gearMode === "ski" && !item.ski) return false;
      if (gearMode === "foot" && !item.onFoot) return false;
      if (onlyStf && !item.isStf) return false;
      if (onlyShort && !item.shortUnder2h) return false;
      if (onlyNoCar && !item.noCarNeeded) return false;
      if (onlyFree && !item.isFree) return false;

      if (tokens.length > 0) {
        const ok = tokens.every((tok) => item.searchText.includes(tok));
        if (!ok) return false;
      }
      return true;
    });
  }, [
    catalog,
    query,
    anySeason,
    activeSeason,
    category,
    guidance,
    gearMode,
    onlyStf,
    onlyShort,
    onlyNoCar,
    onlyFree,
  ]);

  const activeBreadcrumb = useMemo(() => {
    const parts: string[] = [anySeason ? "Any season" : season.shortName];
    if (category !== "all") {
      parts.push(
        CATEGORY_OPTIONS.find((c) => c.id === category)?.label ?? category
      );
    }
    if (gearMode === "snowshoe") parts.push("Snowshoe");
    if (gearMode === "ski") parts.push("Ski");
    if (gearMode === "foot") parts.push("On foot");
    if (guidance === "guided") parts.push("Guided");
    if (guidance === "self-guided") parts.push("Self-guided");
    if (onlyStf) parts.push("STF");
    if (onlyShort) parts.push("<2h");
    if (onlyNoCar) parts.push("No car");
    if (onlyFree) parts.push("Free");
    return parts.join(" · ");
  }, [
    anySeason,
    season.shortName,
    category,
    gearMode,
    guidance,
    onlyStf,
    onlyShort,
    onlyNoCar,
    onlyFree,
  ]);

  const handleOpenItem = (item: PlannerItem) => {
    if (item.targetTab === "explore" && item.targetExploreSub) {
      onOpenExplore(item.targetExploreSub);
    } else {
      onOpenTab(item.targetTab);
    }
  };

  const visibleMatches = showAllResults ? matches : matches.slice(0, 5);

  return (
    <section
      id="homepage-trip-planner"
      aria-label="Abisko activity search and planner"
      className="surface-card space-y-3 p-4"
    >
      {/* Clean Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Find what to do
          </h2>
          <p className="text-[11.5px] text-[var(--text-muted)]">
            Search &amp; filter trails, tours, gear, stays, or STF
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAnySeason((v) => !v)}
          className="shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors"
          style={{
            background: anySeason
              ? "var(--bg-surface-elevated)"
              : "var(--season-primary-soft)",
            color: anySeason
              ? "var(--text-secondary)"
              : "var(--season-primary)",
          }}
          title="Toggle between active season only or all 4 seasons"
        >
          {anySeason ? "All seasons" : `${season.shortName} only`}
        </button>
      </div>

      {/* Search Input + Filters Toggle */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            strokeWidth={1.9}
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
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
              isSnowSeason
                ? "Try snowshoe, STF, guided, sauna, train…"
                : "Try waterfall, STF, guided, orchid, sauna…"
            }
            className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2.5 pr-8 pl-9 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--season-primary)] focus:outline-none"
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
          onClick={() => setShowFilters((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition-colors"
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
                : "var(--border-subtle)",
          }}
        >
          <SlidersHorizontal strokeWidth={1.9} className="h-3.5 w-3.5" />
          <span>Filter</span>
          {activeFilterCount > 0 && (
            <span className="mono-num rounded-full bg-white/25 px-1.5 text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* 1-Tap Seasonal Quick Presets */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={preset.apply}
            className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--season-primary)] hover:text-[var(--text-primary)]"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Expandable Multi-Facet Filter Controls */}
      {showFilters && (
        <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
          {/* Row 1: Category */}
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Category
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_OPTIONS.map((opt) => {
                const active = category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setCategory(opt.id);
                      setShowAllResults(false);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      background: active
                        ? "var(--season-primary)"
                        : "var(--bg-surface-solid)",
                      color: active
                        ? "var(--season-ink)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Guided vs Self-guided + Gear Mode */}
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Style &amp; Gear
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "guided", label: "Guided" },
                  { id: "self-guided", label: "Self-guided" },
                ] as const
              ).map((g) => {
                const active = guidance === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setGuidance(active ? "any" : g.id);
                      setShowAllResults(false);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      background: active
                        ? "var(--season-primary)"
                        : "var(--bg-surface-solid)",
                      color: active
                        ? "var(--season-ink)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {g.label}
                  </button>
                );
              })}

              {(
                [
                  { id: "snowshoe", label: "Snowshoe" },
                  { id: "ski", label: "Ski" },
                  { id: "foot", label: "On foot" },
                ] as const
              ).map((m) => {
                const active = gearMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setGearMode(active ? "any" : m.id);
                      setShowAllResults(false);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      background: active
                        ? "var(--season-primary)"
                        : "var(--bg-surface-solid)",
                      color: active
                        ? "var(--season-ink)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Operator & Practicals */}
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Provider &amp; Quick Filters
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  {
                    id: "stf",
                    label: "STF Abisko",
                    active: onlyStf,
                    toggle: () => setOnlyStf((v) => !v),
                  },
                  {
                    id: "short",
                    label: "Short (<2h)",
                    active: onlyShort,
                    toggle: () => setOnlyShort((v) => !v),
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
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                  style={{
                    background: chip.active
                      ? "var(--season-primary)"
                      : "var(--bg-surface-solid)",
                    color: chip.active
                      ? "var(--season-ink)"
                      : "var(--text-secondary)",
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Matching Results (when searching, filtering, or filter panel is open) */}
      {(hasActiveSearchOrFilter || showFilters) && (
        <div className="space-y-2.5 pt-0.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <p className="min-w-0 truncate font-medium text-[var(--text-secondary)]">
              <span className="font-bold text-[var(--text-primary)]">
                {matches.length} {matches.length === 1 ? "match" : "matches"}
              </span>{" "}
              · {activeBreadcrumb}
            </p>
            {hasActiveSearchOrFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--season-primary)]"
              >
                <RotateCcw strokeWidth={2} className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {matches.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                No exact match for all selected filters.
              </p>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                Try broadening one filter or searching across all 4 seasons.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {!anySeason && (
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
                  onClick={resetFilters}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                >
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {visibleMatches.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2.5"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="night-media-filter h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[var(--season-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--season-primary)]">
                          {item.badge}
                        </span>
                        {item.isStf && (
                          <span className="rounded-full bg-[var(--bg-surface-solid)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                            STF
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 truncate text-[13.5px] font-bold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-secondary)]">
                        {item.operator ?? item.subtitle}
                      </p>
                      {item.gearNote && (
                        <p className="mt-0.5 line-clamp-1 text-[10.5px] text-[var(--text-muted)]">
                          {item.gearNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
                    <span className="mono-num truncate text-[10.5px] text-[var(--text-muted)]">
                      {item.durationOrPrice}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {item.mapPinId && (
                        <button
                          type="button"
                          onClick={() => onLocateOnMap(item.mapPinId)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                        >
                          <MapPin
                            strokeWidth={1.9}
                            className="h-3 w-3 text-[var(--season-primary)]"
                          />
                          <span>Map</span>
                        </button>
                      )}
                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]"
                        >
                          <span>Info</span>
                          <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenItem(item)}
                        className="inline-flex items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          background: "var(--season-primary)",
                          color: "var(--season-ink)",
                        }}
                      >
                        <span>Open</span>
                        <ChevronRight strokeWidth={2} className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {matches.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllResults((v) => !v)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] py-2 text-xs font-semibold text-[var(--season-primary)]"
                >
                  {showAllResults
                    ? "Show fewer"
                    : `Show all ${matches.length} matches`}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
