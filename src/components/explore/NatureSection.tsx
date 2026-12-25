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

interface NatureSectionProps {
  activeSeason: SeasonId;
}

export function NatureSection({ activeSeason }: NatureSectionProps) {
  const [topic, setTopic] = useState<NatureTopicId>("animals");
  const [animalFilter, setAnimalFilter] = useState<
    "All" | "Mammals" | "Birds" | "Lake"
  >("All");

  const season = getSeasonProfile(activeSeason);

  const topics: {
    id: NatureTopicId;
    label: string;
    sub: string;
    img: string;
    Icon: typeof PawPrint;
  }[] = [
    {
      id: "animals",
      label: "Animals",
      sub: "9 species",
      img: "./images/nature-wildlife.jpg",
      Icon: PawPrint,
    },
    {
      id: "mountains",
      label: "Mountains",
      sub: "Peaks & Geo",
      img: season.heroImage,
      Icon: Mountain,
    },
    {
      id: "flowers",
      label: "Flowers",
      sub: "400+ flora",
      img: "./images/nature-flowers.jpg",
      Icon: Flower2,
    },
    {
      id: "water",
      label: "Lake & Water",
      sub: "Torneträsk",
      img: "./images/nature-tornetrask.jpg",
      Icon: Waves,
    },
    {
      id: "sami",
      label: "Sámi Culture",
      sub: "8 seasons",
      img: "./images/nature-sami.jpg",
      Icon: Compass,
    },
    {
      id: "rules",
      label: "Park Rules",
      sub: "Est. 1909",
      img: "./images/nature-canyon.jpg",
      Icon: ShieldAlert,
    },
  ];

  const filteredAnimals =
    animalFilter === "All"
      ? ARCTIC_ANIMALS
      : ARCTIC_ANIMALS.filter((a) => a.group === animalFilter);

  return (
    <section
      className="space-y-4"
      aria-label="Abisko Nature & Sámi Culture Visual Guide"
    >
      {/* Visual 3x2 Photographic Chapter Grid */}
      <div
        className="grid grid-cols-3 gap-2"
        role="tablist"
        aria-label="Nature chapters"
      >
        {topics.map(({ id, label, sub, img, Icon }) => {
          const active = topic === id;
          return (
            <button
              key={id}
              id={`nature-topic-${id}`}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTopic(id)}
              className="group relative h-24 overflow-hidden rounded-2xl text-left outline-none transition-all focus-visible:ring-2 focus-visible:ring-[var(--season-primary)]"
              style={{
                border: active
                  ? "2px solid var(--season-primary)"
                  : "1px solid var(--border-subtle)",
              }}
            >
              <img
                src={img}
                alt={label}
                className="night-media-filter h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: active
                    ? "linear-gradient(180deg, rgba(6,12,20,0.18) 0%, rgba(6,12,20,0.82) 100%)"
                    : "linear-gradient(180deg, rgba(6,12,20,0.28) 0%, rgba(6,12,20,0.86) 100%)",
                }}
              />
              <div className="absolute top-2 left-2.5 text-white/90">
                <Icon strokeWidth={1.75} className="h-3.5 w-3.5" />
              </div>
              <div className="absolute inset-x-2.5 bottom-2 text-white">
                <p className="truncate text-[11.5px] font-bold leading-tight">
                  {label}
                </p>
                <p className="truncate text-[9.5px] text-white/75">{sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 1. ANIMALS & WILDLIFE */}
      {topic === "animals" && (
        <div className="space-y-3.5">
          <article className="surface-card overflow-hidden">
            <div className="relative h-52 w-full overflow-hidden">
              <img
                src="./images/nature-wildlife.jpg"
                alt="Wild Arctic moose standing in misty mountain birch forest in Abisko"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.1) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/80">
                  Arctic Fauna · 68.35° N
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Wildlife of Abisko
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  Birch-forest moose, Sámi reindeer &amp; snow-white winter birds
                </p>
              </div>
            </div>

            {/* Visual Wildlife Duo */}
            <div className="grid grid-cols-2 gap-2 px-4 pt-4">
              <figure className="relative h-28 overflow-hidden rounded-2xl">
                <img
                  src="./images/nature-reindeer.jpg"
                  alt="Reindeer herd walking along an Abisko mountain ridge"
                  className="night-media-filter h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 35%, rgba(6,12,20,0.82) 100%)",
                  }}
                />
                <figcaption className="absolute inset-x-2.5 bottom-2 text-white">
                  <span className="block text-[11px] font-semibold">
                    Reindeer · Boazu
                  </span>
                  <span className="block text-[9.5px] text-white/75">
                    Mountain ridges
                  </span>
                </figcaption>
              </figure>

              <figure className="relative h-28 overflow-hidden rounded-2xl">
                <img
                  src="./images/nature-ptarmigan.jpg"
                  alt="Pure white winter willow ptarmigan in snow beside frosted birch"
                  className="night-media-filter h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 35%, rgba(6,12,20,0.82) 100%)",
                  }}
                />
                <figcaption className="absolute inset-x-2.5 bottom-2 text-white">
                  <span className="block text-[11px] font-semibold">
                    Ptarmigan · Dalripa
                  </span>
                  <span className="block text-[9.5px] text-white/75">
                    Snow camouflage
                  </span>
                </figcaption>
              </figure>
            </div>

            <div className="p-4">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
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
                          ? "var(--season-primary)"
                          : "var(--bg-surface-elevated)",
                        color: active
                          ? "var(--season-ink)"
                          : "var(--text-secondary)",
                      }}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                {filteredAnimals.map((animal) => (
                  <div
                    key={animal.id}
                    className="py-3.5 first:pt-2 last:pb-0 text-xs"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {animal.name}
                      </h3>
                      <span className="mono-num shrink-0 text-[10.5px] text-[var(--text-muted)]">
                        {animal.swedishName} · {animal.samiName}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-[var(--season-primary)]">
                      {animal.season}
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Where:{" "}
                      </strong>
                      {animal.habitat}
                    </p>
                    <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                      {animal.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* 2. MOUNTAINS & GEOGRAPHY */}
      {topic === "mountains" && (
        <div className="space-y-3.5">
          <article className="surface-card overflow-hidden">
            <div className="relative h-52 w-full overflow-hidden">
              <img
                src={season.heroImage}
                alt={season.heroAlt}
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.12) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/80">
                  Scandes Mountains &amp; Geography
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Peaks, Glaciers &amp; Rain Shadow
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  400-million-year Caledonian rock &amp; Sweden&apos;s driest valley
                </p>
              </div>
            </div>

            <div className="p-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
                Key Peaks Around Abisko
              </h3>
              <div className="mt-2 divide-y divide-[var(--border-subtle)]">
                {MOUNTAIN_PEAKS.map((peak) => (
                  <div
                    key={peak.name}
                    className="py-3 first:pt-2 last:pb-0 text-xs"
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
            </div>
          </article>

          <article className="surface-card overflow-hidden">
            <div className="relative h-36 w-full overflow-hidden">
              <img
                src="./images/nature-canyon.jpg"
                alt="Layered Caledonian slate and dolomite marble exposed in Abisko Canyon"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 20%, rgba(6,12,20,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <p className="text-xs font-bold">
                  Geology, Permafrost &amp; Microclimate
                </p>
                <p className="text-[11px] text-white/80">
                  Caledonian slate, marble quarry &amp; Stordalen palsa mire
                </p>
              </div>
            </div>

            <div className="p-4">
              <div className="divide-y divide-[var(--border-subtle)]">
                {GEOGRAPHY_TOPICS.map((geo) => (
                  <div
                    key={geo.title}
                    className="py-3.5 first:pt-0 last:pb-0 text-xs"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                        {geo.title}
                      </h4>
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
            </div>
          </article>
        </div>
      )}

      {/* 3. FLOWERS & ARCTIC FLORA */}
      {topic === "flowers" && (
        <div className="space-y-3.5">
          <article className="surface-card overflow-hidden">
            <div className="relative h-52 w-full overflow-hidden">
              <img
                src="./images/nature-flowers.jpg"
                alt="Violet Lapland rhododendron and white mountain avens blooming on rocky Abisko tundra"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.1) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/80">
                  Botanical Jewel · Est. 1909
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Alpine Flowers &amp; Flora
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  Lapland rhododendron, Arctic orchids &amp; cloudberries
                </p>
              </div>
            </div>

            <div className="p-4">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Abisko&apos;s calcium-rich slate and dolomite bedrock turns Mt.
                Njullá&apos;s{" "}
                <strong className="font-semibold text-[var(--text-primary)]">
                  Blomsterbacken (Flower Slope)
                </strong>{" "}
                into one of Scandinavia&apos;s richest alpine gardens. Admire and
                photograph only — never pick flowers inside the National Park.
              </p>

              <figure className="relative mt-3.5 h-36 overflow-hidden rounded-2xl">
                <img
                  src="./images/nature-cloudberry.jpg"
                  alt="Golden Arctic cloudberries and crimson dwarf birch on an Abisko bog"
                  className="night-media-filter h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 35%, rgba(6,12,20,0.84) 100%)",
                  }}
                />
                <figcaption className="absolute inset-x-3.5 bottom-2.5 text-white">
                  <span className="block text-xs font-bold">
                    Cloudberry (Hjortron) &amp; Ruska Dwarf Birch
                  </span>
                  <span className="block text-[10.5px] text-white/80">
                    Ripe berries are legal to pick in August · Scarlet tundra peaks mid-September
                  </span>
                </figcaption>
              </figure>

              <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                {ARCTIC_FLORA.map((plant) => (
                  <div
                    key={plant.name}
                    className="py-3.5 first:pt-2 last:pb-0 text-xs"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {plant.name}
                        </h3>
                        <p className="text-[11px] italic text-[var(--text-muted)]">
                          {plant.latinName} · {plant.swedishName}
                        </p>
                      </div>
                      <span className="mono-num shrink-0 text-[10.5px] font-medium text-[var(--season-primary)]">
                        {plant.bloom}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Where:{" "}
                      </strong>
                      {plant.where}
                    </p>
                    <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                      {plant.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* 4. LAKE TORNETRÄSK & HYDROLOGY */}
      {topic === "water" && (
        <div className="space-y-3.5">
          <article className="surface-card overflow-hidden">
            <div className="relative h-52 w-full overflow-hidden">
              <img
                src="./images/nature-tornetrask.jpg"
                alt="Vast 70-kilometer sapphire expanse of Lake Torneträsk with crystal rocky shoreline"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.1) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/80">
                  Hydrology · Duortnosjávri
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Lake Torneträsk &amp; Glacial Waters
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  Scandinavia&apos;s largest mountain lake — monitored since 1904
                </p>
              </div>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {TORNETRASK_STATS.map((st) => (
                  <div
                    key={st.label}
                    className="surface-elevated rounded-xl px-1.5 py-2.5"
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

              <figure className="relative mt-3.5 h-36 overflow-hidden rounded-2xl">
                <img
                  src="./images/nature-canyon.jpg"
                  alt="Turquoise Abiskojåkka rapids rushing through Abisko Canyon"
                  className="night-media-filter h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 35%, rgba(6,12,20,0.84) 100%)",
                  }}
                />
                <figcaption className="absolute inset-x-3.5 bottom-2.5 text-white">
                  <span className="block text-xs font-bold">
                    Abiskojåkka Canyon &amp; River Delta
                  </span>
                  <span className="block text-[10.5px] text-white/80">
                    20-meter post-glacial gorge feeding clear glacial meltwater into Torneträsk
                  </span>
                </figcaption>
              </figure>

              <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                {WATER_FEATURES.map((wf) => (
                  <div
                    key={wf.name}
                    className="py-3.5 first:pt-2 last:pb-0 text-xs"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {wf.name}
                        </h3>
                        {wf.samiName && (
                          <p className="text-[11px] text-[var(--text-muted)]">
                            Sámi: {wf.samiName}
                          </p>
                        )}
                      </div>
                      <span className="mono-num shrink-0 rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-secondary)]">
                        {wf.stat}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                      {wf.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* 5. SÁMI CULTURE & EIGHT SEASONS */}
      {topic === "sami" && (
        <div className="space-y-3.5">
          <article className="surface-card overflow-hidden">
            <div className="relative h-52 w-full overflow-hidden">
              <img
                src="./images/nature-sami.jpg"
                alt="Traditional wooden Sámi goahti hut nestled in snowy mountain birch forest in Swedish Lapland"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.12) 0%, rgba(8,14,24,0.84) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/80">
                  Indigenous Heritage · Sápmi
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Sámi Culture in Abisko
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  Living reindeer-herding lands of Gabna &amp; Laevas communities
                </p>
              </div>
            </div>

            <div className="p-4">
              <div className="divide-y divide-[var(--border-subtle)]">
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
            </div>
          </article>

          {/* The Eight Sámi Seasons with Reindeer Photo */}
          <article className="surface-card overflow-hidden">
            <div className="relative h-36 w-full overflow-hidden">
              <img
                src="./images/nature-reindeer.jpg"
                alt="Reindeer migrating across Abisko alpine pastures"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 20%, rgba(6,12,20,0.84) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <p className="text-sm font-bold">
                  The Eight Sámi Seasons · Gávcci jagiáiggi
                </p>
                <p className="text-[11px] text-white/80">
                  Guided by light, snow crust &amp; reindeer migration
                </p>
              </div>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
            </div>
          </article>

          {/* Naturum Visitor Center */}
          <article className="surface-card p-4 text-xs">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Visit Naturum Abisko (Free Admission)
            </h3>
            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
              Right beside STF Turiststation — exhibits on Abisko&apos;s geology,
              flora, wildlife, and Sámi heritage, plus free trail maps and ranger
              tips.
            </p>
          </article>
        </div>
      )}

      {/* 6. NATIONAL PARK RULES */}
      {topic === "rules" && (
        <article className="surface-card overflow-hidden">
          <div className="relative h-36 w-full overflow-hidden">
            <img
              src="./images/nature-tornetrask.jpg"
              alt="Pristine rocky shoreline of Lake Torneträsk in Abisko National Park"
              className="night-media-filter h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,12,20,0.18) 0%, rgba(6,12,20,0.84) 100%)",
              }}
            />
            <div className="absolute inset-x-4 bottom-3 text-white">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/80">
                Protected Since 1909
              </p>
              <h2 className="text-base font-bold">
                Abisko National Park Rules
              </h2>
              <p className="text-[11px] text-white/80">
                Stricter than Swedish Allemansrätten to protect tundra &amp; reindeer
              </p>
            </div>
          </div>

          <div className="p-4">
            <div className="divide-y divide-[var(--border-subtle)]">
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
          </div>
        </article>
      )}
    </section>
  );
}
