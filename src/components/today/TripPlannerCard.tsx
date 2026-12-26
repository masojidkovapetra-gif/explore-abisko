import { useMemo, useState } from "react";
import {
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Gauge,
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
  type PlannerDifficulty,
  type PlannerGearMode,
  type PlannerGuidance,
  type PlannerItem,
  type PlannerTimeBucket,
} from "@/data/plannerCatalog";
import { getSeasonProfile } from "@/lib/seasons";

interface TripPlannerCardProps {
  activeSeason: SeasonId;
  onOpenTab: (tab: MainTabId) => void;
  onOpenExplore: (sub: ExploreSubTabId) => void;
  onLocateOnMap: (pinId?: string) => void;
}

const CATEGORY_OPTIONS: { id: PlannerCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "hikes", label: "Hikes" },
  { id: "tours", label: "Tours" },
  { id: "ski", label: "Ski" },
  { id: "stay-eat", label: "Stay & Eat" },
  { id: "gear-travel", label: "Gear & Travel" },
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
  onOpenTab,
  onOpenExplore,
  onLocateOnMap,
}: TripPlannerCardProps) {
  const [query, setQuery] = useState("");
  const [anySeason, setAnySeason] = useState(false);
  const [category, setCategory] = useState<PlannerCategory>("all");
  const [timeBucket, setTimeBucket] = useState<PlannerTimeBucket>("any");
  const [difficulty, setDifficulty] = useState<PlannerDifficulty>("any");
  const [guidance, setGuidance] = useState<PlannerGuidance>("any");
  const [gearMode, setGearMode] = useState<PlannerGearMode>("any");
  const [onlyStf, setOnlyStf] = useState(false);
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
    (timeBucket !== "any" ? 1 : 0) +
    (difficulty !== "any" ? 1 : 0) +
    (guidance !== "any" ? 1 : 0) +
    (gearMode !== "any" ? 1 : 0) +
    (onlyStf ? 1 : 0) +
    (onlyNoCar ? 1 : 0) +
    (onlyFree ? 1 : 0) +
    (anySeason ? 1 : 0);

  const hasActiveSearchOrFilter =
    query.trim().length > 0 || activeFilterCount > 0;

  const resetFilters = () => {
    setQuery("");
    setAnySeason(false);
    setCategory("all");
    setTimeBucket("any");
    setDifficulty("any");
    setGuidance("any");
    setGearMode("any");
    setOnlyStf(false);
    setOnlyNoCar(false);
    setOnlyFree(false);
    setShowAllResults(false);
  };

  const matches = useMemo(() => {
    const tokens = normalizeSearchText(query)
      .split(" ")
      .filter((t) => t.length > 0);
    const wantsActivityByFacet =
      category === "all" && (timeBucket !== "any" || difficulty !== "any");

    return catalog.filter((item) => {
      if (!anySeason && !item.seasons.includes(activeSeason)) return false;
      if (category !== "all" && !item.categories.includes(category))
        return false;
      if (wantsActivityByFacet && !item.isActivity) return false;
      if (timeBucket !== "any" && !item.timeBuckets.includes(timeBucket))
        return false;
      if (difficulty !== "any" && item.difficulty !== difficulty) return false;
      if (guidance === "guided" && !item.guided) return false;
      if (guidance === "self-guided" && !item.selfGuided) return false;
      if (gearMode === "snowshoe" && !item.snowshoe) return false;
      if (gearMode === "ski" && !item.ski) return false;
      if (gearMode === "foot" && !item.onFoot) return false;
      if (onlyStf && !item.isStf) return false;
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
    timeBucket,
    difficulty,
    guidance,
    gearMode,
    onlyStf,
    onlyNoCar,
    onlyFree,
  ]);

  const activeBreadcrumb = useMemo(() => {
    const parts: string[] = [anySeason ? "All seasons" : season.shortName];
    if (category !== "all") {
      parts.push(
        CATEGORY_OPTIONS.find((c) => c.id === category)?.label ?? category
      );
    }
    if (timeBucket !== "any") {
      parts.push(
        TIME_OPTIONS.find((t) => t.id === timeBucket)?.label ?? timeBucket
      );
    }
    if (difficulty !== "any") {
      parts.push(
        DIFFICULTY_OPTIONS.find((d) => d.id === difficulty)?.label ?? difficulty
      );
    }
    if (gearMode === "snowshoe") parts.push("Snowshoe");
    if (gearMode === "ski") parts.push("Ski");
    if (gearMode === "foot") parts.push("On foot");
    if (guidance === "guided") parts.push("Guided");
    if (guidance === "self-guided") parts.push("Self-guided");
    if (onlyStf) parts.push("STF");
    if (onlyNoCar) parts.push("No car");
    if (onlyFree) parts.push("Free");
    return parts.join(" · ");
  }, [
    anySeason,
    season.shortName,
    category,
    timeBucket,
    difficulty,
    gearMode,
    guidance,
    onlyStf,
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

  const pillClass = (active: boolean) =>
    `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-all active:scale-95 ${
      active ? "shadow-xs" : ""
    }`;

  const pillStyle = (active: boolean) => ({
    background: active ? "var(--season-primary)" : "var(--bg-surface-solid)",
    color: active ? "var(--season-ink)" : "var(--text-primary)",
    borderColor: active ? "var(--season-primary)" : "var(--border-strong)",
  });

  return (
    <section
      id="homepage-trip-planner"
      aria-label="Abisko activity search and planner"
      className="surface-card space-y-3.5 p-4"
    >
      {/* Clean Header + Season Scope Toggle */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
          Plan what to do
        </h2>

        <button
          type="button"
          onClick={() => {
            setAnySeason((v) => !v);
            setShowAllResults(false);
          }}
          className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors"
          style={{
            background: anySeason
              ? "var(--bg-surface-elevated)"
              : "var(--season-primary-soft)",
            color: anySeason
              ? "var(--text-secondary)"
              : "var(--season-primary)",
            borderColor: anySeason
              ? "var(--border-strong)"
              : "transparent",
          }}
        >
          {anySeason ? "All seasons" : `${season.shortName} only`}
        </button>
      </div>

      {/* Prominent Search Box */}
      <div className="relative">
        <Search
          strokeWidth={2}
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--season-primary)]"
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
              ? "Search snowshoe, STF, ski, sauna, aurora…"
              : "Search waterfall, STF, orchid, sauna, train…"
          }
          className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] py-2.5 pr-9 pl-10 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--season-primary)] focus:outline-none"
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

      {/* Always-Visible, Clear Filter Panel */}
      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
        {/* 1. Activity Category */}
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
            <Compass
              strokeWidth={1.9}
              className="h-3.5 w-3.5 text-[var(--season-primary)]"
            />
            <span>Activity</span>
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
                  className={pillClass(active)}
                  style={pillStyle(active)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Time / Duration */}
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
            <Clock
              strokeWidth={1.9}
              className="h-3.5 w-3.5 text-[var(--season-primary)]"
            />
            <span>Time</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {TIME_OPTIONS.map((opt) => {
              const active = timeBucket === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTimeBucket(active && opt.id !== "any" ? "any" : opt.id);
                    setShowAllResults(false);
                  }}
                  className={pillClass(active)}
                  style={pillStyle(active)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Difficulty / Effort */}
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
                    setDifficulty(active && opt.id !== "any" ? "any" : opt.id);
                    setShowAllResults(false);
                  }}
                  className={pillClass(active)}
                  style={pillStyle(active)}
                >
                  {opt.dot && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        background: active ? "var(--season-ink)" : opt.dot,
                      }}
                    />
                  )}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Style, Gear & Provider */}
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
                  className={pillClass(active)}
                  style={pillStyle(active)}
                >
                  {g.label}
                </button>
              );
            })}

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
                  className={pillClass(active)}
                  style={pillStyle(active)}
                >
                  {m.label}
                </button>
              );
            })}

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
                className={pillClass(chip.active)}
                style={pillStyle(chip.active)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Summary Bar */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <p className="min-w-0 truncate text-[var(--text-secondary)]">
          <span className="font-bold text-[var(--text-primary)]">
            {matches.length} {matches.length === 1 ? "option" : "options"}
          </span>{" "}
          · {activeBreadcrumb}
        </p>

        {hasActiveSearchOrFilter ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--season-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--season-primary)]"
          >
            <RotateCcw strokeWidth={2} className="h-3 w-3" />
            <span>Reset</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowAllResults((v) => !v)}
            className="shrink-0 text-[11px] font-semibold text-[var(--season-primary)]"
          >
            {showAllResults ? "Hide list" : "Browse all →"}
          </button>
        )}
      </div>

      {/* Live Filtered Results */}
      {(hasActiveSearchOrFilter || showAllResults) && (
        <div className="space-y-2">
          {matches.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                No exact match for all selected filters.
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
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                >
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <>
              {visibleMatches.map((item) => {
                const diffStyle = difficultyBadgeStyle(item.difficulty);
                return (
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
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                            style={{
                              background: diffStyle.bg,
                              color: diffStyle.fg,
                            }}
                          >
                            {item.difficultyLabel}
                          </span>
                          <span className="mono-num inline-flex items-center gap-0.5 rounded-full bg-[var(--bg-surface-solid)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                            <Clock strokeWidth={2} className="h-2.5 w-2.5" />
                            {item.timeLabel}
                          </span>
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
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-secondary)]">
                          {item.operator ?? item.subtitle}
                        </p>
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
                    : `Show all ${matches.length} options`}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
