import { useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  Bookmark,
  Calendar,
  CheckSquare,
  ExternalLink,
  Flame,
  Info,
  PhoneCall,
  ShoppingBasket,
  Sparkles,
  Square,
  TrainFront,
  Utensils,
} from "lucide-react";
import type { GuideSubTabId, HubId, SeasonId } from "@/lib/types";
import { EAT_PLACES, STAY_PLACES } from "@/data/stayAndEat";
import { PACKING_ITEMS, TRANSPORT_OPTIONS } from "@/data/natureAndPlan";
import { SEASONS } from "@/lib/seasons";
import { loadCheckedPacking, saveCheckedPacking } from "@/lib/bookmarks";

interface GuideTabProps {
  subTab: GuideSubTabId;
  onChangeSubTab: (sub: GuideSubTabId) => void;
  activeSeason: SeasonId;
  onSelectSeason: (season: SeasonId) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

type HubFilter = "all" | Exclude<HubId, "beyond">;

const SUB_TABS: {
  id: GuideSubTabId;
  label: string;
  Icon: typeof BedDouble;
}[] = [
  { id: "stay", label: "Stay", Icon: BedDouble },
  { id: "eat", label: "Eat", Icon: Utensils },
  { id: "transport", label: "Train", Icon: TrainFront },
  { id: "seasons", label: "Seasons", Icon: Calendar },
];

const HUBS: { id: HubFilter; label: string }[] = [
  { id: "all", label: "All Hubs" },
  { id: "turiststation", label: "Turiststation" },
  { id: "ostra", label: "Abisko Östra" },
  { id: "bjorkliden", label: "Björkliden" },
];

export function GuideTab({
  subTab,
  onChangeSubTab,
  activeSeason,
  onSelectSeason,
  savedIds,
  onToggleSave,
}: GuideTabProps) {
  const [hub, setHub] = useState<HubFilter>("all");
  const [checkedPacking, setCheckedPacking] = useState<Record<string, boolean>>(
    () => loadCheckedPacking()
  );

  const filteredStay =
    hub === "all" ? STAY_PLACES : STAY_PLACES.filter((s) => s.hub === hub);
  const filteredEat =
    hub === "all" ? EAT_PLACES : EAT_PLACES.filter((e) => e.hub === hub);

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
      {/* Clean Minimalist Header & 4-Way Guide Switcher */}
      <section className="surface-card p-4">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.13em] text-[var(--text-muted)]">
          Practical Essentials
        </p>
        <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)]">
          Visitor Guide
        </h1>

        <div
          className="mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] p-1"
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
      </section>

      {/* 1. WHERE TO STAY — Real Photo for Every Place */}
      {subTab === "stay" && (
        <section className="space-y-3" aria-label="Accommodations">
          {filteredStay.map((stay) => {
            const isSaved = savedIds.includes(stay.id);
            return (
              <article key={stay.id} className="surface-card overflow-hidden">
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={stay.image}
                    alt={stay.name}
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
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-black/48 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
                        {stay.hubLabel}
                      </span>
                      <span className="mono-num rounded-full bg-black/48 px-2 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                        {stay.priceTier}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={
                        isSaved ? `Unsave ${stay.name}` : `Save ${stay.name}`
                      }
                      onClick={() => onToggleSave(stay.id)}
                      className="rounded-full bg-black/45 p-2 text-white backdrop-blur-md transition-colors hover:bg-black/65"
                    >
                      <Bookmark
                        strokeWidth={1.75}
                        className="h-3.5 w-3.5"
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="absolute inset-x-4 bottom-3 text-white">
                    <h2 className="text-base font-bold leading-snug text-white">
                      {stay.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-white/80">
                      {stay.type} · {stay.vibe}
                    </p>
                  </div>
                </div>

                <div className="p-4">
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {stay.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                      <TrainFront
                        strokeWidth={1.75}
                        className="h-3 w-3 text-[var(--season-primary)]"
                      />
                      {stay.walkToTrain}
                    </span>
                    {stay.hasKitchen && (
                      <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                        Guest Kitchen
                      </span>
                    )}
                    {stay.hasRestaurant && (
                      <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                        Dining
                      </span>
                    )}
                    {stay.hasSauna && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                        <Flame strokeWidth={1.75} className="h-3 w-3" />
                        Sauna
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs">
                    <span className="leading-snug text-[var(--text-muted)]">
                      Best for:{" "}
                      <strong className="font-medium text-[var(--text-secondary)]">
                        {stay.bestFor}
                      </strong>
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={`https://maps.google.com/?q=${stay.coordinates.lat},${stay.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-num font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        GPS ↗
                      </a>
                      <a
                        href={stay.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--season-primary)]"
                      >
                        Site
                        <ExternalLink strokeWidth={1.75} className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* 2. WHERE TO EAT & GROCERIES — Real Photo for Every Venue */}
      {subTab === "eat" && (
        <section className="space-y-3" aria-label="Dining and groceries">
          <div className="surface-card p-4">
            <div className="flex items-start gap-2.5">
              <Info
                strokeWidth={1.75}
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
              />
              <div className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                <p className="font-semibold text-[var(--text-primary)]">
                  Food &amp; Grocery Essentials
                </p>
                <p>
                  • <strong className="text-[var(--text-primary)]">Book dinner early</strong>{" "}
                  — Abisko has only a handful of restaurants.
                </p>
                <p>
                  • <strong className="text-[var(--text-primary)]">One supermarket</strong>{" "}
                  — GF Supermarket (Godisfabriken) in Abisko Östra (25 min walk from STF).
                </p>
                <p>
                  • <strong className="text-[var(--text-primary)]">Alcohol</strong>{" "}
                  — Supermarket sells beer ≤ 3.5% and serves as a Systembolaget pickup point (order days ahead online); nearest walk-in store is Kiruna.
                </p>
              </div>
            </div>
          </div>

          {filteredEat.map((place) => {
            const isSaved = savedIds.includes(place.id);
            return (
              <article key={place.id} className="surface-card overflow-hidden">
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={place.image}
                    alt={place.name}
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
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md"
                        style={{
                          background:
                            place.booking === "Book Ahead"
                              ? "rgba(217,119,6,0.88)"
                              : "rgba(0,0,0,0.5)",
                          color: "#ffffff",
                        }}
                      >
                        {place.booking}
                      </span>
                      <span className="rounded-full bg-black/48 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        {place.hubLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label={
                        isSaved ? `Unsave ${place.name}` : `Save ${place.name}`
                      }
                      onClick={() => onToggleSave(place.id)}
                      className="rounded-full bg-black/45 p-2 text-white backdrop-blur-md transition-colors hover:bg-black/65"
                    >
                      <Bookmark
                        strokeWidth={1.75}
                        className="h-3.5 w-3.5"
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="absolute inset-x-4 bottom-3 text-white">
                    <h2 className="flex items-center gap-1.5 text-base font-bold leading-snug text-white">
                      {place.kind === "Grocery" && (
                        <ShoppingBasket
                          strokeWidth={1.75}
                          className="h-4 w-4 shrink-0 text-white"
                        />
                      )}
                      <span>{place.name}</span>
                    </h2>
                    <p className="mt-0.5 text-[11px] text-white/80">
                      {place.kind}
                    </p>
                  </div>
                </div>

                <div className="p-4">
                  <p className="mono-num text-[11px] font-medium text-[var(--text-muted)]">
                    {place.hoursNote}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {place.summary}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-xs">
                    <p className="text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Note:{" "}
                      </strong>
                      {place.mustKnow}
                    </p>
                    <a
                      href={`https://maps.google.com/?q=${place.coordinates.lat},${place.coordinates.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono-num shrink-0 font-semibold text-[var(--season-primary)]"
                    >
                      GPS ↗
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* 3. TRANSPORT & ARRIVAL */}
      {subTab === "transport" && (
        <section className="space-y-3" aria-label="Transport and arrival">
          <div className="surface-card p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle
                strokeWidth={1.75}
                className="h-4 w-4 text-[var(--accent-wait)]"
              />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Abisko Has Two Train Stations (2 km Apart)
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Check your booking before stepping off the train — walking 25 min
              in deep snow with luggage is tough.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="surface-elevated rounded-2xl p-3">
                <p className="font-semibold text-[var(--season-primary)]">
                  Abisko Turiststation
                </p>
                <p className="mt-1 text-[var(--text-secondary)]">
                  STF Lodge &amp; Cabins · Kungsleden portal · Sky Station ·
                  Naturum
                </p>
              </div>
              <div className="surface-elevated rounded-2xl p-3">
                <p className="font-semibold text-[var(--season-primary)]">
                  Abisko Östra
                </p>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Village · Guesthouse · Mountain Lodge · Supermarket · Stornabben
                </p>
              </div>
            </div>
          </div>

          {TRANSPORT_OPTIONS.map((t) => (
            <article key={t.id} className="surface-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--season-primary)]">
                  {t.mode}
                </span>
                <span className="mono-num text-[11px] text-[var(--text-muted)]">
                  {t.frequency}
                </span>
              </div>

              <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                {t.title}
              </h3>
              <p className="mono-num mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {t.duration}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {t.summary}
              </p>

              <div className="mt-2.5 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                <strong className="font-semibold text-[var(--text-primary)]">
                  Tip:{" "}
                </strong>
                {t.bookingTip}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {t.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--season-primary)]"
                  >
                    <span>{link.label}</span>
                    <ExternalLink strokeWidth={1.75} className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 4. SEASONS, PACKING & SAFETY */}
      {subTab === "seasons" && (
        <section className="space-y-3.5" aria-label="Seasons and packing">
          {SEASONS.map((s) => {
            const isActive = s.id === activeSeason;
            return (
              <article
                key={s.id}
                className="surface-card overflow-hidden"
                style={{
                  borderColor: isActive ? "var(--season-primary)" : undefined,
                  borderWidth: isActive ? "1.5px" : undefined,
                }}
              >
                <div className="relative h-40 w-full overflow-hidden">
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
                        "linear-gradient(180deg, rgba(6,12,20,0.16) 0%, rgba(6,12,20,0.85) 100%)",
                    }}
                  />
                  <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mono-num rounded-full bg-black/48 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                        {s.months}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/48 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        <Sparkles strokeWidth={1.75} className="h-2.5 w-2.5" />
                        Aurora: {s.auroraChance}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectSeason(s.id)}
                      className="shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md transition-colors"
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

                  <div className="absolute inset-x-4 bottom-3 text-white">
                    <h2 className="text-base font-bold text-white">{s.name}</h2>
                    <p className="mt-0.5 text-xs text-white/85">{s.tagline}</p>
                  </div>
                </div>

                <div className="p-4 text-xs">
                  <div className="mono-num grid grid-cols-2 gap-2 text-[11px]">
                    <div className="surface-elevated rounded-xl p-2.5">
                      <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                        Typical Temp
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {s.typicalTempC}
                      </span>
                    </div>
                    <div className="surface-elevated rounded-xl p-2.5">
                      <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                        Daylight
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {s.daylight}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1.5 leading-relaxed text-[var(--text-secondary)]">
                    {s.whatToExpect.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--season-primary)]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}

          {/* Offline Packing Checklist */}
          <section className="surface-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Packing Checklist
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Saved offline on your phone
                </p>
              </div>
              <span className="mono-num rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--season-primary)]">
                {packedCount}/{PACKING_ITEMS.length}
              </span>
            </div>

            {(
              ["Always Essential", "Cold & Winter", "Summer & Autumn"] as const
            ).map((group) => (
              <div key={group} className="mt-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
                  {group}
                </h3>
                <div className="mt-2 space-y-1.5">
                  {PACKING_ITEMS.filter((item) => item.group === group).map(
                    (item) => {
                      const done = Boolean(checkedPacking[item.id]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => togglePackItem(item.id)}
                          className="surface-elevated flex w-full items-start gap-2.5 rounded-2xl p-3 text-left transition-opacity"
                          style={{ opacity: done ? 0.6 : 1 }}
                        >
                          {done ? (
                            <CheckSquare
                              strokeWidth={1.75}
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
                            />
                          ) : (
                            <Square
                              strokeWidth={1.75}
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                            />
                          )}
                          <div className="min-w-0 text-xs">
                            <p
                              className={`font-semibold text-[var(--text-primary)] ${
                                done ? "line-through" : ""
                              }`}
                            >
                              {item.label}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                              {item.note}
                            </p>
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            ))}
          </section>

          {/* Arctic Emergency & Ice Safety */}
          <section className="surface-card p-4 text-xs leading-relaxed">
            <div className="flex items-center gap-2">
              <PhoneCall
                strokeWidth={1.75}
                className="h-4 w-4 text-[var(--accent-stop)]"
              />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Arctic Safety &amp; Emergency
              </h2>
            </div>

            <div className="mt-3 space-y-2">
              <div
                className="rounded-2xl p-3"
                style={{ background: "var(--accent-stop-soft)" }}
              >
                <p className="font-semibold text-[var(--text-primary)]">
                  Emergency &amp; Mountain Rescue: 112
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Non-emergency medical advice: <strong>1177</strong>. Share GPS
                  coordinates from the Explore Map if calling from a trail.
                </p>
              </div>
              <div className="surface-elevated rounded-2xl p-3">
                <p className="font-semibold text-[var(--text-primary)]">
                  Lake Torneträsk Ice Safety
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  River currents near the delta keep ice thin even in mid-winter
                  — never step onto lake ice unless local guides confirm it is
                  safe.
                </p>
              </div>
            </div>
          </section>
        </section>
      )}
    </div>
  );
}
