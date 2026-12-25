import { useState } from "react";
import {
  BedDouble,
  Bookmark,
  ExternalLink,
  Flame,
  Info,
  ShoppingBasket,
  TrainFront,
  Utensils,
} from "lucide-react";
import type { HubId } from "@/lib/types";
import { EAT_PLACES, STAY_PLACES } from "@/data/stayAndEat";

interface StayEatTabProps {
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

type HubFilter = "all" | Exclude<HubId, "beyond">;
type SectionMode = "both" | "eat" | "stay";

const HUBS: { id: HubFilter; label: string }[] = [
  { id: "all", label: "All Hubs" },
  { id: "turiststation", label: "Turiststation" },
  { id: "ostra", label: "Abisko Östra" },
  { id: "bjorkliden", label: "Björkliden" },
];

export function StayEatTab({ savedIds, onToggleSave }: StayEatTabProps) {
  const [hub, setHub] = useState<HubFilter>("all");
  const [mode, setMode] = useState<SectionMode>("both");

  const filteredEat =
    hub === "all" ? EAT_PLACES : EAT_PLACES.filter((e) => e.hub === hub);
  const filteredStay =
    hub === "all" ? STAY_PLACES : STAY_PLACES.filter((s) => s.hub === hub);

  return (
    <div className="space-y-4">
      {/* Header & Hub Filter */}
      <section className="surface-card p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
          Villages &amp; Dining
        </p>
        <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Where to Stay &amp; Eat
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          Abisko is tiny and spread across two hubs (2 km apart):{" "}
          <strong className="text-[var(--text-primary)]">Turiststation</strong>{" "}
          (STF &amp; trailheads) and{" "}
          <strong className="text-[var(--text-primary)]">Abisko Östra</strong>{" "}
          (village, lodges &amp; supermarket).
        </p>

        {/* Section Mode Toggle */}
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] p-1">
          {(
            [
              { id: "both", label: "All" },
              { id: "eat", label: "Eat & Grocery" },
              { id: "stay", label: "Stay" },
            ] as const
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className="rounded-xl py-1.5 text-xs font-semibold transition-colors"
                style={{
                  background: active ? "var(--bg-surface-solid)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Hub Pills */}
        <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {HUBS.map((h) => {
            const active = hub === h.id;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => setHub(h.id)}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  background: active
                    ? "var(--accent-sky-soft)"
                    : "var(--bg-surface-elevated)",
                  color: active ? "var(--accent-sky)" : "var(--text-secondary)",
                  border: active
                    ? "1px solid var(--accent-sky)"
                    : "1px solid var(--border-subtle)",
                }}
              >
                {h.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Essential Food & Grocery Reality Check */}
      {(mode === "both" || mode === "eat") && (
        <section className="surface-card p-4">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-wait)]" />
            <div className="space-y-1.5 text-xs leading-relaxed">
              <p className="font-bold text-[var(--text-primary)]">
                3 Things Every Visitor Should Know About Food in Abisko
              </p>
              <p className="text-[var(--text-secondary)]">
                • <strong className="text-[var(--text-primary)]">Book dinner early:</strong>{" "}
                Full-service restaurants are few and often book out days/weeks ahead in peak winter.
              </p>
              <p className="text-[var(--text-secondary)]">
                • <strong className="text-[var(--text-primary)]">One supermarket:</strong>{" "}
                Godisfabriken (GF) in Abisko Östra is the only full grocery store (25 min walk from STF).
              </p>
              <p className="text-[var(--text-secondary)]">
                • <strong className="text-[var(--text-primary)]">Wine &amp; spirits:</strong>{" "}
                Sweden&apos;s Systembolaget is in Kiruna (95 km away). Supermarkets only sell beer up to 3.5% ABV.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* WHERE TO EAT & GROCERIES */}
      {(mode === "both" || mode === "eat") && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <Utensils className="h-4 w-4 text-[var(--accent-wait)]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Restaurants, Cafés &amp; Groceries ({filteredEat.length})
            </h2>
          </div>

          {filteredEat.map((place) => {
            const isSaved = savedIds.includes(place.id);
            const badgeStyle =
              place.booking === "Book Ahead"
                ? { bg: "var(--accent-wait-soft)", fg: "var(--accent-wait)" }
                : place.booking === "Self-Catering"
                  ? { bg: "var(--accent-go-soft)", fg: "var(--accent-go)" }
                  : { bg: "var(--accent-sky-soft)", fg: "var(--accent-sky)" };

            return (
              <article key={place.id} className="surface-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{ background: badgeStyle.bg, color: badgeStyle.fg }}
                      >
                        {place.booking}
                      </span>
                      <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                        {place.hubLabel}
                      </span>
                      <span className="text-[10.5px] text-[var(--text-muted)]">
                        {place.kind}
                      </span>
                    </div>
                    <h3 className="mt-1.5 flex items-center gap-1.5 text-base font-bold text-[var(--text-primary)]">
                      {place.kind === "Grocery" && (
                        <ShoppingBasket className="h-4 w-4 text-[var(--accent-go)]" />
                      )}
                      <span>{place.name}</span>
                    </h3>
                    <p className="mono-num mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {place.hoursNote}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={isSaved ? `Unsave ${place.name}` : `Save ${place.name}`}
                    onClick={() => onToggleSave(place.id)}
                    className="shrink-0 rounded-xl p-2 hover:bg-[var(--bg-surface-elevated)]"
                    style={{
                      color: isSaved ? "var(--accent-wait)" : "var(--text-muted)",
                    }}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isSaved ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {place.summary}
                </p>

                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-xs">
                  <p className="text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Note: </strong>
                    {place.mustKnow}
                  </p>
                  <a
                    href={`https://maps.google.com/?q=${place.coordinates.lat},${place.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono-num shrink-0 font-semibold text-[var(--accent-sky)]"
                  >
                    GPS ↗
                  </a>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* WHERE TO STAY */}
      {(mode === "both" || mode === "stay") && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <BedDouble className="h-4 w-4 text-[var(--accent-sky)]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Accommodations ({filteredStay.length})
            </h2>
          </div>

          {filteredStay.map((stay) => {
            const isSaved = savedIds.includes(stay.id);
            return (
              <article key={stay.id} className="surface-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          background: "var(--accent-sky-soft)",
                          color: "var(--accent-sky)",
                        }}
                      >
                        {stay.hubLabel}
                      </span>
                      <span className="mono-num rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-primary)]">
                        {stay.priceTier}
                      </span>
                      <span className="text-[10.5px] text-[var(--text-muted)]">
                        {stay.type}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                      {stay.name}
                    </h3>
                    <p className="mt-0.5 text-xs italic text-[var(--text-secondary)]">
                      {stay.vibe}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={isSaved ? `Unsave ${stay.name}` : `Save ${stay.name}`}
                    onClick={() => onToggleSave(stay.id)}
                    className="shrink-0 rounded-xl p-2 hover:bg-[var(--bg-surface-elevated)]"
                    style={{
                      color: isSaved ? "var(--accent-wait)" : "var(--text-muted)",
                    }}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isSaved ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {stay.summary}
                </p>

                {/* Feature pills */}
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                    <TrainFront className="h-3 w-3 text-[var(--accent-sky)]" />
                    {stay.walkToTrain}
                  </span>
                  {stay.hasKitchen && (
                    <span className="rounded-lg bg-[var(--accent-go-soft)] px-2 py-1 font-medium text-[var(--accent-go)]">
                      Guest Kitchen
                    </span>
                  )}
                  {stay.hasRestaurant && (
                    <span className="rounded-lg bg-[var(--accent-wait-soft)] px-2 py-1 font-medium text-[var(--accent-wait)]">
                      On-site Dining
                    </span>
                  )}
                  {stay.hasSauna && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-secondary)]">
                      <Flame className="h-3 w-3 text-[var(--accent-wait)]" />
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
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--accent-sky)]"
                    >
                      Site
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
