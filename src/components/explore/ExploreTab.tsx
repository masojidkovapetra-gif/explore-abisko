import { useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Footprints,
  Map,
  MapPin,
  Snowflake,
} from "lucide-react";
import type { ExploreSubTabId, SeasonId } from "@/lib/types";
import { HIKES } from "@/data/hikes";
import { ACTIVITIES, SKI_OPTIONS } from "@/data/skiAndActivities";
import { getSeasonProfile } from "@/lib/seasons";
import { ExploreValleyMap } from "@/components/map/ExploreValleyMap";

interface ExploreTabProps {
  subTab: ExploreSubTabId;
  onChangeSubTab: (sub: ExploreSubTabId) => void;
  activeSeason: SeasonId;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

const SUB_TABS: {
  id: ExploreSubTabId;
  label: string;
  Icon: typeof Footprints;
}[] = [
  { id: "hikes", label: "Hikes", Icon: Footprints },
  { id: "ski", label: "Ski", Icon: Snowflake },
  { id: "activities", label: "Tours", Icon: Compass },
  { id: "map", label: "Map", Icon: Map },
];

export function ExploreTab({
  subTab,
  onChangeSubTab,
  activeSeason,
  savedIds,
  onToggleSave,
}: ExploreTabProps) {
  const [hikeFilter, setHikeFilter] = useState<
    "all" | "short" | "no-car" | "season"
  >("all");
  const [onlySeasonActivities, setOnlySeasonActivities] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedMapPin, setSelectedMapPin] = useState<string>("map-kungsleden");

  const season = getSeasonProfile(activeSeason);

  const filteredHikes = HIKES.filter((h) => {
    if (hikeFilter === "short") return h.under2h;
    if (hikeFilter === "no-car") return h.noCarNeeded;
    if (hikeFilter === "season") return h.seasons.includes(activeSeason);
    return true;
  });

  const filteredActivities = onlySeasonActivities
    ? ACTIVITIES.filter((a) => a.seasons.includes(activeSeason))
    : ACTIVITIES;

  const toggleExpand = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const handleLocateOnMap = (pinId?: string) => {
    if (pinId) setSelectedMapPin(pinId);
    onChangeSubTab("map");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4">
      {/* Minimalist Header & 4-Way Switcher */}
      <section className="surface-card p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Explore Abisko
          </h1>
          <span className="text-xs text-[var(--text-muted)]">
            {season.shortName}
          </span>
        </div>

        <div
          className="mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] p-1"
          role="tablist"
          aria-label="Explore sections"
        >
          {SUB_TABS.map(({ id, label, Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                id={`explore-sub-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeSubTab(id)}
                className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-1 py-2 text-xs font-semibold transition-colors"
                style={{
                  background: active ? "var(--bg-surface-solid)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <Icon
                  strokeWidth={1.8}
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
      </section>

      {/* 1. HIKES & KUNGSLEDEN — Photo-First, Tap to Expand */}
      {subTab === "hikes" && (
        <section className="space-y-3" aria-label="Hikes and Kungsleden">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-0.5">
            {(
              [
                { id: "all", label: `All (${HIKES.length})` },
                { id: "short", label: "Short (< 2h)" },
                { id: "no-car", label: "No Car" },
                { id: "season", label: season.shortName },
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
            const isKungsleden = hike.tag === "Kungsleden";

            return (
              <article key={hike.id} className="surface-card overflow-hidden">
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={hike.image}
                    alt={hike.name}
                    loading="lazy"
                    className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(16,16,14,0.1) 40%, rgba(16,16,14,0.78) 100%)",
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
                      {hike.tag}
                    </span>

                    <button
                      type="button"
                      aria-label={
                        isSaved ? `Unsave ${hike.name}` : `Save ${hike.name}`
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
                      {hike.name}
                    </h2>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(hike.id)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
                >
                  <p className="mono-num truncate text-xs text-[var(--text-secondary)]">
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {hike.distanceKm.split("·")[0].trim()}
                    </strong>{" "}
                    · {hike.duration} · {hike.difficulty}
                  </p>
                  <span className="shrink-0 text-[var(--text-muted)]">
                    {isOpen ? (
                      <ChevronUp strokeWidth={1.8} className="h-4 w-4" />
                    ) : (
                      <ChevronDown strokeWidth={1.8} className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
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

                    <div className="flex items-center gap-2 pt-0.5">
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
        </section>
      )}

      {/* 2. SKI — Photo-First, Tap to Expand */}
      {subTab === "ski" && (
        <section className="space-y-3" aria-label="Skiing">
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
                Daily Avalanche Forecast
              </span>
            </div>
            <span className="font-semibold text-[var(--season-primary)]">
              Check ↗
            </span>
          </a>

          {SKI_OPTIONS.map((ski) => {
            const isOpen = expandedId === ski.id;
            return (
              <article key={ski.id} className="surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleExpand(ski.id)}
                  className="block w-full text-left"
                >
                  <div className="relative h-40 w-full overflow-hidden">
                    <img
                      src={ski.image}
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
                    <span className="absolute top-3 left-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                      {ski.style} · {ski.seasonWindow}
                    </span>
                    <div className="absolute inset-x-4 bottom-3 text-white">
                      <h2 className="text-base font-bold text-white">
                        {ski.name}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
                    <span className="truncate text-[var(--text-secondary)]">
                      {ski.location}
                    </span>
                    <span className="shrink-0 text-[var(--text-muted)]">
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
                        Tip:{" "}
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
        </section>
      )}

      {/* 3. TOURS & ACTIVITIES — Photo-First, Tap to Expand */}
      {subTab === "activities" && (
        <section className="space-y-3" aria-label="Guided tours and activities">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setOnlySeasonActivities((v) => !v)}
              className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
              style={{
                background: onlySeasonActivities
                  ? "var(--season-primary)"
                  : "var(--bg-surface-elevated)",
                color: onlySeasonActivities
                  ? "var(--season-ink)"
                  : "var(--text-secondary)",
              }}
            >
              {onlySeasonActivities ? `${season.shortName} only` : `Filter: ${season.shortName}`}
            </button>
            <span className="mono-num text-[11px] text-[var(--text-muted)]">
              {filteredActivities.length} tours
            </span>
          </div>

          {filteredActivities.map((act) => {
            const isOpen = expandedId === act.id;
            return (
              <article key={act.id} className="surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleExpand(act.id)}
                  className="block w-full text-left"
                >
                  <div className="relative h-40 w-full overflow-hidden">
                    <img
                      src={act.image}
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
                    </div>
                    <div className="absolute inset-x-4 bottom-3 text-white">
                      <h2 className="text-base font-bold text-white">
                        {act.name}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
                    <span className="mono-num truncate font-medium text-[var(--text-secondary)]">
                      {act.priceGuide}
                    </span>
                    <span className="shrink-0 text-[var(--text-muted)]">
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
                        Good to know:{" "}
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

      {/* 4. DETAILED INTERACTIVE VALLEY MAP */}
      {subTab === "map" && (
        <ExploreValleyMap
          selectedPinId={selectedMapPin}
          onSelectPin={setSelectedMapPin}
          defaultLayer="all"
        />
      )}
    </div>
  );
}
