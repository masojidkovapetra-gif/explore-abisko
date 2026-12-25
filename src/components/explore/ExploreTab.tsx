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
  { id: "activities", label: "Activities", Icon: Compass },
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
  const [expandedHikeId, setExpandedHikeId] = useState<string | null>(
    "kungsleden-abiskojaure"
  );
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

  const handleLocateOnMap = (pinId?: string) => {
    if (pinId) setSelectedMapPin(pinId);
    onChangeSubTab("map");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4">
      {/* Minimalist Header & Clean 4-Way Segmented Switcher */}
      <section className="surface-card p-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.13em] text-[var(--text-muted)]">
              Outdoors · {season.shortName}
            </p>
            <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)]">
              Explore Abisko
            </h1>
          </div>
          <span className="mono-num text-[11px] text-[var(--text-muted)]">
            {season.months}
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
                className="flex items-center justify-center gap-1 whitespace-nowrap rounded-xl px-1 py-2 text-xs font-semibold transition-colors"
                style={{
                  background: active ? "var(--bg-surface-solid)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <Icon
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5 shrink-0"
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

      {/* 1. HIKES, KUNGSLEDEN & LAKES — Every Place Has Its Own Photo */}
      {subTab === "hikes" && (
        <section className="space-y-3" aria-label="Hikes and Kungsleden">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-0.5">
            {(
              [
                { id: "all", label: `All (${HIKES.length})` },
                { id: "short", label: "Small Hikes (< 2h)" },
                { id: "no-car", label: "No Car" },
                { id: "season", label: `Best in ${season.shortName}` },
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
            const isOpen = expandedHikeId === hike.id;
            const isSaved = savedIds.includes(hike.id);
            const inSeason = hike.seasons.includes(activeSeason);
            const isKungsleden = hike.tag === "Kungsleden";

            return (
              <article key={hike.id} className="surface-card overflow-hidden">
                {/* Real Place Photograph */}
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
                        "linear-gradient(180deg, rgba(6,12,20,0.12) 35%, rgba(6,12,20,0.84) 100%)",
                    }}
                  />

                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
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
                      {!inSeason && (
                        <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-md">
                          Summer / Autumn
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label={
                        isSaved ? `Unsave ${hike.name}` : `Save ${hike.name}`
                      }
                      onClick={() => onToggleSave(hike.id)}
                      className="rounded-full bg-black/45 p-2 text-white backdrop-blur-md transition-colors hover:bg-black/65"
                    >
                      <Bookmark
                        strokeWidth={1.75}
                        className="h-3.5 w-3.5"
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedHikeId(isOpen ? null : hike.id)}
                    className="absolute inset-x-4 bottom-3 text-left text-white"
                  >
                    <h2 className="text-base font-bold leading-snug text-white">
                      {hike.name}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-xs text-white/85">
                      {hike.subtitle}
                    </p>
                  </button>
                </div>

                {/* Clean Stats Row & Expand Trigger */}
                <button
                  type="button"
                  onClick={() => setExpandedHikeId(isOpen ? null : hike.id)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
                >
                  <div className="mono-num flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-0.5 font-medium text-[var(--text-primary)]">
                      {hike.distanceKm}
                    </span>
                    <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[var(--text-secondary)]">
                      {hike.duration}
                    </span>
                    <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[var(--text-secondary)]">
                      {hike.difficulty}
                    </span>
                  </div>
                  <span className="shrink-0 text-[var(--text-muted)]">
                    {isOpen ? (
                      <ChevronUp strokeWidth={1.75} className="h-4 w-4" />
                    ) : (
                      <ChevronDown strokeWidth={1.75} className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {hike.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {hike.highlights.map((hl) => (
                        <span
                          key={hl}
                          className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
                        >
                          {hl}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-3">
                      <p className="text-[var(--text-secondary)]">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Start:{" "}
                        </strong>
                        {hike.trailhead}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Conditions:{" "}
                        </strong>
                        {hike.winterNote}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        <strong className="font-semibold text-[var(--season-primary)]">
                          Local Tip:{" "}
                        </strong>
                        {hike.localTip}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      {hike.mapPointId && (
                        <button
                          type="button"
                          onClick={() => handleLocateOnMap(hike.mapPointId)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] font-semibold text-[var(--text-primary)]"
                        >
                          <MapPin
                            strokeWidth={1.75}
                            className="h-3.5 w-3.5 text-[var(--season-primary)]"
                          />
                          Show on Map
                        </button>
                      )}
                      <a
                        href={`https://maps.google.com/?q=${hike.coordinates.lat},${hike.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] font-semibold text-[var(--season-primary)]"
                      >
                        Open GPS ↗
                      </a>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* 2. SKI & SNOW — Dedicated Photo Card for Every Ski Area */}
      {subTab === "ski" && (
        <section className="space-y-3" aria-label="Skiing and snow">
          <div className="surface-card flex items-start justify-between gap-3 p-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                strokeWidth={1.75}
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-wait)]"
              />
              <div className="text-xs leading-relaxed">
                <p className="font-semibold text-[var(--text-primary)]">
                  Daily Avalanche Forecast
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Check the Swedish EPA forecast for Abisko &amp; Riksgränsen
                  before heading off-piste.
                </p>
              </div>
            </div>
            <a
              href="https://www.lavinprognoser.se/en/"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--season-primary)]"
            >
              Forecast ↗
            </a>
          </div>

          {SKI_OPTIONS.map((ski) => (
            <article key={ski.id} className="surface-card overflow-hidden">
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
                      "linear-gradient(180deg, rgba(6,12,20,0.12) 35%, rgba(6,12,20,0.84) 100%)",
                  }}
                />
                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-black/48 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
                    {ski.style} · {ski.seasonWindow}
                  </span>
                  {ski.avalancheGear && (
                    <span className="rounded-full bg-[var(--accent-stop)]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                      Avalanche Gear
                    </span>
                  )}
                </div>
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2 text-white">
                  <div>
                    <h2 className="text-base font-bold leading-snug text-white">
                      {ski.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-white/80">
                      {ski.location} · {ski.distanceFromAbisko}
                    </p>
                  </div>
                  {ski.link && (
                    <a
                      href={ski.link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-full bg-black/45 p-2 text-white backdrop-blur-md hover:bg-black/65"
                      aria-label={ski.link.label}
                    >
                      <ExternalLink strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="space-y-2 p-4 text-xs">
                <p className="leading-relaxed text-[var(--text-secondary)]">
                  {ski.summary}
                </p>
                <p className="rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-[var(--text-secondary)]">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Tip:{" "}
                  </strong>
                  {ski.tip}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 3. GUIDED & SEASONAL ACTIVITIES — Real Photo for Every Tour */}
      {subTab === "activities" && (
        <section className="space-y-3" aria-label="Arctic activities">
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
              {onlySeasonActivities
                ? `Showing ${season.shortName} only`
                : `Filter for ${season.shortName}`}
            </button>
            <span className="mono-num text-[11px] text-[var(--text-muted)]">
              {filteredActivities.length} experiences
            </span>
          </div>

          {filteredActivities.map((act) => (
            <article key={act.id} className="surface-card overflow-hidden">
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
                      "linear-gradient(180deg, rgba(6,12,20,0.12) 35%, rgba(6,12,20,0.84) 100%)",
                  }}
                />
                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                      {act.category} · {act.duration}
                    </span>
                    {act.bookAhead && (
                      <span className="rounded-full bg-amber-600/90 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                        Book Ahead
                      </span>
                    )}
                  </div>
                  {act.bookingUrl && (
                    <a
                      href={act.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-full bg-black/48 p-2 text-white backdrop-blur-md transition-colors hover:bg-black/70"
                      aria-label={`More info about ${act.name}`}
                    >
                      <ExternalLink strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="absolute inset-x-4 bottom-3 text-white">
                  <h2 className="text-base font-bold leading-snug text-white">
                    {act.name}
                  </h2>
                  {act.provider && (
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-white/80">
                      {act.provider}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="mono-num font-semibold text-[var(--season-primary)]">
                    {act.priceGuide}
                  </span>
                  {act.bookingUrl && (
                    <a
                      href={act.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <span>Details</span>
                      <ExternalLink strokeWidth={1.75} className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">
                  {act.summary}
                </p>
                <p className="mt-2.5 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-[var(--text-secondary)]">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Good to know:{" "}
                  </strong>
                  {act.insiderTip}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 4. OFFLINE VALLEY MAP */}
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
