import { useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Footprints,
  Map,
  MapPin,
  ShieldAlert,
  Snowflake,
  Trees,
  XCircle,
} from "lucide-react";
import type { DoCategory, SeasonId } from "@/lib/types";
import { HIKES } from "@/data/hikes";
import { ACTIVITIES, SKI_OPTIONS } from "@/data/skiAndActivities";
import { PARK_RULES, WILDLIFE } from "@/data/natureAndPlan";
import { getSeasonProfile } from "@/lib/seasons";
import { ExploreValleyMap } from "@/components/map/ExploreValleyMap";

interface DoTabProps {
  activeCategory: DoCategory;
  onChangeCategory: (cat: DoCategory) => void;
  activeSeason: SeasonId;
  showMap: boolean;
  onToggleMap: (show: boolean) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

const CATEGORIES: { id: DoCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "hikes", label: "Hikes & Lakes" },
  { id: "ski", label: "Ski & Snow" },
  { id: "activities", label: "Activities" },
  { id: "nature", label: "Nature & Rules" },
];

export function DoTab({
  activeCategory,
  onChangeCategory,
  activeSeason,
  showMap,
  onToggleMap,
  savedIds,
  onToggleSave,
}: DoTabProps) {
  const [onlySeasonMatch, setOnlySeasonMatch] = useState(false);
  const [onlyShort, setOnlyShort] = useState(false);
  const [onlyNoCar, setOnlyNoCar] = useState(false);
  const [expandedHikeId, setExpandedHikeId] = useState<string | null>("stornabben");
  const [selectedMapPin, setSelectedMapPin] = useState<string>("map-stornabben");

  const season = getSeasonProfile(activeSeason);

  const filteredHikes = HIKES.filter((h) => {
    if (onlySeasonMatch && !h.seasons.includes(activeSeason)) return false;
    if (onlyShort && !h.under2h) return false;
    if (onlyNoCar && !h.noCarNeeded) return false;
    return true;
  });

  const filteredActivities = ACTIVITIES.filter((a) => {
    if (onlySeasonMatch && !a.seasons.includes(activeSeason)) return false;
    if (onlyNoCar && !a.noCarNeeded) return false;
    return true;
  });

  const filteredSki = SKI_OPTIONS.filter((s) => {
    if (onlySeasonMatch && !s.seasons.includes(activeSeason)) return false;
    return true;
  });

  const showHikes = activeCategory === "all" || activeCategory === "hikes";
  const showSki = activeCategory === "all" || activeCategory === "ski";
  const showActivities = activeCategory === "all" || activeCategory === "activities";
  const showNature = activeCategory === "all" || activeCategory === "nature";

  const handleLocateOnMap = (pinId?: string) => {
    if (pinId) setSelectedMapPin(pinId);
    onToggleMap(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4">
      {/* Seasonal Photographic Header & Category Switcher */}
      <section className="surface-card overflow-hidden">
        <div className="relative h-32 w-full overflow-hidden">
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
                "linear-gradient(180deg, rgba(6,13,24,0.22) 0%, var(--season-scrim) 100%)",
            }}
          />
          <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-2 text-white">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.13em] text-white/80">
                Outdoors · {season.name} ({season.months})
              </p>
              <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-white">
                Hikes, Ski &amp; Arctic Nature
              </h1>
            </div>
            <button
              type="button"
              id="do-toggle-map"
              onClick={() => onToggleMap(!showMap)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/25 bg-black/45 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/60"
            >
              <Map className="h-3.5 w-3.5" />
              <span>{showMap ? "Hide Map" : "Map"}</span>
            </button>
          </div>
        </div>

        <div className="p-4 pt-3">
          {/* Main Categories */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`do-cat-${cat.id}`}
                  type="button"
                  onClick={() => onChangeCategory(cat.id)}
                  className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all"
                  style={{
                    background: active
                      ? "var(--season-primary)"
                      : "var(--bg-surface-elevated)",
                    color: active ? "#ffffff" : "var(--text-secondary)",
                    border: active
                      ? "1px solid var(--season-primary)"
                      : "1px solid var(--border-subtle)",
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Smart Filters */}
          {activeCategory !== "nature" && (
            <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => setOnlySeasonMatch((v) => !v)}
                className="shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-medium transition-colors"
                style={{
                  background: onlySeasonMatch
                    ? "var(--season-primary-soft)"
                    : "var(--bg-surface-subtle)",
                  color: onlySeasonMatch
                    ? "var(--season-primary)"
                    : "var(--text-secondary)",
                }}
              >
                Best in {season.shortName}
              </button>
              {showHikes && (
                <button
                  type="button"
                  onClick={() => setOnlyShort((v) => !v)}
                  className="shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    background: onlyShort
                      ? "var(--season-primary-soft)"
                      : "var(--bg-surface-subtle)",
                    color: onlyShort
                      ? "var(--season-primary)"
                      : "var(--text-secondary)",
                  }}
                >
                  Small Hikes (&lt; 2h)
                </button>
              )}
              <button
                type="button"
                onClick={() => setOnlyNoCar((v) => !v)}
                className="shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-medium transition-colors"
                style={{
                  background: onlyNoCar
                    ? "var(--season-primary-soft)"
                    : "var(--bg-surface-subtle)",
                  color: onlyNoCar
                    ? "var(--season-primary)"
                    : "var(--text-secondary)",
                }}
              >
                No Car Needed
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Optional Unified Offline Valley Map */}
      {showMap && (
        <ExploreValleyMap
          selectedPinId={selectedMapPin}
          onSelectPin={setSelectedMapPin}
          defaultLayer={activeCategory === "hikes" ? "trails" : "all"}
        />
      )}

      {/* HIKES & SMALL LAKES */}
      {showHikes && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Footprints className="h-4 w-4 text-[var(--accent-go)]" />
              <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
                Hikes &amp; Local Lakes ({filteredHikes.length})
              </h2>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              Tap a trail for tips
            </span>
          </div>

          {filteredHikes.map((hike) => {
            const isOpen = expandedHikeId === hike.id;
            const isSaved = savedIds.includes(hike.id);
            const inSeason = hike.seasons.includes(activeSeason);

            return (
              <article key={hike.id} className="surface-card overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedHikeId(isOpen ? null : hike.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{
                            background:
                              hike.tag === "Small Hike & Lake"
                                ? "var(--accent-go-soft)"
                                : "var(--accent-sky-soft)",
                            color:
                              hike.tag === "Small Hike & Lake"
                                ? "var(--accent-go)"
                                : "var(--accent-sky)",
                          }}
                        >
                          {hike.tag}
                        </span>
                        {!inSeason && (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              background: "var(--accent-wait-soft)",
                              color: "var(--accent-wait)",
                            }}
                          >
                            Summer/Autumn Best
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                        {hike.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {hike.subtitle}
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={isSaved ? `Unsave ${hike.name}` : `Save ${hike.name}`}
                        onClick={() => onToggleSave(hike.id)}
                        className="rounded-xl p-2 transition-colors hover:bg-[var(--bg-surface-elevated)]"
                        style={{
                          color: isSaved
                            ? "var(--accent-wait)"
                            : "var(--text-muted)",
                        }}
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={isSaved ? "currentColor" : "none"}
                        />
                      </button>
                      <button
                        type="button"
                        aria-label={isOpen ? "Collapse details" : "Expand details"}
                        onClick={() => setExpandedHikeId(isOpen ? null : hike.id)}
                        className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)]"
                      >
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Quick stats bar */}
                  <div className="mono-num mt-3 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 font-medium text-[var(--text-primary)]">
                      {hike.distanceKm}
                    </span>
                    <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                      {hike.duration}
                    </span>
                    <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                      {hike.difficulty}
                    </span>
                    <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                      +{hike.elevationGainM} m
                    </span>
                  </div>
                </div>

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
                        <strong className="text-[var(--text-primary)]">Start: </strong>
                        {hike.trailhead}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">
                          Winter / Conditions:{" "}
                        </strong>
                        {hike.winterNote}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        <strong className="text-[var(--accent-go)]">Local Tip: </strong>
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
                          <MapPin className="h-3.5 w-3.5 text-[var(--accent-go)]" />
                          Show on Map
                        </button>
                      )}
                      <a
                        href={`https://maps.google.com/?q=${hike.coordinates.lat},${hike.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] font-semibold text-[var(--accent-sky)]"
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

      {/* SKI & SNOW */}
      {showSki && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <Snowflake className="h-4 w-4 text-[var(--accent-sky)]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Skiing &amp; Snow ({filteredSki.length})
            </h2>
          </div>

          {/* Avalanche Forecast Card */}
          <div className="surface-card flex items-start justify-between gap-3 p-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-wait)]" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold text-[var(--text-primary)]">
                  Backcountry &amp; Nuolja Avalanche Check
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Always read the daily Swedish EPA avalanche forecast for the
                  Abisko / Riksgränsen mountains before heading off-piste.
                </p>
              </div>
            </div>
            <a
              href="https://www.lavinprognoser.se/en/"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--accent-sky)]"
            >
              Forecast ↗
            </a>
          </div>

          {filteredSki.map((ski) => (
            <article key={ski.id} className="surface-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        background: "var(--accent-sky-soft)",
                        color: "var(--accent-sky)",
                      }}
                    >
                      {ski.style}
                    </span>
                    <span className="mono-num text-[11px] text-[var(--text-muted)]">
                      {ski.seasonWindow}
                    </span>
                    {ski.avalancheGear && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          background: "var(--accent-stop-soft)",
                          color: "var(--accent-stop)",
                        }}
                      >
                        Avalanche Gear Required
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                    {ski.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {ski.location} · {ski.distanceFromAbisko}
                  </p>
                </div>
                {ski.link && (
                  <a
                    href={ski.link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-2 text-[var(--accent-sky)]"
                    aria-label={ski.link.label}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {ski.summary}
              </p>
              <p className="mt-2 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Tip: </strong>
                {ski.tip}
              </p>
            </article>
          ))}
        </section>
      )}

      {/* GUIDED & SEASONAL ACTIVITIES */}
      {showActivities && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <Compass className="h-4 w-4 text-[var(--accent-wait)]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Arctic Activities ({filteredActivities.length})
            </h2>
          </div>

          {filteredActivities.map((act) => (
            <article key={act.id} className="surface-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      background: "var(--bg-surface-elevated)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {act.category} · {act.duration}
                  </span>
                  {act.bookAhead && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        background: "var(--accent-wait-soft)",
                        color: "var(--accent-wait)",
                      }}
                    >
                      Book Ahead
                    </span>
                  )}
                </div>
                <span className="mono-num text-[11px] font-semibold text-[var(--text-muted)]">
                  {act.priceGuide}
                </span>
              </div>

              <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                {act.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {act.summary}
              </p>
              <p className="mt-2 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--accent-go)]">Good to know: </strong>
                {act.insiderTip}
              </p>
            </article>
          ))}
        </section>
      )}

      {/* NATURE, WILDLIFE & NATIONAL PARK RULES */}
      {showNature && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Trees className="h-4 w-4 text-[var(--accent-go)]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Abisko National Park &amp; Wildlife
            </h2>
          </div>

          {/* Strict Park Rules */}
          <div className="surface-card p-4">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]" />
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  National Park Rules (Stricter than Allemansrätten)
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Founded in 1909, Abisko National Park protects fragile Arctic
                  tundra and Sámi reindeer grazing land.
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2">
              {PARK_RULES.map((rule) => (
                <div
                  key={rule.id}
                  className="surface-elevated flex items-start gap-2.5 rounded-2xl p-3"
                >
                  {rule.allowed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-go)]" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]" />
                  )}
                  <div className="text-xs">
                    <p className="font-bold text-[var(--text-primary)]">
                      {rule.title}
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                      {rule.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Wildlife Guide */}
          <div className="surface-card p-4">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Arctic Wildlife &amp; Sámi Heritage
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Abisko lies within Sápmi, the traditional grazing homeland of the
              Gabna and Laevas Sámi villages. Stop by{" "}
              <strong className="text-[var(--text-primary)]">Naturum Abisko</strong>{" "}
              (free visitor center next to STF) for geology, flora, and Sámi exhibits.
            </p>

            <div className="mt-3 space-y-2">
              {WILDLIFE.map((sp) => (
                <div
                  key={sp.name}
                  className="surface-elevated rounded-2xl p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--text-primary)]">
                      {sp.name}{" "}
                      <span className="font-normal text-[var(--text-muted)]">
                        ({sp.localName})
                      </span>
                    </span>
                    <span className="mono-num text-[10.5px] text-[var(--accent-sky)]">
                      {sp.bestSeason}
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    <strong>Where:</strong> {sp.where}
                  </p>
                  <p className="mt-0.5 text-[var(--text-muted)]">{sp.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
