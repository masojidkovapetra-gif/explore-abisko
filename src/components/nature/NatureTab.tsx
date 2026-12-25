import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Flower2,
  Mountain,
  PawPrint,
  ShieldAlert,
  Sparkles,
  Waves,
  XCircle,
} from "lucide-react";
import type { SeasonId } from "@/lib/types";
import { getSeasonProfile } from "@/lib/seasons";
import { PARK_RULES } from "@/data/natureAndPlan";
import {
  ARCTIC_ANIMALS,
  ARCTIC_FLORA,
  AURORA_NATURE_TOPICS,
  GEOGRAPHY_TOPICS,
  MOUNTAIN_PEAKS,
  SAMI_EIGHT_SEASONS,
  SAMI_TRADITIONS,
  SEASON_FLORA_INTRO,
  SEASON_WATER_INTRO,
  SEASON_WILDLIFE_INTRO,
  TORNETRASK_STATS,
  WATER_FEATURES,
  type ArcticFlower,
  type NatureTopicId,
} from "@/data/natureDeepDive";

interface NatureTabProps {
  activeSeason: SeasonId;
  topic: NatureTopicId;
  onChangeTopic: (topic: NatureTopicId) => void;
}

const CHAPTERS: {
  id: NatureTopicId;
  label: string;
  Icon: typeof PawPrint;
}[] = [
  { id: "animals", label: "Wildlife", Icon: PawPrint },
  { id: "flowers", label: "Flora", Icon: Flower2 },
  { id: "mountains", label: "Geology", Icon: Mountain },
  { id: "water", label: "Waters", Icon: Waves },
  { id: "aurora", label: "Aurora", Icon: Sparkles },
  { id: "sami", label: "Sámi", Icon: Compass },
  { id: "rules", label: "Park Rules", Icon: ShieldAlert },
];

export function NatureTab({
  activeSeason,
  topic,
  onChangeTopic,
}: NatureTabProps) {
  const [animalFilter, setAnimalFilter] = useState<
    "All" | "Mammals" | "Birds" | "Lake"
  >("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showOffSeasonFlora, setShowOffSeasonFlora] = useState(false);

  const season = getSeasonProfile(activeSeason);
  const toggleExpand = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const filteredAnimals =
    animalFilter === "All"
      ? ARCTIC_ANIMALS
      : ARCTIC_ANIMALS.filter((a) => a.group === animalFilter);

  const inSeasonFlora = ARCTIC_FLORA.filter((p) =>
    p.seasons.includes(activeSeason)
  );
  const offSeasonFlora = ARCTIC_FLORA.filter(
    (p) => !p.seasons.includes(activeSeason)
  );

  const renderFloraCard = (plant: ArcticFlower, isDormant = false) => {
    const isOpen = expandedId === plant.id;
    const imgSrc =
      (activeSeason === "winter" || activeSeason === "spring") &&
      plant.winterImage
        ? plant.winterImage
        : plant.image;

    return (
      <article
        key={plant.id}
        className={`surface-card overflow-hidden ${isDormant ? "opacity-80" : ""}`}
      >
        <button
          type="button"
          onClick={() => toggleExpand(plant.id)}
          className="block w-full text-left"
        >
          <div className="relative h-48 w-full overflow-hidden">
            <img
              src={imgSrc}
              alt={plant.name}
              loading="lazy"
              className="night-media-filter animate-photo-reveal h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(16,16,14,0.06) 42%, rgba(16,16,14,0.78) 100%)",
              }}
            />
            <span className="mono-num absolute top-3 right-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
              {plant.bloom}
            </span>
            <div className="absolute inset-x-4 bottom-3 text-white">
              <h2 className="text-base font-bold text-white">{plant.name}</h2>
              <p className="text-[11px] italic text-white/80">
                {plant.latinName} · {plant.swedishName}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
            <span className="truncate font-medium text-[var(--season-primary)]">
              {plant.seasonStatus[activeSeason]}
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
          <div className="space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
            <p className="text-[var(--text-secondary)]">
              <strong className="font-semibold text-[var(--text-primary)]">
                Where:{" "}
              </strong>
              {plant.where}
            </p>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              {plant.note}
            </p>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-4">
      {/* Clean Header & Chapter Pills */}
      <section className="surface-card p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Nature &amp; Sápmi
          </h1>
          <span className="text-xs font-semibold text-[var(--season-primary)]">
            {season.shortName}
          </span>
        </div>

        <div
          className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5"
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
                onClick={() => {
                  onChangeTopic(id);
                  setExpandedId(null);
                  setShowOffSeasonFlora(false);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  background: active
                    ? "var(--season-primary)"
                    : "var(--bg-surface-elevated)",
                  color: active ? "var(--season-ink)" : "var(--text-secondary)",
                }}
              >
                <Icon strokeWidth={1.8} className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. WILDLIFE — Season-Aware, Photo-First */}
      {topic === "animals" && (
        <section className="space-y-3" aria-label="Arctic wildlife">
          <div className="surface-card px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--season-primary)]">
              {season.shortName} wildlife:{" "}
            </strong>
            {SEASON_WILDLIFE_INTRO[activeSeason]}
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-0.5">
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

          {filteredAnimals.map((animal) => {
            const isOpen = expandedId === animal.id;
            return (
              <article key={animal.id} className="surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleExpand(animal.id)}
                  className="block w-full text-left"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={animal.image}
                      alt={animal.name}
                      loading="lazy"
                      className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(16,16,14,0.06) 42%, rgba(16,16,14,0.78) 100%)",
                      }}
                    />
                    <div className="absolute inset-x-4 bottom-3 text-white">
                      <h2 className="text-base font-bold text-white">
                        {animal.name}
                      </h2>
                      <p className="text-[11px] text-white/80">
                        {animal.swedishName} · {animal.samiName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
                    <span className="truncate font-medium text-[var(--season-primary)]">
                      {animal.seasonNote[activeSeason]}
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
                  <div className="space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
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
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* 2. FLORA — Season-Matched (Winter birch/lichen/evergreens vs Summer blooms) */}
      {topic === "flowers" && (
        <section className="space-y-3" aria-label="Arctic flora">
          <div className="surface-card px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--season-primary)]">
              {season.shortName} flora:{" "}
            </strong>
            {SEASON_FLORA_INTRO[activeSeason]}
          </div>

          {inSeasonFlora.map((plant) => renderFloraCard(plant, false))}

          {offSeasonFlora.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowOffSeasonFlora((v) => !v)}
                className="surface-card flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]"
              >
                <span>
                  {activeSeason === "winter"
                    ? `Dormant under snow in Winter (${offSeasonFlora.length} spring/summer blooms)`
                    : `Other seasons in Abisko (${offSeasonFlora.length})`}
                </span>
                {showOffSeasonFlora ? (
                  <ChevronUp strokeWidth={1.8} className="h-4 w-4 text-[var(--text-muted)]" />
                ) : (
                  <ChevronDown strokeWidth={1.8} className="h-4 w-4 text-[var(--text-muted)]" />
                )}
              </button>

              {showOffSeasonFlora && (
                <div className="mt-3 space-y-3">
                  {offSeasonFlora.map((plant) => renderFloraCard(plant, true))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 3. MOUNTAINS, GEOLOGY & GEOMORPHOLOGY */}
      {topic === "mountains" && (
        <section
          className="space-y-3.5"
          aria-label="Mountains, geology, and geomorphology"
        >
          <article className="surface-card overflow-hidden">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src="./images/nature-canyon.jpg"
                alt="Abiskojåkka Canyon slate and dolomite marble"
                loading="lazy"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16,16,14,0.08) 32%, rgba(16,16,14,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="font-display text-lg font-semibold text-white">
                  Geology &amp; Geomorphology
                </h2>
                <p className="text-[11px] text-white/80">
                  400M-year mountain building, glaciers, canyons &amp; permafrost
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-4">
              {GEOGRAPHY_TOPICS.map((geo) => {
                const isOpen = expandedId === geo.title;
                return (
                  <div key={geo.title} className="py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(geo.title)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <span className="mono-num text-[10px] font-semibold uppercase tracking-wider text-[var(--season-primary)]">
                          {geo.stat}
                        </span>
                        <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
                          {geo.title}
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
                      <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">
                        {geo.summary}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          <article className="surface-card overflow-hidden">
            <div className="relative h-40 w-full overflow-hidden">
              <img
                src={season.heroImage}
                alt={season.heroAlt}
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 35%, rgba(16,16,14,0.78) 100%)",
                }}
              />
              <h2 className="absolute inset-x-4 bottom-3 text-base font-bold text-white">
                Peaks Around Abisko
              </h2>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-4">
              {MOUNTAIN_PEAKS.map((peak) => (
                <div key={peak.name} className="py-3 text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {peak.name}{" "}
                      <span className="font-normal text-[var(--text-muted)]">
                        ({peak.samiName})
                      </span>
                    </span>
                    <span className="mono-num shrink-0 font-semibold text-[var(--season-primary)]">
                      {peak.elevation}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {/* 4. WATERS & HYDROLOGY — Season-Aware */}
      {topic === "water" && (
        <section className="space-y-3" aria-label="Waters and hydrology">
          <div className="surface-card px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--season-primary)]">
              {season.shortName} waters:{" "}
            </strong>
            {SEASON_WATER_INTRO[activeSeason]}
          </div>

          <div className="surface-card grid grid-cols-4 gap-1.5 p-3 text-center">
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

          {WATER_FEATURES.map((wf) => {
            const isOpen = expandedId === wf.name;
            return (
              <article key={wf.name} className="surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleExpand(wf.name)}
                  className="block w-full text-left"
                >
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
                          "linear-gradient(180deg, rgba(16,16,14,0.06) 42%, rgba(16,16,14,0.78) 100%)",
                      }}
                    />
                    <span className="mono-num absolute top-3 right-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
                      {wf.stat}
                    </span>
                    <div className="absolute inset-x-4 bottom-3 text-white">
                      <h2 className="text-base font-bold text-white">
                        {wf.name}
                      </h2>
                      {wf.samiName && (
                        <p className="text-[11px] text-white/80">
                          {wf.samiName}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
                    <span className="truncate font-medium text-[var(--season-primary)]">
                      {wf.seasonState[activeSeason]}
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
                  <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {wf.summary}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* 5. NORTHERN LIGHTS — SCIENCE & LEGENDS */}
      {topic === "aurora" && (
        <section
          className="space-y-3"
          aria-label="Northern Lights science and legends"
        >
          <div className="surface-card px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--season-primary)]">
              {season.shortName} sky:{" "}
            </strong>
            {activeSeason === "summer"
              ? "During Midnight Sun (late May – mid-July), aurora still forms 100 km overhead — it's simply hidden by 24-hour daylight until dark nights return in late August."
              : activeSeason === "spring"
                ? "Clear spring nights still bring brilliant aurora through late March — after mid-April, skies stay too bright."
                : activeSeason === "autumn"
                  ? "Dark skies return from late August — autumn offers the rare magic of Northern Lights reflecting on ice-free Lake Torneträsk."
                  : "Peak dark-sky season — Abisko's dry Blue Hole microclimate gives some of the clearest aurora viewing odds on Earth."}
          </div>

          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src="./images/activity-aurora-tour.jpg"
                alt="Northern Lights glowing over Abisko"
                loading="lazy"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16,16,14,0.08) 32%, rgba(16,16,14,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="font-display text-lg font-semibold text-white">
                  Northern Lights — Science &amp; Legends
                </h2>
                <p className="text-[11px] text-white/80">
                  Solar wind physics, Abisko&apos;s Blue Hole &amp; Sámi folklore
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-4">
              {AURORA_NATURE_TOPICS.map((entry) => {
                const isOpen = expandedId === entry.id;
                return (
                  <div key={entry.id} className="py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(entry.id)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--season-primary)]">
                          {entry.tag}
                        </span>
                        <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
                          {entry.title}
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
                      <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">
                        {entry.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {/* 6. SÁMI CULTURE — Highlights Matching Sámi Season(s) */}
      {topic === "sami" && (
        <section className="space-y-3.5" aria-label="Sámi culture">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src="./images/nature-sami.jpg"
                alt="Traditional Sámi goahti"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 35%, rgba(16,16,14,0.8) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="text-base font-bold text-white">
                  Sámi Heritage in Abisko
                </h2>
                <p className="text-[11px] text-white/80">
                  Gabna &amp; Laevas reindeer-herding lands
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-4">
              {SAMI_TRADITIONS.map((item) => {
                const isOpen = expandedId === item.title;
                return (
                  <div key={item.title} className="py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.title)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                      <span className="mono-num shrink-0 text-[11px] text-[var(--season-primary)]">
                        {item.samiTerm}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">
                        {item.summary}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          <article className="surface-card overflow-hidden">
            <div className="relative h-36 w-full overflow-hidden">
              <img
                src="./images/nature-reindeer.jpg"
                alt="Reindeer herd"
                loading="lazy"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 30%, rgba(16,16,14,0.8) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <p className="text-sm font-bold text-white">
                  The Eight Sámi Seasons
                </p>
                <p className="text-[11px] text-white/80">
                  Highlighted for {season.shortName} · tap any to read
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3.5 text-xs">
              {SAMI_EIGHT_SEASONS.map((s) => {
                const matchesSeason = s.seasons.includes(activeSeason);
                const isOpen = expandedId === `sami-${s.sami}`;
                return (
                  <button
                    key={s.sami}
                    type="button"
                    onClick={() => toggleExpand(`sami-${s.sami}`)}
                    className="surface-elevated rounded-2xl p-2.5 text-left transition-colors"
                    style={{
                      border: matchesSeason
                        ? "1.5px solid var(--season-primary)"
                        : "1px solid transparent",
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {s.sami}
                      </p>
                      {matchesSeason && (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase"
                          style={{
                            background: "var(--season-primary-soft)",
                            color: "var(--season-primary)",
                          }}
                        >
                          {season.shortName}
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] text-[var(--text-muted)]">
                      {s.english} · {s.months}
                    </p>
                    {isOpen && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        {s.reindeerNote}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {/* 7. PARK RULES */}
      {topic === "rules" && (
        <article className="surface-card overflow-hidden">
          <div className="relative h-36 w-full overflow-hidden">
            <img
              src="./images/place-abisko-park.jpg"
              alt="Abisko National Park"
              className="night-media-filter h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 30%, rgba(16,16,14,0.8) 100%)",
              }}
            />
            <div className="absolute inset-x-4 bottom-3 text-white">
              <h2 className="text-base font-bold text-white">
                Abisko National Park Rules (Est. 1909)
              </h2>
            </div>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] px-4 py-1">
            {PARK_RULES.map((rule) => (
              <div
                key={rule.id}
                className="flex items-start gap-2.5 py-3 text-xs"
              >
                {rule.allowed ? (
                  <CheckCircle2
                    strokeWidth={1.8}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-go)]"
                  />
                ) : (
                  <XCircle
                    strokeWidth={1.8}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]"
                  />
                )}
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {rule.title}
                  </p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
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
