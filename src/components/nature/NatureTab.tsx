import { useState } from "react";
import {
  CheckCircle2,
  Compass,
  Flower2,
  Mountain,
  PawPrint,
  ShieldAlert,
  Waves,
  XCircle,
} from "lucide-react";
import type { SeasonId } from "@/lib/types";
import { getSeasonProfile } from "@/lib/seasons";
import { PARK_RULES } from "@/data/natureAndPlan";
import {
  ARCTIC_ANIMALS,
  ARCTIC_FLORA,
  GEOGRAPHY_TOPICS,
  MOUNTAIN_PEAKS,
  SAMI_EIGHT_SEASONS,
  SAMI_TRADITIONS,
  TORNETRASK_STATS,
  WATER_FEATURES,
  type NatureTopicId,
} from "@/data/natureDeepDive";

interface NatureTabProps {
  activeSeason: SeasonId;
}

const CHAPTERS: {
  id: NatureTopicId;
  label: string;
  Icon: typeof PawPrint;
}[] = [
  { id: "animals", label: "Animals", Icon: PawPrint },
  { id: "flowers", label: "Flowers", Icon: Flower2 },
  { id: "mountains", label: "Mountains", Icon: Mountain },
  { id: "water", label: "Lake & Water", Icon: Waves },
  { id: "sami", label: "Sámi Culture", Icon: Compass },
  { id: "rules", label: "Park Rules", Icon: ShieldAlert },
];

export function NatureTab({ activeSeason }: NatureTabProps) {
  const [topic, setTopic] = useState<NatureTopicId>("animals");
  const [animalFilter, setAnimalFilter] = useState<
    "All" | "Mammals" | "Birds" | "Lake"
  >("All");

  const season = getSeasonProfile(activeSeason);

  const filteredAnimals =
    animalFilter === "All"
      ? ARCTIC_ANIMALS
      : ARCTIC_ANIMALS.filter((a) => a.group === animalFilter);

  return (
    <div className="space-y-4">
      {/* Clean Minimalist Header & Chapter Switcher */}
      <section className="surface-card p-4">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.13em] text-[var(--text-muted)]">
          Field Guide · 68.35° N
        </p>
        <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)]">
          Abisko Nature &amp; Sápmi
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          Wildlife, alpine flora, Scandes geology, Lake Torneträsk &amp; Sámi
          heritage — one chapter at a time.
        </p>

        <div
          className="no-scrollbar mt-3.5 flex gap-1.5 overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="Nature chapters"
        >
          {CHAPTERS.map(({ id, label, Icon }) => {
            const active = topic === id;
            return (
              <button
                key={id}
                id={`nature-topic-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTopic(id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  background: active
                    ? "var(--season-primary)"
                    : "var(--bg-surface-elevated)",
                  color: active ? "var(--season-ink)" : "var(--text-secondary)",
                }}
              >
                <Icon strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. ANIMALS — Dedicated Photo Card for Every Species */}
      {topic === "animals" && (
        <section className="space-y-3" aria-label="Arctic wildlife">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
              {(["All", "Mammals", "Birds", "Lake"] as const).map((g) => {
                const active = animalFilter === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setAnimalFilter(g)}
                    className="shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      background: active
                        ? "var(--season-primary-soft)"
                        : "var(--bg-surface-elevated)",
                      color: active
                        ? "var(--season-primary)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
            <span className="mono-num shrink-0 text-[11px] text-[var(--text-muted)]">
              {filteredAnimals.length} species
            </span>
          </div>

          {filteredAnimals.map((animal) => (
            <article key={animal.id} className="surface-card overflow-hidden">
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={animal.image}
                  alt={`${animal.name} (${animal.swedishName}) in Abisko`}
                  loading="lazy"
                  className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,12,20,0.06) 40%, rgba(6,12,20,0.78) 100%)",
                  }}
                />
                <span className="absolute top-3 left-3 rounded-full bg-black/45 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
                  {animal.group}
                </span>
                <div className="absolute inset-x-4 bottom-3 text-white">
                  <h2 className="text-base font-bold leading-tight text-white">
                    {animal.name}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-white/80">
                    Swedish: {animal.swedishName} · Sámi: {animal.samiName}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 p-4 text-xs">
                <p className="font-medium text-[var(--season-primary)]">
                  {animal.season}
                </p>
                <p className="text-[var(--text-secondary)]">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Where:{" "}
                  </strong>
                  {animal.habitat}
                </p>
                <p className="leading-relaxed text-[var(--text-muted)]">
                  {animal.note}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 2. FLOWERS — Dedicated Photo Card for Every Plant */}
      {topic === "flowers" && (
        <section className="space-y-3" aria-label="Alpine flowers and flora">
          <div className="surface-card p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Abisko&apos;s limestone-rich bedrock makes Mt. Njullá&apos;s{" "}
            <strong className="font-semibold text-[var(--text-primary)]">
              Blomsterbacken
            </strong>{" "}
            one of Scandinavia&apos;s richest alpine gardens. Protected since
            1909 — photograph flowers only; ripe berries are legal to pick.
          </div>

          {ARCTIC_FLORA.map((plant) => (
            <article key={plant.name} className="surface-card overflow-hidden">
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={plant.image}
                  alt={`${plant.name} (${plant.latinName}) in Abisko`}
                  loading="lazy"
                  className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,12,20,0.06) 40%, rgba(6,12,20,0.8) 100%)",
                  }}
                />
                <span className="mono-num absolute top-3 right-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
                  {plant.bloom}
                </span>
                <div className="absolute inset-x-4 bottom-3 text-white">
                  <h2 className="text-base font-bold leading-tight text-white">
                    {plant.name}
                  </h2>
                  <p className="mt-0.5 text-[11px] italic text-white/80">
                    {plant.latinName} · {plant.swedishName}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 p-4 text-xs">
                <p className="text-[var(--text-secondary)]">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Where:{" "}
                  </strong>
                  {plant.where}
                </p>
                <p className="leading-relaxed text-[var(--text-muted)]">
                  {plant.note}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 3. MOUNTAINS & GEOGRAPHY */}
      {topic === "mountains" && (
        <section className="space-y-3.5" aria-label="Mountains and geography">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src={season.heroImage}
                alt={season.heroAlt}
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(6,12,20,0.12) 0%, rgba(6,12,20,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.13em] text-white/80">
                  Scandes Mountains
                </p>
                <h2 className="mt-0.5 text-base font-bold text-white">
                  Key Peaks Around Abisko
                </h2>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] p-4">
              {MOUNTAIN_PEAKS.map((peak) => (
                <div
                  key={peak.name}
                  className="py-3 first:pt-0 last:pb-0 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {peak.name}
                      </span>
                      <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">
                        ({peak.samiName})
                      </span>
                    </div>
                    <span className="mono-num shrink-0 font-semibold text-[var(--season-primary)]">
                      {peak.elevation}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                    {peak.highlight}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="surface-card overflow-hidden">
            <div className="grid grid-cols-2 gap-0.5">
              <div className="relative h-32 overflow-hidden">
                <img
                  src="./images/place-njulla.jpg"
                  alt="Mt. Njullá ridge above Abisko valley"
                  loading="lazy"
                  className="night-media-filter h-full w-full object-cover"
                />
              </div>
              <div className="relative h-32 overflow-hidden">
                <img
                  src="./images/nature-canyon.jpg"
                  alt="Caledonian slate and dolomite marble in Abisko Canyon"
                  loading="lazy"
                  className="night-media-filter h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] p-4">
              {GEOGRAPHY_TOPICS.map((geo) => (
                <div
                  key={geo.title}
                  className="py-3.5 first:pt-0 last:pb-0 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {geo.title}
                    </h3>
                    <span className="mono-num shrink-0 rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-secondary)]">
                      {geo.stat}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                    {geo.summary}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {/* 4. LAKE TORNETRÄSK & HYDROLOGY — Dedicated Photo Card for Every Water Feature */}
      {topic === "water" && (
        <section className="space-y-3" aria-label="Lake Torneträsk and hydrology">
          <div className="surface-card p-3.5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Lake Torneträsk · Duortnosjávri
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-center">
              {TORNETRASK_STATS.map((st) => (
                <div
                  key={st.label}
                  className="surface-elevated rounded-xl px-1.5 py-2"
                >
                  <div className="mono-num text-xs font-bold text-[var(--text-primary)]">
                    {st.value}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {WATER_FEATURES.map((wf) => (
            <article key={wf.name} className="surface-card overflow-hidden">
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src={wf.image}
                  alt={wf.name}
                  loading="lazy"
                  className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,12,20,0.08) 40%, rgba(6,12,20,0.8) 100%)",
                  }}
                />
                <span className="mono-num absolute top-3 right-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
                  {wf.stat}
                </span>
                <div className="absolute inset-x-4 bottom-3 text-white">
                  <h2 className="text-base font-bold leading-tight text-white">
                    {wf.name}
                  </h2>
                  {wf.samiName && (
                    <p className="mt-0.5 text-[11px] text-white/80">
                      Sámi: {wf.samiName}
                    </p>
                  )}
                </div>
              </div>
              <div className="p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                {wf.summary}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 5. SÁMI CULTURE & EIGHT SEASONS */}
      {topic === "sami" && (
        <section className="space-y-3.5" aria-label="Sámi culture">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src="./images/nature-sami.jpg"
                alt="Traditional wooden Sámi goahti hut in snowy mountain birch forest"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(6,12,20,0.12) 0%, rgba(6,12,20,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.13em] text-white/80">
                  Indigenous Heritage · Sápmi
                </p>
                <h2 className="mt-0.5 text-base font-bold text-white">
                  Sámi Culture in Abisko
                </h2>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] p-4">
              {SAMI_TRADITIONS.map((item) => (
                <div
                  key={item.title}
                  className="py-3.5 first:pt-0 last:pb-0 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <span className="mono-num shrink-0 text-[10.5px] font-medium text-[var(--season-primary)]">
                      {item.samiTerm}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="surface-card overflow-hidden">
            <div className="relative h-36 w-full overflow-hidden">
              <img
                src="./images/nature-reindeer.jpg"
                alt="Reindeer migrating across Abisko alpine pastures"
                loading="lazy"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 25%, rgba(6,12,20,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <p className="text-sm font-bold text-white">
                  The Eight Sámi Seasons · Gávcci jagiáiggi
                </p>
                <p className="text-[11px] text-white/80">
                  Guided by light, snow crust &amp; reindeer migration
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2">
              {SAMI_EIGHT_SEASONS.map((s) => (
                <div
                  key={s.sami}
                  className="surface-elevated rounded-2xl p-3 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {s.sami}{" "}
                      <span className="font-normal text-[var(--text-muted)]">
                        · {s.english}
                      </span>
                    </span>
                    <span className="mono-num shrink-0 text-[10.5px] text-[var(--season-primary)]">
                      {s.months}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                    {s.reindeerNote}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="surface-card p-4 text-xs">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Naturum Abisko Visitor Center (Free)
            </h3>
            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
              Right beside STF Turiststation — exhibits on geology, alpine
              flora, wildlife, and Sámi culture, plus trail advice from park
              rangers.
            </p>
          </article>
        </section>
      )}

      {/* 6. NATIONAL PARK RULES */}
      {topic === "rules" && (
        <article className="surface-card overflow-hidden">
          <div className="relative h-36 w-full overflow-hidden">
            <img
              src="./images/place-abisko-park.jpg"
              alt="Abisko National Park birch forest and mountain valley"
              className="night-media-filter h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,12,20,0.15) 0%, rgba(6,12,20,0.82) 100%)",
              }}
            />
            <div className="absolute inset-x-4 bottom-3 text-white">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.13em] text-white/80">
                Protected Since 1909
              </p>
              <h2 className="text-base font-bold text-white">
                Abisko National Park Rules
              </h2>
            </div>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] p-4">
            {PARK_RULES.map((rule) => (
              <div
                key={rule.id}
                className="flex items-start gap-2.5 py-3 first:pt-0 last:pb-0 text-xs"
              >
                {rule.allowed ? (
                  <CheckCircle2
                    strokeWidth={1.75}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-go)]"
                  />
                ) : (
                  <XCircle
                    strokeWidth={1.75}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]"
                  />
                )}
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {rule.title}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                    {rule.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
