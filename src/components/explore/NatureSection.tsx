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

const TOPICS: {
  id: NatureTopicId;
  label: string;
  Icon: typeof PawPrint;
}[] = [
  { id: "animals", label: "Animals", Icon: PawPrint },
  { id: "mountains", label: "Mountains & Geo", Icon: Mountain },
  { id: "flowers", label: "Flowers", Icon: Flower2 },
  { id: "water", label: "Lake & Water", Icon: Waves },
  { id: "sami", label: "Sámi Culture", Icon: Compass },
  { id: "rules", label: "Park Rules", Icon: ShieldAlert },
];

export function NatureSection({ activeSeason }: NatureSectionProps) {
  const [topic, setTopic] = useState<NatureTopicId>("animals");
  const [animalFilter, setAnimalFilter] = useState<"All" | "Mammals" | "Birds" | "Lake">("All");

  const season = getSeasonProfile(activeSeason);
  const filteredAnimals =
    animalFilter === "All"
      ? ARCTIC_ANIMALS
      : ARCTIC_ANIMALS.filter((a) => a.group === animalFilter);

  return (
    <section className="space-y-3.5" aria-label="Abisko Nature & Sámi Culture Guide">
      {/* Clean 6-Topic Sub-Navigator */}
      <div className="surface-card p-3">
        <div
          className="no-scrollbar flex gap-1.5 overflow-x-auto"
          role="tablist"
          aria-label="Nature topics"
        >
          {TOPICS.map(({ id, label, Icon }) => {
            const active = topic === id;
            return (
              <button
                key={id}
                id={`nature-topic-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTopic(id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all"
                style={{
                  background: active
                    ? "var(--season-primary-soft)"
                    : "var(--bg-surface-elevated)",
                  color: active
                    ? "var(--season-primary)"
                    : "var(--text-secondary)",
                }}
              >
                <Icon strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. ANIMALS & WILDLIFE */}
      {topic === "animals" && (
        <div className="space-y-3">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src="./images/nature-wildlife.jpg"
                alt="Wild Arctic moose standing in misty mountain birch forest in Abisko"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.12) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/75">
                  Arctic Fauna · 68.35° N
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Wildlife of Abisko
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  From browsing birch-forest moose to white winter ptarmigan
                </p>
              </div>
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
        <div className="space-y-3">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src={season.heroImage}
                alt={season.heroAlt}
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.14) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/75">
                  Scandes Mountains &amp; Geology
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

          <article className="surface-card p-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
              Geology, Permafrost &amp; Microclimate
            </h3>
            <div className="mt-2 divide-y divide-[var(--border-subtle)]">
              {GEOGRAPHY_TOPICS.map((geo) => (
                <div
                  key={geo.title}
                  className="py-3.5 first:pt-2 last:pb-0 text-xs"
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
          </article>
        </div>
      )}

      {/* 3. FLOWERS & ARCTIC FLORA */}
      {topic === "flowers" && (
        <div className="space-y-3">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src="./images/nature-flowers.jpg"
                alt="Violet Lapland rhododendron and white mountain avens blooming on rocky Abisko tundra"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.12) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/75">
                  Botanical Jewel · Est. 1909
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Alpine Flowers &amp; Flora
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  Over 400 plant species thriving on lime-rich mountain slopes
                </p>
              </div>
            </div>

            <div className="p-4">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Because Abisko&apos;s bedrock is rich in calcium-bearing slate and
                dolomite, Mt. Njullá&apos;s{" "}
                <strong className="font-semibold text-[var(--text-primary)]">
                  Blomsterbacken (Flower Slope)
                </strong>{" "}
                and the Ridonjira trail host rare Arctic blooms found in few other
                places in Scandinavia. Remember: admire and photograph only —
                never pick flowers inside the National Park.
              </p>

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
        <div className="space-y-3">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src="./images/nature-canyon.jpg"
                alt="Turquoise glacial river rushing through layered slate and marble walls in Abisko Canyon"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.12) 0%, rgba(8,14,24,0.82) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/75">
                  Hydrology · Duortnosjávri
                </p>
                <h2 className="mt-0.5 text-lg font-bold">
                  Lake Torneträsk &amp; Glacial Waters
                </h2>
                <p className="mt-0.5 text-xs text-white/85">
                  Scandinavia&apos;s largest mountain lake &amp; post-glacial canyon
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
        <div className="space-y-3">
          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src="./images/nature-sami.jpg"
                alt="Traditional wooden Sámi goahti hut nestled in snowy mountain birch forest in Swedish Lapland"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,14,24,0.14) 0%, rgba(8,14,24,0.84) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/75">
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

          {/* The Eight Sámi Seasons */}
          <article className="surface-card p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
                The Eight Sámi Seasons
              </h3>
              <span className="text-[11px] italic text-[var(--text-muted)]">
                Gávcci jagiáiggi
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Traditional Sámi life follows eight nuanced Arctic seasons shaped
              by light, snow crust, and reindeer migration between forest winter
              pastures and summer mountains.
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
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

          {/* Naturum Visitor Center Tip */}
          <article className="surface-card p-4 text-xs">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Visit Naturum Abisko (Free Admission)
            </h3>
            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
              Located right beside STF Turiststation, Naturum offers curated
              exhibits on Abisko&apos;s geology, flora, wildlife, and Sámi
              history — plus free trail maps and ranger advice.
            </p>
          </article>
        </div>
      )}

      {/* 6. NATIONAL PARK RULES */}
      {topic === "rules" && (
        <article className="surface-card p-4">
          <div className="flex items-start gap-2.5">
            <ShieldAlert
              strokeWidth={1.75}
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]"
            />
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Abisko National Park Rules (Stricter than Allemansrätten)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Protected since 1909 to safeguard fragile Arctic flora, wildlife,
                and active Sámi reindeer pastures.
              </p>
            </div>
          </div>

          <div className="mt-3 divide-y divide-[var(--border-subtle)]">
            {PARK_RULES.map((rule) => (
              <div
                key={rule.id}
                className="flex items-start gap-2.5 py-3 first:pt-2 last:pb-0 text-xs"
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
    </section>
  );
}
