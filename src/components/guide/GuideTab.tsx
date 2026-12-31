import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Backpack,
  BatteryLow,
  Bookmark,
  Bus,
  Car,
  CarTaxiFront,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  CreditCard,
  Droplets,
  ExternalLink,
  Flame,
  HeartPulse,
  Info,
  MapPin,
  Moon,
  PhoneCall,
  Plane,
  Shirt,
  ShoppingBasket,
  Square,
  Ticket,
  TrainFront,
} from "lucide-react";
import type { GuideSubTabId, HubId, SeasonId } from "@/lib/types";
import { EAT_PLACES, STAY_PLACES } from "@/data/stayAndEat";
import {
  GEAR_RENTALS,
  PACKING_ITEMS,
  PRACTICAL_TIPS,
  TRANSPORT_OPTIONS,
  type TransportCategory,
  type TransportRouteId,
} from "@/data/natureAndPlan";
import { SEASONS, getSeasonalPhoto } from "@/lib/seasons";
import { loadCheckedPacking, saveCheckedPacking } from "@/lib/bookmarks";
import {
  CloudberryIcon,
  StfCabinIcon,
  type AbiskoIconComponent,
} from "@/components/icons/AbiskoIcons";
import { TransportRoutePlanner } from "./TransportRoutePlanner";

interface GuideTabProps {
  subTab: GuideSubTabId;
  onChangeSubTab: (sub: GuideSubTabId) => void;
  activeSeason: SeasonId;
  onSelectSeason: (season: SeasonId) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  embedded?: boolean;
  onLocateOnMap?: (pinId?: string) => void;
  focusItemId?: string | null;
}

type HubFilter = "all" | HubId;
type TransportFilter = "all" | TransportCategory;
type RouteFilter = "all" | TransportRouteId;

const SUB_TABS: {
  id: GuideSubTabId;
  label: string;
  Icon: AbiskoIconComponent;
}[] = [
  { id: "stay", label: "Stay", Icon: StfCabinIcon },
  { id: "eat", label: "Eat", Icon: CloudberryIcon },
  { id: "transport", label: "Travel", Icon: TrainFront },
  { id: "seasons", label: "Good to Know", Icon: Backpack },
];

const HUBS: { id: HubFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "turiststation", label: "Turiststation" },
  { id: "ostra", label: "Abisko Östra" },
  { id: "bjorkliden", label: "Björkliden" },
  { id: "beyond", label: "STF Mountain Huts" },
];

const TRANSPORT_FILTERS: { id: TransportFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "train", label: "Trains" },
  { id: "bus", label: "Buses" },
  { id: "taxi", label: "Taxi" },
  { id: "other", label: "Flights & Car" },
];

function getTransportIcon(id: string, category: TransportCategory) {
  if (category === "train") return TrainFront;
  if (category === "bus") return Bus;
  if (category === "taxi") return CarTaxiFront;
  if (id.includes("flight")) return Plane;
  return Car;
}

export function GuideTab({
  subTab,
  onChangeSubTab,
  activeSeason,
  onSelectSeason,
  savedIds,
  onToggleSave,
  embedded = false,
  onLocateOnMap,
  focusItemId,
}: GuideTabProps) {
  const [hub, setHub] = useState<HubFilter>("all");
  const [transportFilter, setTransportFilter] =
    useState<TransportFilter>("all");
  const [routeFilter, setRouteFilter] = useState<RouteFilter>("all");
  const [transportQuery, setTransportQuery] = useState("");
  const [expandedState, setExpandedState] = useState<{
    focusKey: string | null | undefined;
    id: string | null;
  }>({ focusKey: focusItemId, id: focusItemId ?? null });
  const [showFoodTips, setShowFoodTips] = useState(false);
  const [goodToKnowView, setGoodToKnowView] = useState<
    "tips" | "gear" | "pack" | "seasons"
  >("tips");
  const [checkedPacking, setCheckedPacking] = useState<Record<string, boolean>>(
    () => loadCheckedPacking()
  );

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
        .getElementById(`guide-item-${focusItemId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 90);
    return () => clearTimeout(t);
  }, [focusItemId]);

  const toggleExpand = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const filteredStay =
    hub === "all" ? STAY_PLACES : STAY_PLACES.filter((s) => s.hub === hub);
  const filteredEat =
    hub === "all" ? EAT_PLACES : EAT_PLACES.filter((e) => e.hub === hub);

  const normalizedQuery = transportQuery.trim().toLowerCase();
  const filteredTransport = TRANSPORT_OPTIONS.filter((t) => {
    if (transportFilter !== "all" && t.category !== transportFilter) {
      return false;
    }
    if (routeFilter !== "all" && !t.routes.includes(routeFilter)) {
      return false;
    }
    if (normalizedQuery) {
      const hay = `${t.title} ${t.mode} ${t.duration} ${t.summary} ${t.details.join(" ")}`.toLowerCase();
      return hay.includes(normalizedQuery);
    }
    return true;
  });

  const togglePackItem = (id: string) => {
    setCheckedPacking((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveCheckedPacking(next);
      return next;
    });
  };

  const packedCount = PACKING_ITEMS.filter((i) => checkedPacking[i.id]).length;

  return (
    <div className="space-y-4">
      {!embedded ? (
        <section className="surface-card p-4">
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Visitor Guide
          </h1>

          <div
            className="mt-3 grid grid-cols-5 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] p-1"
            role="tablist"
            aria-label="Guide sections"
          >
            {SUB_TABS.map(({ id, label, Icon }) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  id={`guide-sub-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onChangeSubTab(id);
                    setExpandedId(null);
                  }}
                  className="flex flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl px-1 py-1.5 text-[10.5px] font-semibold transition-colors"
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

          {(subTab === "stay" || subTab === "eat") && (
            <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
              {HUBS.map((h) => {
                const active = hub === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHub(h.id)}
                    className="shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      background: active
                        ? "var(--season-primary)"
                        : "var(--bg-surface-elevated)",
                      color: active ? "var(--season-ink)" : "var(--text-secondary)",
                    }}
                  >
                    {h.label}
                  </button>
                );
              })}
            </div>
          )}

          {subTab === "transport" && (
            <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
              {TRANSPORT_FILTERS.map((f) => {
                const active = transportFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setTransportFilter(f.id);
                      setExpandedId(null);
                    }}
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
          )}
        </section>
      ) : (
        <>
          {(subTab === "stay" || subTab === "eat") && (
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-0.5">
              {HUBS.map((h) => {
                const active = hub === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHub(h.id)}
                    className="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors"
                    style={{
                      background: active
                        ? "var(--season-primary)"
                        : "var(--bg-surface-solid)",
                      color: active ? "var(--season-ink)" : "var(--text-secondary)",
                    }}
                  >
                    {h.label}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* 1. STAY — Valley Stays + Backcountry STF Mountain Huts */}
      {subTab === "stay" && (
        <section className="space-y-3" aria-label="Accommodations">
          {(hub === "beyond" || hub === "all") && (
            <div
              className="surface-card flex items-start gap-3 border-l-4 px-3.5 py-3 text-xs"
              style={{ borderLeftColor: "var(--season-primary)" }}
            >
              <StfCabinIcon
                strokeWidth={2}
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
              />
              <p className="leading-relaxed text-[var(--text-secondary)]">
                <strong className="font-bold text-[var(--text-primary)]">
                  STF Mountain Cabins (Fjällstugor):{" "}
                </strong>
                Reached on foot in summer or on touring skis in late-winter/spring
                (no road access). Pre-book beds via STF and never depart without
                proper wilderness gear, map &amp; weather check.
              </p>
            </div>
          )}

          {filteredStay.map((stay) => {
            const isSaved = savedIds.includes(stay.id);
            const isOpen = expandedId === stay.id;
            return (
              <article
                key={stay.id}
                id={`guide-item-${stay.id}`}
                className="surface-card overflow-hidden"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={getSeasonalPhoto(
                      stay.image,
                      activeSeason,
                      stay.seasonalImages
                    )}
                    alt={stay.name}
                    loading="lazy"
                    className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(16,16,14,0.08) 40%, rgba(16,16,14,0.8) 100%)",
                    }}
                  />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md"
                        style={{
                          background: stay.isMountainHut
                            ? "var(--season-primary)"
                            : "rgba(0,0,0,0.5)",
                        }}
                      >
                        {stay.hubLabel}
                      </span>
                      <span className="mono-num rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                        {stay.isMountainHut ? "Fjällstuga" : stay.priceTier}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={
                        isSaved ? `Unsave ${stay.name}` : `Save ${stay.name}`
                      }
                      onClick={() => onToggleSave(stay.id)}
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
                    onClick={() => toggleExpand(stay.id)}
                    className="absolute inset-x-4 bottom-3 text-left text-white"
                  >
                    <h2 className="text-base font-bold text-white">
                      {stay.name}
                    </h2>
                    <p className="text-[11px] text-white/80">{stay.type}</p>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(stay.id)}
                  className="flex w-full items-start justify-between gap-2.5 px-4 py-3 text-left text-xs"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-flex items-start gap-1.5 leading-snug font-medium text-[var(--text-primary)]">
                      {stay.isMountainHut ? (
                        <StfCabinIcon
                          strokeWidth={1.9}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--season-primary)]"
                        />
                      ) : (
                        <TrainFront
                          strokeWidth={1.8}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--season-primary)]"
                        />
                      )}
                      <span>{stay.walkToTrain}</span>
                    </span>
                    {!isOpen && (
                      <p className="leading-relaxed text-[var(--text-secondary)]">
                        {stay.summary}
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
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {stay.summary}
                    </p>
                    {stay.seasonOpen && (
                      <p className="rounded-xl bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Staffed seasons:{" "}
                        </strong>
                        {stay.seasonOpen}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {stay.beds && (
                        <span className="rounded-lg bg-[var(--bg-surface-solid)] px-2 py-1 font-medium text-[var(--text-primary)]">
                          {stay.beds}
                        </span>
                      )}
                      {stay.hasKitchen && (
                        <span className="rounded-lg bg-[var(--bg-surface-solid)] px-2 py-1 text-[var(--text-secondary)]">
                          Kitchen
                        </span>
                      )}
                      {stay.hasRestaurant && (
                        <span className="rounded-lg bg-[var(--bg-surface-solid)] px-2 py-1 text-[var(--text-secondary)]">
                          Dining
                        </span>
                      )}
                      {stay.hasSauna && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-solid)] px-2 py-1 text-[var(--text-secondary)]">
                          <Flame strokeWidth={1.75} className="h-3 w-3" />
                          Sauna
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                      <a
                        href={stay.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1.5 font-semibold text-[var(--season-primary)]"
                      >
                        {stay.isMountainHut ? "STF Booking" : "Website"}
                        <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                      </a>
                      {onLocateOnMap && stay.mapPointId && (
                        <button
                          type="button"
                          onClick={() => onLocateOnMap(stay.mapPointId)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1.5 font-semibold text-[var(--text-primary)]"
                        >
                          <MapPin strokeWidth={1.8} className="h-3 w-3 text-[var(--season-primary)]" />
                          <span>Map</span>
                        </button>
                      )}
                      <a
                        href={`https://maps.google.com/?q=${stay.coordinates.lat},${stay.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-num font-semibold text-[var(--text-secondary)]"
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

      {/* 2. EAT — Photo-First, Full Hours & Description Always Visible */}
      {subTab === "eat" && (
        <section className="space-y-3" aria-label="Dining and groceries">
          <div className="surface-card overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => setShowFoodTips((v) => !v)}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <Info
                  strokeWidth={1.8}
                  className="h-4 w-4 text-[var(--season-primary)]"
                />
                Dining &amp; grocery tips
              </span>
              {showFoodTips ? (
                <ChevronUp strokeWidth={1.8} className="h-4 w-4 text-[var(--text-muted)]" />
              ) : (
                <ChevronDown strokeWidth={1.8} className="h-4 w-4 text-[var(--text-muted)]" />
              )}
            </button>
            {showFoodTips && (
              <div className="space-y-1.5 border-t border-[var(--border-subtle)] px-4 py-3 text-[var(--text-secondary)]">
                <p>• Book dinners early — very few restaurants in Abisko.</p>
                <p>• GF Supermarket (Abisko Östra) is the only full grocery store.</p>
                <p>• Beer ≤ 3.5% in store; order wine/spirits online via Systembolaget pickup.</p>
              </div>
            )}
          </div>

          {filteredEat.map((place) => {
            const isSaved = savedIds.includes(place.id);
            const isOpen = expandedId === place.id;
            return (
              <article
                key={place.id}
                id={`guide-item-${place.id}`}
                className="surface-card overflow-hidden"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={getSeasonalPhoto(
                      place.image,
                      activeSeason,
                      place.seasonalImages
                    )}
                    alt={place.name}
                    loading="lazy"
                    className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(16,16,14,0.08) 40%, rgba(16,16,14,0.8) 100%)",
                    }}
                  />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                        {place.booking}
                      </span>
                      <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        {place.hubLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={
                        isSaved ? `Unsave ${place.name}` : `Save ${place.name}`
                      }
                      onClick={() => onToggleSave(place.id)}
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
                    onClick={() => toggleExpand(place.id)}
                    className="absolute inset-x-4 bottom-3 text-left text-white"
                  >
                    <h2 className="flex items-center gap-1.5 text-base font-bold text-white">
                      {place.kind === "Grocery" && (
                        <ShoppingBasket strokeWidth={1.8} className="h-4 w-4" />
                      )}
                      <span>{place.name}</span>
                    </h2>
                    <p className="text-[11px] text-white/80">{place.kind}</p>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(place.id)}
                  className="flex w-full items-start justify-between gap-2.5 px-4 py-3 text-left text-xs"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="mono-num leading-snug font-medium text-[var(--text-primary)]">
                      {place.hoursNote}
                    </p>
                    {!isOpen && (
                      <p className="leading-relaxed text-[var(--text-secondary)]">
                        {place.summary}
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
                </button>

                {isOpen && (
                  <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {place.summary}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Note:{" "}
                      </strong>
                      {place.mustKnow}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                      {onLocateOnMap && place.mapPointId && (
                        <button
                          type="button"
                          onClick={() => onLocateOnMap(place.mapPointId)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1.5 font-semibold text-[var(--text-primary)]"
                        >
                          <MapPin strokeWidth={1.8} className="h-3 w-3 text-[var(--season-primary)]" />
                          <span>Map</span>
                        </button>
                      )}
                      <a
                        href={`https://maps.google.com/?q=${place.coordinates.lat},${place.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-num inline-block font-semibold text-[var(--season-primary)]"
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

      {/* 3. TRAVEL — First-Timer Orientation, A→B Planner & Direct Ticket Directory */}
      {subTab === "transport" && (
        <section className="space-y-4" aria-label="Trains, buses, and taxi">
          {/* 1. First-Timer Orientation: Abisko has two separate train stops */}
          <div className="surface-card p-3.5">
            <p className="mono-num text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--season-primary)]">
              Good to know first · 2 km apart
            </p>
            <h2 className="mt-0.5 text-[13.5px] font-extrabold text-[var(--text-primary)]">
              Abisko Has Two Train Stops
            </h2>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2.5">
                <p className="text-[11.5px] font-bold text-[var(--season-primary)]">
                  Turiststation (STF)
                </p>
                <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--text-secondary)]">
                  STF · Kungsleden · Sky Station · Canyon
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2.5">
                <p className="text-[11.5px] font-bold text-[var(--season-primary)]">
                  Abisko Östra
                </p>
                <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--text-secondary)]">
                  Village · Lodges · GF Supermarket
                </p>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] text-[var(--text-muted)]">
              No Uber or street taxis in Abisko — always book airport rides &amp; taxis ahead.
            </p>
          </div>

          {/* 2. Interactive A -> B Travel Route Planner */}
          <TransportRoutePlanner activeSeason={activeSeason} />

          {/* 3. Direct Booking Links & Operators */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div>
                <p className="mono-num text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--season-primary)]">
                  Direct booking
                </p>
                <h3 className="font-display text-[19px] leading-tight font-semibold text-[var(--text-primary)]">
                  Operators &amp; Tickets
                </h3>
              </div>
              <span className="mono-num text-[10.5px] font-semibold text-[var(--text-muted)]">
                {filteredTransport.length} services
              </span>
            </div>

            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {TRANSPORT_FILTERS.map((f) => {
                const active = transportFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setTransportFilter(f.id);
                      setExpandedId(null);
                    }}
                    className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors"
                    style={{
                      background: active
                        ? "var(--season-primary)"
                        : "var(--bg-surface-solid)",
                      color: active
                        ? "var(--season-ink)"
                        : "var(--text-secondary)",
                      borderColor: active
                        ? "transparent"
                        : "var(--border-subtle)",
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredTransport.length === 0 && (
            <div className="surface-card p-4 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                No transport options match that filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTransportFilter("all");
                  setRouteFilter("all");
                  setTransportQuery("");
                }}
                className="mt-2 font-semibold text-[var(--season-primary)]"
              >
                Show all transport →
              </button>
            </div>
          )}

          {filteredTransport.map((t) => {
            const isOpen = expandedId === t.id;
            const ModeIcon = getTransportIcon(t.id, t.category);
            return (
              <article
                key={t.id}
                id={`guide-item-${t.id}`}
                className="surface-card overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(t.id)}
                  className="flex w-full items-center justify-between gap-2.5 px-3.5 py-3 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        background: "var(--season-primary-soft)",
                        color: "var(--season-primary)",
                      }}
                    >
                      <ModeIcon strokeWidth={1.9} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-[13px] font-bold text-[var(--text-primary)]">
                        {t.title}
                      </h3>
                      <p className="mono-num mt-0.5 truncate text-[10.5px] text-[var(--text-muted)]">
                        {t.mode} · {t.duration}
                        {t.priceHint ? ` · ${t.priceHint}` : ""}
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp
                      strokeWidth={1.8}
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                    />
                  ) : (
                    <ChevronDown
                      strokeWidth={1.8}
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                    />
                  )}
                </button>

                {/* Direct Booking Bar */}
                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55 px-3.5 py-2 text-xs">
                  <span className="truncate text-[10.5px] text-[var(--text-muted)]">
                    {t.frequency}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {t.phone && (
                      <a
                        href={`tel:${t.phone}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)]"
                      >
                        <PhoneCall strokeWidth={1.8} className="h-3 w-3" />
                        <span>Call</span>
                      </a>
                    )}
                    <a
                      href={t.bookingCta.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                      style={{
                        background: "var(--season-primary)",
                        color: "var(--season-ink)",
                      }}
                    >
                      <Ticket strokeWidth={1.9} className="h-3 w-3" />
                      <span>{t.bookingCta.label}</span>
                      <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                    <p className="leading-relaxed text-[var(--text-secondary)]">
                      {t.summary}
                    </p>

                    {t.details.length > 0 && (
                      <ul className="space-y-1.5 text-[var(--text-secondary)]">
                        {t.details.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--season-primary)]" />
                            <span className="leading-relaxed">{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <p className="rounded-xl bg-[var(--bg-surface-solid)] px-3 py-2 text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--season-primary)]">
                        Local tip:{" "}
                      </strong>
                      {t.bookingTip}
                    </p>

                    {t.links.length > 1 && (
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {t.links.map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1.5 font-semibold text-[var(--season-primary)]"
                          >
                            <span>{link.label}</span>
                            <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* 4. GOOD TO KNOW — Clean 4-tab view (Tips · Gear · Pack · Seasons) */}
      {subTab === "seasons" && (
        <section className="space-y-3" aria-label="Good to know visitor info">
          {/* Crisp 4-segment switcher */}
          <div
            className="grid grid-cols-4 gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-1"
            role="tablist"
            aria-label="Good to know sections"
          >
            {(
              [
                { id: "tips", label: "Tips" },
                { id: "gear", label: "Gear" },
                { id: "pack", label: "Pack" },
                { id: "seasons", label: "Seasons" },
              ] as const
            ).map((tab) => {
              const active = goodToKnowView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setGoodToKnowView(tab.id);
                    setExpandedId(null);
                  }}
                  className="rounded-xl py-2 text-[11.5px] font-bold transition-all active:scale-95"
                  style={{
                    background: active ? "var(--season-primary)" : "transparent",
                    color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* A. TIPS + EMERGENCY */}
          {goodToKnowView === "tips" && (
            <div className="space-y-3">
              <div className="px-0.5">
                <p className="mono-num text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--season-primary)]">
                  Know before you go
                </p>
                <h2 className="font-display mt-0.5 text-[21px] leading-tight font-semibold text-[var(--text-primary)]">
                  Practical Tips
                </h2>
              </div>

              {/* Compact Emergency strip right at top of Tips */}
              <div className="surface-card flex items-center gap-2.5 px-3.5 py-3 text-xs">
                <PhoneCall
                  strokeWidth={2}
                  className="h-4 w-4 shrink-0 text-[var(--accent-stop)]"
                />
                <div className="min-w-0">
                  <p className="font-bold text-[var(--text-primary)]">
                    Emergency &amp; Mountain Rescue: 112
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Medical advice: 1177 · Never walk on unconfirmed lake ice
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {PRACTICAL_TIPS.map((tip) => {
                  const iconMeta: Record<
                    string,
                    { Icon: AbiskoIconComponent; bg: string; fg: string }
                  > = {
                    "tip-cashless": { Icon: CreditCard, bg: "rgba(18,79,124,0.12)", fg: "#124f7c" },
                    "tip-pharmacy": { Icon: HeartPulse, bg: "rgba(185,28,28,0.11)", fg: "#b91c1c" },
                    "tip-batteries": { Icon: BatteryLow, bg: "rgba(194,65,12,0.12)", fg: "#c2410c" },
                    "tip-dryroom": { Icon: Shirt, bg: "rgba(15,118,110,0.12)", fg: "#0f766e" },
                    "tip-river-lake-ice": { Icon: AlertTriangle, bg: "rgba(217,119,6,0.14)", fg: "#b45309" },
                    "tip-mountain-map": { Icon: Compass, bg: "rgba(67,56,202,0.11)", fg: "#4338ca" },
                    "tip-early-dark": { Icon: Moon, bg: "rgba(71,85,105,0.14)", fg: "#334155" },
                    "tip-tapwater": { Icon: Droplets, bg: "rgba(2,132,199,0.12)", fg: "#0369a1" },
                  };
                  const meta = iconMeta[tip.id] ?? {
                    Icon: Info,
                    bg: "color-mix(in srgb, var(--season-primary) 13%, transparent 87%)",
                    fg: "var(--season-primary)",
                  };
                  const TipIcon = meta.Icon;
                  const isSafety = tip.id === "tip-river-lake-ice";

                  return (
                    <article
                      key={tip.id}
                      className="surface-card flex flex-col gap-2 rounded-[18px] p-3.5"
                      style={
                        isSafety
                          ? {
                              borderColor:
                                "color-mix(in srgb, var(--accent-wait) 45%, var(--border-subtle) 55%)",
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                          style={{ background: meta.bg, color: meta.fg }}
                        >
                          <TipIcon strokeWidth={2} className="h-[18px] w-[18px]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span
                            className="mono-num inline-block rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em]"
                            style={{ background: meta.bg, color: meta.fg }}
                          >
                            {tip.tag}
                          </span>
                          <h3 className="mt-1 text-[13.5px] leading-snug font-bold text-[var(--text-primary)]">
                            {tip.title}
                          </h3>
                        </div>
                      </div>
                      <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
                        {tip.detail}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* B. WHERE TO RENT GEAR */}
          {goodToKnowView === "gear" && (
            <article
              id="gear-rental-section"
              className="surface-card overflow-hidden"
            >
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src="./images/eat-fjallboden.jpg"
                  alt="STF Shop Fjällboden outdoor gear rental in Abisko"
                  loading="lazy"
                  className="night-media-filter h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(16,16,14,0.12) 25%, rgba(16,16,14,0.84) 100%)",
                  }}
                />
                <div className="absolute inset-x-4 bottom-3 text-white">
                  <h2 className="font-display text-lg font-semibold text-white">
                    Where to Rent Gear
                  </h2>
                  <p className="text-[11px] text-white/80">
                    Skis, snowshoes, winter suits, boots &amp; tents
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] px-4">
                {GEAR_RENTALS.map((spot) => {
                  const isOpen = expandedId === spot.id;
                  return (
                    <div key={spot.id} className="py-3 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleExpand(spot.id)}
                        className="flex w-full items-center justify-between gap-2 text-left"
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--season-primary)]">
                            {spot.who} · {spot.hub}
                          </span>
                          <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
                            {spot.name}
                          </p>
                        </div>
                        <span className="shrink-0 text-[var(--text-muted)]">
                          {isOpen ? (
                            <ChevronUp strokeWidth={1.8} className="h-4 w-4" />
                          ) : (
                            <ChevronDown strokeWidth={1.8} className="h-4 w-4" />
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="mt-2 space-y-2 leading-relaxed text-[var(--text-secondary)]">
                          <p>
                            <strong className="font-semibold text-[var(--text-primary)]">
                              Available:{" "}
                            </strong>
                            {spot.items}
                          </p>
                          <p>
                            <strong className="font-semibold text-[var(--season-primary)]">
                              Tip:{" "}
                            </strong>
                            {spot.tip}
                          </p>
                          {spot.url && (
                            <a
                              href={spot.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[var(--season-primary)]"
                            >
                              <span>Rental info</span>
                              <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          )}

          {/* C. OFFLINE PACKING CHECKLIST */}
          {goodToKnowView === "pack" && (
            <section className="surface-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Packing Checklist
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Saved offline on your phone
                  </p>
                </div>
                <span className="mono-num rounded-full bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--season-primary)]">
                  {packedCount}/{PACKING_ITEMS.length}
                </span>
              </div>

              <div className="mt-3 space-y-1.5">
                {PACKING_ITEMS.map((item) => {
                  const done = Boolean(checkedPacking[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePackItem(item.id)}
                      className="surface-elevated flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-opacity"
                      style={{ opacity: done ? 0.55 : 1 }}
                    >
                      {done ? (
                        <CheckSquare
                          strokeWidth={1.8}
                          className="h-4 w-4 shrink-0 text-[var(--season-primary)]"
                        />
                      ) : (
                        <Square
                          strokeWidth={1.8}
                          className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                        />
                      )}
                      <span
                        className={`font-medium text-[var(--text-primary)] ${
                          done ? "line-through" : ""
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* D. WHAT TO EXPECT BY SEASON */}
          {goodToKnowView === "seasons" && (
            <div className="space-y-3">
              <div className="px-0.5">
                <p className="mono-num text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--season-primary)]">
                  Year-round guide
                </p>
                <h2 className="font-display mt-0.5 text-[21px] leading-tight font-semibold text-[var(--text-primary)]">
                  What to Expect by Season
                </h2>
              </div>

              {SEASONS.map((s) => {
                const isActive = s.id === activeSeason;
                const isOpen = expandedId === s.id;
                return (
                  <article
                    key={s.id}
                    className="surface-card overflow-hidden"
                    style={{
                      borderColor: isActive ? "var(--season-primary)" : undefined,
                      borderWidth: isActive ? "1.5px" : undefined,
                    }}
                  >
                    <div className="relative h-36 w-full overflow-hidden">
                      <img
                        src={s.heroImage}
                        alt={s.heroAlt}
                        loading="lazy"
                        className="night-media-filter h-full w-full object-cover"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(16,16,14,0.12) 0%, rgba(16,16,14,0.8) 100%)",
                        }}
                      />
                      <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
                        <span className="mono-num rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                          {s.months} · {s.typicalTempC}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectSeason(s.id)}
                          className="rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md"
                          style={{
                            background: isActive
                              ? "var(--season-primary)"
                              : "rgba(255,255,255,0.22)",
                            color: "#ffffff",
                          }}
                        >
                          {isActive ? "Active" : "Preview"}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleExpand(s.id)}
                        className="absolute inset-x-4 bottom-3 text-left text-white"
                      >
                        <h3 className="text-base font-bold text-white">{s.name}</h3>
                        <p className="text-xs text-white/85">{s.tagline}</p>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleExpand(s.id)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-xs text-[var(--text-secondary)]"
                    >
                      <span>
                        {s.daylight} · Aurora: {s.auroraChance}
                      </span>
                      {isOpen ? (
                        <ChevronUp strokeWidth={1.8} className="h-4 w-4 text-[var(--text-muted)]" />
                      ) : (
                        <ChevronDown strokeWidth={1.8} className="h-4 w-4 text-[var(--text-muted)]" />
                      )}
                    </button>

                    {isOpen && (
                      <ul className="space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                        {s.whatToExpect.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--season-primary)]" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
