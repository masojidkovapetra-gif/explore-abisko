import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Landmark,
  MoonStar,
  Sparkles,
  Waves,
  Wind,
  XCircle,
} from "lucide-react";
import type { SeasonId } from "@/lib/types";
import { SEASONS, getSeasonalPhoto, getSeasonProfile } from "@/lib/seasons";
import { PARK_RULES } from "@/data/natureAndPlan";
import { ABISKO_STORIES } from "@/data/abiskoStories";
import {
  ABISKO_PARK_LANDMARKS,
  ABISKO_PARK_STATS,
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
  type ArcticAnimal,
  type ArcticFlower,
  type NatureTopicId,
} from "@/data/natureDeepDive";
import { AnimalTrackCard } from "./AnimalTrackCard";
import {
  AuroraCurtainIcon,
  CloudberryIcon,
  KungsledenGateIcon,
  LapportenIcon,
  LavvuSamiIcon,
  ReindeerNatureIcon,
  SamiSunWheelIcon,
  type AbiskoIconComponent,
} from "@/components/icons/AbiskoIcons";
import {
  AbiskoParkZonesSvg,
  AbiskoTimelineSvg,
  AlpineElevationZonesSvg,
  ArcticDaylightChartSvg,
  ArcticHabitatsStripSvg,
  BlueHoleMicroclimateSvg,
  LapportenCrossSectionSvg,
  SamiDuodjiRibbon,
  SamiEightSeasonsWheelSvg,
  TornetraskDepthSvg,
} from "@/components/today/ArcticGraphics";

interface NatureTabProps {
  activeSeason: SeasonId;
  topic: NatureTopicId;
  onChangeTopic: (topic: NatureTopicId) => void;
  onSelectSeason?: (season: SeasonId) => void;
}

const CHAPTERS: {
  id: NatureTopicId;
  label: string;
  Icon: AbiskoIconComponent;
}[] = [
  { id: "rules", label: "National Park", Icon: KungsledenGateIcon },
  { id: "animals", label: "Wildlife", Icon: ReindeerNatureIcon },
  { id: "flowers", label: "Flora", Icon: CloudberryIcon },
  { id: "mountains", label: "Peaks", Icon: LapportenIcon },
  { id: "water", label: "Waters", Icon: Waves },
  { id: "sami", label: "Sámi", Icon: LavvuSamiIcon },
  { id: "aurora", label: "Aurora Lore", Icon: AuroraCurtainIcon },
  { id: "history", label: "History", Icon: Landmark },
  { id: "seasons", label: "Seasons", Icon: CalendarDays },
];

export function NatureTab({
  activeSeason,
  topic,
  onChangeTopic,
  onSelectSeason,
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

  const renderFloraCard = (
    plant: ArcticFlower,
    isDormant = false,
    isFeatured = false
  ) => {
    const isOpen = expandedId === plant.id;
    const imgSrc =
      (activeSeason === "winter" || activeSeason === "spring") &&
      plant.winterImage
        ? plant.winterImage
        : getSeasonalPhoto(plant.image, activeSeason);

    if (isFeatured) {
      return (
        <article
          key={plant.id}
          className={`surface-card overflow-hidden ${isDormant ? "opacity-85" : ""}`}
        >
          <button
            type="button"
            onClick={() => toggleExpand(plant.id)}
            aria-expanded={isOpen}
            className="group block w-full text-left"
          >
            <div className="relative h-56 w-full overflow-hidden">
              <img
                src={imgSrc}
                alt={plant.name}
                className="night-media-filter animate-photo-reveal h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,12,16,0.12) 25%, rgba(10,12,16,0.88) 100%)",
                }}
              />
              <span
                className="absolute top-3.5 left-3.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold backdrop-blur-md"
                style={{
                  background: "var(--season-primary)",
                  color: "var(--season-ink)",
                }}
              >
                In season · {plant.bloom}
              </span>
              <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 text-white">
                <div className="min-w-0">
                  <h2 className="font-display text-xl leading-tight font-extrabold text-white drop-shadow-xs">
                    {plant.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium italic text-white/85">
                    {plant.latinName} · {plant.swedishName}
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/48 text-white ring-1 ring-white/25 backdrop-blur-md">
                  {isOpen ? (
                    <ChevronUp strokeWidth={2.2} className="h-4 w-4" />
                  ) : (
                    <ChevronDown strokeWidth={2.2} className="h-4 w-4" />
                  )}
                </span>
              </div>
            </div>
          </button>

          {isOpen && (
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
              <p
                className="font-bold leading-snug"
                style={{ color: "var(--season-primary)" }}
              >
                {season.shortName}: {plant.seasonStatus[activeSeason]}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2">
                  <p className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Height
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[var(--text-primary)]">
                    {plant.height}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2">
                  <p className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Status
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[var(--text-primary)]">
                    {plant.protection}
                  </p>
                </div>
              </div>
              <p className="text-[var(--text-secondary)]">
                <strong className="font-bold text-[var(--text-primary)]">
                  Where:{" "}
                </strong>
                {plant.where}
              </p>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                {plant.note}
              </p>
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]/80 px-3 py-2 text-[11px] leading-snug text-[var(--text-secondary)]">
                <strong className="font-bold text-[var(--season-primary)]">
                  Good to notice:{" "}
                </strong>
                {plant.funFact}
              </p>
            </div>
          )}
        </article>
      );
    }

    return (
      <article
        key={plant.id}
        className={`surface-card overflow-hidden ${isDormant ? "opacity-85" : ""}`}
      >
        <button
          type="button"
          onClick={() => toggleExpand(plant.id)}
          aria-expanded={isOpen}
          className="flex w-full items-stretch text-left"
        >
          <div className="relative h-28 w-28 shrink-0 overflow-hidden">
            <img
              src={imgSrc}
              alt={plant.name}
              loading="lazy"
              className="night-media-filter animate-photo-reveal h-full w-full object-cover"
            />
            <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/62 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-xs">
              {plant.bloom}
            </span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="line-clamp-1 text-[13.5px] font-extrabold text-[var(--text-primary)]">
                  {plant.name}
                </h3>
                <p className="truncate text-[11px] italic text-[var(--text-muted)]">
                  {plant.swedishName}
                </p>
              </div>
              <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                {isOpen ? (
                  <ChevronUp strokeWidth={1.9} className="h-4 w-4" />
                ) : (
                  <ChevronDown strokeWidth={1.9} className="h-4 w-4" />
                )}
              </span>
            </div>
            <span
              className="inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
              style={{
                background: "color-mix(in srgb, var(--season-primary) 11%, transparent 89%)",
                color: "var(--season-primary)",
              }}
            >
              {plant.seasonTag[activeSeason]}
            </span>
          </div>
        </button>

        {isOpen && (
          <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
            <p
              className="font-bold leading-snug"
              style={{ color: "var(--season-primary)" }}
            >
              {season.shortName}: {plant.seasonStatus[activeSeason]}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2">
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Height
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[var(--text-primary)]">
                  {plant.height}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2">
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Status
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[var(--text-primary)]">
                  {plant.protection}
                </p>
              </div>
            </div>
            <p className="text-[var(--text-secondary)]">
              <strong className="font-bold text-[var(--text-primary)]">
                Where:{" "}
              </strong>
              {plant.where}
            </p>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              {plant.note}
            </p>
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]/80 px-3 py-2 text-[11px] leading-snug text-[var(--text-secondary)]">
              <strong className="font-bold text-[var(--season-primary)]">
                Good to notice:{" "}
              </strong>
              {plant.funFact}
            </p>
          </div>
        )}
      </article>
    );
  };

  const renderAnimalDetails = (animal: ArcticAnimal) => (
    <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
      <p
        className="font-bold leading-snug"
        style={{ color: "var(--season-primary)" }}
      >
        {season.shortName}: {animal.seasonNote[activeSeason]}
      </p>

      <div className="grid grid-cols-3 gap-1.5">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Size
          </p>
          <p className="mt-0.5 text-[10.5px] leading-tight font-semibold text-[var(--text-primary)]">
            {animal.size}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Diet
          </p>
          <p className="mt-0.5 text-[10.5px] leading-tight font-semibold text-[var(--text-primary)]">
            {animal.diet}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Best time
          </p>
          <p className="mt-0.5 text-[10.5px] leading-tight font-semibold text-[var(--text-primary)]">
            {animal.bestTime}
          </p>
        </div>
      </div>

      <AnimalTrackCard
        trackType={animal.trackType}
        title={animal.trackTitle}
        sizeLabel={animal.trackSize}
        description={animal.trackDescription}
      />

      <p className="leading-relaxed text-[var(--text-secondary)]">
        {animal.note}
      </p>

      <div className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]/85 p-3">
        <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
          <strong className="font-bold text-[var(--text-primary)]">
            Where to look:{" "}
          </strong>
          {animal.habitat}
        </p>
        <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
          <strong className="font-bold text-[var(--season-primary)]">
            How to spot:{" "}
          </strong>
          {animal.howToSpot}
        </p>
      </div>

      <p
        className="rounded-xl border px-3 py-2 text-[11px] leading-snug text-[var(--text-secondary)]"
        style={{
          background: "color-mix(in srgb, var(--season-soft) 55%, var(--bg-surface-solid) 45%)",
          borderColor: "color-mix(in srgb, var(--season-primary) 20%, var(--border-subtle) 80%)",
        }}
      >
        <strong className="font-bold text-[var(--text-primary)]">
          Respectful viewing:{" "}
        </strong>
        {animal.respectTip}
      </p>
    </div>
  );

  return (
    <div className="space-y-3.5">
      {/* Clean Minimal Header + Visible Chapter Grid (Zero Hidden Tabs) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2">
            <ReindeerNatureIcon
              strokeWidth={2}
              className="h-5 w-5 shrink-0"
              style={{ color: "var(--season-primary)" }}
            />
            <h1 className="font-display text-[22px] leading-tight font-extrabold text-[var(--text-primary)]">
              Nature &amp; Sápmi
            </h1>
          </div>
          <span className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
            {season.shortName}
          </span>
        </div>

        <div
          className="grid grid-cols-3 gap-1.5"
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
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 text-[11px] font-bold transition-all active:scale-95"
                style={{
                  background: active
                    ? "var(--season-primary)"
                    : "var(--bg-surface-solid)",
                  color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  borderColor: active
                    ? "var(--season-primary)"
                    : "var(--border-subtle)",
                }}
              >
                <Icon strokeWidth={active ? 2.1 : 1.8} className="h-4.5 w-4.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. WILDLIFE — Featured Hero + Compact Scannable Species Rows */}
      {topic === "animals" && (
        <section className="space-y-2.5" aria-label="Arctic wildlife">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-0.5">
            {(["All", "Mammals", "Birds", "Lake"] as const).map((g) => {
              const active = animalFilter === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setAnimalFilter(g)}
                  className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors"
                  style={{
                    background: active
                      ? "var(--text-primary)"
                      : "var(--bg-surface-solid)",
                    color: active
                      ? "var(--bg-surface-solid)"
                      : "var(--text-secondary)",
                    borderColor: active
                      ? "var(--text-primary)"
                      : "var(--border-subtle)",
                  }}
                >
                  {g}
                </button>
              );
            })}
          </div>

          <article className="surface-card space-y-2.5 p-3.5">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <ReindeerNatureIcon strokeWidth={2} className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-display text-[15px] leading-tight font-extrabold text-[var(--text-primary)]">
                  Where to Spot Wildlife
                </h2>
                <p className="text-[10.5px] text-[var(--text-muted)]">
                  From frozen Torneträsk to alpine ridges
                </p>
              </div>
            </div>
            <ArcticHabitatsStripSvg />
            <p className="text-[11.5px] leading-snug text-[var(--text-secondary)]">
              <strong className="font-bold text-[var(--season-primary)]">
                {season.shortName}:{" "}
              </strong>
              {SEASON_WILDLIFE_INTRO[activeSeason]}
            </p>
          </article>

          {filteredAnimals.map((animal, idx) => {
            const isOpen = expandedId === animal.id;
            if (idx === 0) {
              return (
                <article key={animal.id} className="surface-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleExpand(animal.id)}
                    aria-expanded={isOpen}
                    className="group block w-full text-left"
                  >
                    <div className="relative h-56 w-full overflow-hidden">
                      <img
                        src={getSeasonalPhoto(animal.image, activeSeason)}
                        alt={animal.name}
                        className="night-media-filter animate-photo-reveal h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(10,12,16,0.12) 25%, rgba(10,12,16,0.88) 100%)",
                        }}
                      />
                      <span
                        className="absolute top-3.5 left-3.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold backdrop-blur-md"
                        style={{
                          background: "var(--season-primary)",
                          color: "var(--season-ink)",
                        }}
                      >
                        Field note · {animal.group}
                      </span>
                      <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 text-white">
                        <div className="min-w-0">
                          <h2 className="font-display text-xl leading-tight font-extrabold text-white drop-shadow-xs">
                            {animal.name}
                          </h2>
                          <p className="mt-0.5 text-xs font-medium text-white/85">
                            Swedish: {animal.swedishName} · Sámi: {animal.samiName}
                          </p>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/48 text-white ring-1 ring-white/25 backdrop-blur-md">
                          {isOpen ? (
                            <ChevronUp strokeWidth={2.2} className="h-4 w-4" />
                          ) : (
                            <ChevronDown strokeWidth={2.2} className="h-4 w-4" />
                          )}
                        </span>
                      </div>
                    </div>
                  </button>

                  {isOpen && renderAnimalDetails(animal)}
                </article>
              );
            }

            return (
              <article key={animal.id} className="surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleExpand(animal.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-stretch text-left"
                >
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden">
                    <img
                      src={getSeasonalPhoto(animal.image, activeSeason)}
                      alt={animal.name}
                      loading="lazy"
                      className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/62 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-xs">
                      {animal.group}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="line-clamp-1 text-[13.5px] font-extrabold text-[var(--text-primary)]">
                          {animal.name}
                        </h3>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {animal.swedishName} · {animal.samiName}
                        </p>
                      </div>
                      <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                        {isOpen ? (
                          <ChevronUp strokeWidth={1.9} className="h-4 w-4" />
                        ) : (
                          <ChevronDown strokeWidth={1.9} className="h-4 w-4" />
                        )}
                      </span>
                    </div>
                    <span
                      className="inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                      style={{
                        background: "color-mix(in srgb, var(--season-primary) 11%, transparent 89%)",
                        color: "var(--season-primary)",
                      }}
                    >
                      {animal.seasonTag[activeSeason]}
                    </span>
                  </div>
                </button>

                {isOpen && renderAnimalDetails(animal)}
              </article>
            );
          })}

          <p className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
            <strong className="font-bold text-[var(--text-primary)]">
              Respect Sápmi herds:{" "}
            </strong>
            Every reindeer in Abisko belongs to{" "}
            <strong>Gabna or Laevas Sámi communities</strong> — admire quietly
            from afar.
          </p>
        </section>
      )}

      {/* 2. FLORA — Featured Hero + Compact Scannable Alpine Plants */}
      {topic === "flowers" && (
        <section className="space-y-2.5" aria-label="Arctic flora">
          <article className="surface-card space-y-2.5 p-3.5">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <CloudberryIcon strokeWidth={2} className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-display text-[15px] leading-tight font-extrabold text-[var(--text-primary)]">
                  Elevation Zones on Mt. Njullá
                </h2>
                <p className="text-[10.5px] text-[var(--text-muted)]">
                  Why lime-rich slate grows rare Arctic orchids
                </p>
              </div>
            </div>
            <AlpineElevationZonesSvg />
            <p className="text-[11.5px] leading-snug text-[var(--text-secondary)]">
              <strong className="font-bold text-[var(--season-primary)]">
                {season.shortName} flora:{" "}
              </strong>
              {SEASON_FLORA_INTRO[activeSeason]}
            </p>
          </article>

          {inSeasonFlora.map((plant, idx) =>
            renderFloraCard(plant, false, idx === 0)
          )}

          <p className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-bold text-[var(--text-primary)]">
              Hjortron &amp; Fjällsippa:{" "}
            </strong>
            Golden cloudberries are legal to pick when ripe in August; white Mountain Avens and rare orchids are strictly protected.
          </p>

          {offSeasonFlora.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowOffSeasonFlora((v) => !v)}
                className="surface-card flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-bold text-[var(--text-secondary)]"
              >
                <span>
                  {activeSeason === "winter"
                    ? `Resting under snow in Winter (${offSeasonFlora.length} spring/summer blooms)`
                    : `Other seasons in Abisko (${offSeasonFlora.length})`}
                </span>
                {showOffSeasonFlora ? (
                  <ChevronUp strokeWidth={2} className="h-4 w-4 text-[var(--text-muted)]" />
                ) : (
                  <ChevronDown strokeWidth={2} className="h-4 w-4 text-[var(--text-muted)]" />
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

      {/* 3. LAPPORTEN, PEAKS & GEOLOGY */}
      {topic === "mountains" && (
        <section
          className="space-y-3.5"
          aria-label="Lapporten, peaks, and geology"
        >
          {/* Illustrated Lapporten (Čuonjávággi) Glacial U-Valley Card */}
          <article className="surface-card space-y-3 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <LapportenIcon strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base leading-tight font-extrabold text-[var(--text-primary)]">
                  Lapporten — The Lapland Gate
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Sámi: <em>Čuonjávággi</em> (&ldquo;Goose Valley&rdquo;) · Sweden&apos;s
                  most iconic mountain silhouette
                </p>
              </div>
            </div>

            <LapportenCrossSectionSvg />

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Visible from almost everywhere along Lake Torneträsk, Lapporten was
              sculpted by a massive Ice Age glacier grinding straight between{" "}
              <strong className="text-[var(--text-primary)]">
                Tjuonatjåkka (1,554 m)
              </strong>{" "}
              and{" "}
              <strong className="text-[var(--text-primary)]">
                Nissuntjårro (1,738 m)
              </strong>
              , leaving a textbook U-shaped hanging valley (~1,000 m high) that
              migrating wild geese still fly through every spring.
            </p>
          </article>

          {/* 4 Signature Peaks Around Abisko (with full highlights!) */}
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
                    "linear-gradient(180deg, transparent 30%, rgba(12,14,18,0.86) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="text-base font-extrabold text-white">
                  Four Signature Peaks Around Abisko
                </h2>
                <p className="text-[11px] text-white/82">
                  Swedish &amp; Northern Sámi mountain names
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-4">
              {MOUNTAIN_PEAKS.map((peak) => (
                <div key={peak.name} className="py-3 text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-extrabold text-[var(--text-primary)]">
                      {peak.name}{" "}
                      <span className="font-medium text-[var(--text-muted)]">
                        ({peak.samiName})
                      </span>
                    </span>
                    <span className="mono-num shrink-0 rounded-full bg-[var(--season-primary-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--season-primary)]">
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

          {/* 400M-Year Geology & Geomorphology */}
          <article className="surface-card overflow-hidden">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src={getSeasonalPhoto("./images/nature-canyon.jpg", activeSeason)}
                alt="Abiskojåkka Canyon slate and dolomite marble"
                loading="lazy"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16,16,14,0.08) 32%, rgba(16,16,14,0.84) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="font-display text-lg font-extrabold text-white">
                  Geology &amp; Geomorphology
                </h2>
                <p className="text-[11px] text-white/82">
                  400M-year Caledonian nappes, dolomite marble &amp; Blue Hole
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
                        <span className="mono-num text-[10px] font-bold uppercase tracking-wider text-[var(--season-primary)]">
                          {geo.stat}
                        </span>
                        <p className="mt-0.5 font-bold text-[var(--text-primary)]">
                          {geo.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-[var(--text-muted)]">
                        {isOpen ? (
                          <ChevronUp strokeWidth={2} className="h-4 w-4" />
                        ) : (
                          <ChevronDown strokeWidth={2} className="h-4 w-4" />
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
        </section>
      )}

      {/* 4. WATERS & HYDROLOGY — Mirrors Peaks layout with bathymetry diagram, Signature Waters & Ice Safety */}
      {topic === "water" && (
        <section className="space-y-3.5" aria-label="Waters and hydrology">
          {/* Illustrated Lake Torneträsk (Duortnosjávri) Glacial Basin Card */}
          <article className="surface-card space-y-3 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <Waves strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base leading-tight font-extrabold text-[var(--text-primary)]">
                  Lake Torneträsk — Glacial Basin
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Sámi: <em>Duortnosjávri</em> · Sweden&apos;s 2nd deepest lake
                  &amp; 6th largest
                </p>
              </div>
            </div>

            <TornetraskDepthSvg season={activeSeason} />

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="font-bold text-[var(--text-primary)]">
                {season.shortName} waters:{" "}
              </strong>
              {SEASON_WATER_INTRO[activeSeason]}
            </p>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5 text-center">
              {TORNETRASK_STATS.map((st) => (
                <div
                  key={st.label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-2"
                >
                  <div className="mono-num text-xs font-extrabold text-[var(--season-primary)]">
                    {st.value}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Four Signature Waters Around Abisko (matching Peaks card!) */}
          <article className="surface-card overflow-hidden">
            <div className="relative h-40 w-full overflow-hidden">
              <img
                src={getSeasonalPhoto(
                  "./images/nature-tornetrask.jpg",
                  activeSeason
                )}
                alt="Lake Torneträsk shoreline and Arctic mountains"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 28%, rgba(12,14,18,0.86) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="text-base font-extrabold text-white">
                  Four Signature Waters Around Abisko
                </h2>
                <p className="text-[11px] text-white/82">
                  Glacial lakes, canyons &amp; Northern Sámi names
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {WATER_FEATURES.map((wf) => {
                const isOpen = expandedId === wf.name;
                return (
                  <div key={wf.name} className="px-4 py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(wf.name)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      <img
                        src={getSeasonalPhoto(wf.image, activeSeason)}
                        alt={wf.name}
                        loading="lazy"
                        className="night-media-filter h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-extrabold text-[var(--text-primary)]">
                            {wf.name}
                          </span>
                          <span className="mono-num shrink-0 rounded-full bg-[var(--season-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--season-primary)]">
                            {wf.stat}
                          </span>
                        </div>
                        {wf.samiName && (
                          <p className="truncate text-[10.5px] font-medium text-[var(--text-muted)]">
                            {wf.samiName}
                          </p>
                        )}
                        <p
                          className="mt-1 line-clamp-1 text-[11px] font-semibold"
                          style={{ color: "var(--season-primary)" }}
                        >
                          {season.shortName}: {wf.seasonTag[activeSeason]}
                        </p>
                      </div>
                      <span className="shrink-0 text-[var(--text-muted)]">
                        {isOpen ? (
                          <ChevronUp strokeWidth={2} className="h-4 w-4" />
                        ) : (
                          <ChevronDown strokeWidth={2} className="h-4 w-4" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="mt-2.5 space-y-1.5 rounded-xl bg-[var(--bg-surface-subtle)] p-3 leading-relaxed text-[var(--text-secondary)]">
                        <p className="font-semibold text-[var(--text-primary)]">
                          {wf.seasonState[activeSeason]}
                        </p>
                        <p>{wf.summary}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          {/* Water Science & Ice Safety (matching Geology & Geomorphology card!) */}
          <article className="surface-card overflow-hidden">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src={getSeasonalPhoto(
                  "./images/nature-canyon.jpg",
                  activeSeason
                )}
                alt="Abiskojåkka Canyon river and ice"
                loading="lazy"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16,16,14,0.08) 32%, rgba(16,16,14,0.84) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="font-display text-lg font-extrabold text-white">
                  Water Science &amp; Ice Safety
                </h2>
                <p className="text-[11px] text-white/82">
                  Thermal lag, moving currents &amp; drinkable mountain streams
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-4">
              {[
                {
                  stat: "Safety rule",
                  title: "Solid Lake Ice vs. Moving River Ice",
                  summary:
                    "Even at -25°C, fast water flows underneath Abiskojåkka Canyon's frozen cascades — river ice and canyon edges are never safe. Always check locally at STF or Naturum before venturing onto Lake Torneträsk, and stay well clear of river mouths where warm currents thin the ice.",
                },
                {
                  stat: "17.1 km³ thermal mass",
                  title: "Why Torneträsk Freezes So Late",
                  summary:
                    "Because Torneträsk averages 51 m deep (max 168 m), it holds enormous summer heat. It stays ice-free well into late December — creating mirror-calm autumn aurora reflections long after smaller mountain lakes have locked up — then stays frozen until June.",
                },
                {
                  stat: "34 m visibility",
                  title: "Sweden's Clearest Glacial Tarn (Trollsjön)",
                  summary:
                    "Tucked inside the boulder-strewn Kärkevagge valley west of Abisko, Trollsjön (Rissájávri) is fed purely by snowmelt with almost zero nutrients or sediment — letting you see straight down to the rocky lakebed 34 meters below in summer.",
                },
                {
                  stat: "Pure Arctic source",
                  title: "Drinking Water in Abisko",
                  summary:
                    "Tap water across Abisko is pure mountain water straight from the fells — refill a bottle or thermos instead of buying plastic. In summer, fast-flowing clear alpine streams above trails and cabins are generally safe to drink.",
                },
              ].map((item) => {
                const isOpen = expandedId === item.title;
                return (
                  <div key={item.title} className="py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.title)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <span className="mono-num text-[10px] font-bold uppercase tracking-wider text-[var(--season-primary)]">
                          {item.stat}
                        </span>
                        <p className="mt-0.5 font-bold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-[var(--text-muted)]">
                        {isOpen ? (
                          <ChevronUp strokeWidth={2} className="h-4 w-4" />
                        ) : (
                          <ChevronDown strokeWidth={2} className="h-4 w-4" />
                        )}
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
        </section>
      )}

      {/* 5. NORTHERN LIGHTS — BLUE HOLE DIAGRAM, ALTITUDE CURTAIN & SÁMI SKY LORE */}
      {topic === "aurora" && (
        <section
          className="space-y-3.5"
          aria-label="Northern Lights science and legends"
        >
          {/* 1. Illustrated Blue Hole Microclimate Overview Card */}
          <article className="surface-card space-y-3 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <AuroraCurtainIcon strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base leading-tight font-extrabold text-[var(--text-primary)]">
                  Abisko&apos;s &ldquo;Blue Hole&rdquo; Sky
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Sámi: <em>Guovssahasat</em> · Why clear skies form over 68°N
                </p>
              </div>
            </div>

            <BlueHoleMicroclimateSvg />

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="font-bold text-[var(--season-primary)]">
                {season.shortName} sky:{" "}
              </strong>
              {activeSeason === "summer"
                ? "During Midnight Sun (late May – mid-July), aurora still forms 100 km overhead — it's simply hidden by 24-hour daylight until dark nights return in late August."
                : activeSeason === "spring"
                  ? "Clear spring nights still bring brilliant aurora through late March — after mid-April, skies stay too bright."
                  : activeSeason === "autumn"
                    ? "Dark skies return from late August — autumn offers the rare magic of Northern Lights reflecting on ice-free Lake Torneträsk."
                    : "Peak dark-sky season — Abisko's dry Blue Hole microclimate gives some of the clearest aurora viewing odds on Earth."}
            </p>
          </article>

          {/* 2. Atmospheric Altitude Curtain Diagram (dark twilight night-sky card) */}
          <div
            className="relative overflow-hidden rounded-[22px] border p-4 text-white shadow-sm"
            style={{
              background:
                "linear-gradient(180deg, #07111d 0%, #0b1b2b 52%, #112a3d 100%)",
              borderColor: "rgba(110, 231, 183, 0.22)",
            }}
          >
            {/* Faint background stars */}
            <div className="pointer-events-none absolute inset-0 opacity-65">
              <span className="absolute top-4 right-8 h-1 w-1 rounded-full bg-white/80" />
              <span className="absolute top-9 right-20 h-0.5 w-0.5 rounded-full bg-white/60" />
              <span className="absolute top-6 left-1/2 h-0.5 w-0.5 rounded-full bg-white/70" />
              <span className="absolute top-14 right-6 h-0.5 w-0.5 rounded-full bg-emerald-200/70" />
            </div>

            <div className="relative flex items-center justify-between gap-2 pb-3">
              <div>
                <p className="mono-num text-[9.5px] font-bold uppercase tracking-[0.14em] text-emerald-300/90">
                  Altitude Layers
                </p>
                <h3 className="font-display text-[15px] font-semibold text-white">
                  Why the Aurora Changes Color
                </h3>
              </div>
              <span className="mono-num rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-semibold text-white/80">
                Space ↓
              </span>
            </div>

            <div className="relative space-y-2 pb-4">
              {/* Rare Red band */}
              <div
                className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(244,63,94,0.28) 0%, rgba(244,63,94,0.08) 75%, rgba(255,255,255,0.03) 100%)",
                  borderColor: "rgba(251,113,133,0.32)",
                }}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.9)]" />
                  <div className="min-w-0">
                    <p className="text-[12.5px] leading-tight font-bold text-white">
                      Rare Red
                    </p>
                    <p className="text-[10.5px] text-rose-100/75">
                      High-altitude oxygen
                    </p>
                  </div>
                </div>
                <span className="mono-num shrink-0 rounded-full bg-rose-400/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                  200+ km
                </span>
              </div>

              {/* Classic Green band */}
              <div
                className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(52,211,153,0.32) 0%, rgba(16,185,129,0.12) 75%, rgba(255,255,255,0.04) 100%)",
                  borderColor: "rgba(110,231,183,0.42)",
                }}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.95)]" />
                  <div className="min-w-0">
                    <p className="text-[12.5px] leading-tight font-bold text-white">
                      Classic Green
                    </p>
                    <p className="text-[10.5px] text-emerald-100/80">
                      Main glowing curtain
                    </p>
                  </div>
                </div>
                <span className="mono-num shrink-0 rounded-full bg-emerald-400/22 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                  100–150 km
                </span>
              </div>

              {/* Pink Fringe band */}
              <div
                className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(192,132,252,0.30) 0%, rgba(232,121,249,0.09) 75%, rgba(255,255,255,0.03) 100%)",
                  borderColor: "rgba(216,180,254,0.34)",
                }}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-fuchsia-300 shadow-[0_0_10px_rgba(232,121,249,0.9)]" />
                  <div className="min-w-0">
                    <p className="text-[12.5px] leading-tight font-bold text-white">
                      Pink Fringe
                    </p>
                    <p className="text-[10px] text-fuchsia-100/75">
                      Fast nitrogen · lower edge
                    </p>
                  </div>
                </div>
                <span className="mono-num shrink-0 rounded-full bg-fuchsia-400/20 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
                  80–100 km
                </span>
              </div>
            </div>

            {/* Subtle Lapporten silhouette grounding the diagram in Abisko */}
            <svg
              viewBox="0 0 360 32"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-7 w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 32 L0 22 C45 14, 92 4, 128 8 C154 11, 166 24, 186 24 C206 24, 218 8, 242 6 C276 4, 318 16, 360 22 L360 32 Z"
                fill="#040b12"
                opacity="0.72"
              />
            </svg>
          </div>

          {/* 3. Unified Hero-Photo Science & Lore Card */}
          <article className="surface-card overflow-hidden">
            <div className="relative h-40 w-full overflow-hidden">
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
                    "linear-gradient(180deg, rgba(7,15,24,0.12) 25%, rgba(7,15,24,0.86) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="text-base font-extrabold text-white">
                  Science, Blue Hole &amp; Guovssahas
                </h2>
                <p className="text-[11px] text-white/82">
                  Solar wind physics &amp; Sámi sky traditions in Lapland
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-4">
              {AURORA_NATURE_TOPICS.map((entry) => {
                const isOpen = expandedId === entry.id;
                const styleMap: Record<
                  string,
                  { Icon: AbiskoIconComponent; bg: string; fg: string }
                > = {
                  "aurora-science": {
                    Icon: Sparkles,
                    bg: "rgba(16, 185, 129, 0.13)",
                    fg: "#047857",
                  },
                  "aurora-blue-hole": {
                    Icon: Wind,
                    bg: "rgba(14, 116, 144, 0.13)",
                    fg: "#0e7490",
                  },
                  "aurora-sami-legends": {
                    Icon: MoonStar,
                    bg: "rgba(126, 34, 206, 0.12)",
                    fg: "#7e22ce",
                  },
                };
                const visual = styleMap[entry.id] ?? {
                  Icon: Sparkles,
                  bg: "var(--season-primary-soft)",
                  fg: "var(--season-primary)",
                };
                const TopicIcon = visual.Icon;

                return (
                  <div key={entry.id} className="py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(entry.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        style={{ background: visual.bg, color: visual.fg }}
                      >
                        <TopicIcon strokeWidth={2} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          className="mono-num text-[9.5px] font-bold uppercase tracking-wider"
                          style={{ color: visual.fg }}
                        >
                          {entry.tag}
                        </span>
                        <p className="mt-0.5 font-bold text-[var(--text-primary)]">
                          {entry.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-[var(--text-muted)]">
                        {isOpen ? (
                          <ChevronUp strokeWidth={2} className="h-4 w-4" />
                        ) : (
                          <ChevronDown strokeWidth={2} className="h-4 w-4" />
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

      {/* 6. SÁMI CULTURE & SÁPMI — Sun-Wheel, Duodji Accent & 8 Sámi Seasons */}
      {topic === "sami" && (
        <section className="space-y-3.5" aria-label="Sámi culture">
          <article className="surface-card space-y-3 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <SamiSunWheelIcon strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base leading-tight font-extrabold text-[var(--text-primary)]">
                  The Eight Sámi Seasons
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  <em>Ábeskovvu · Sápmi</em> — living calendar of reindeer herding
                </p>
              </div>
            </div>

            <SamiEightSeasonsWheelSvg season={activeSeason} />

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Rather than four calendar quarters, Sámi life follows{" "}
              <strong className="text-[var(--text-primary)]">
                eight shifting seasons
              </strong>{" "}
              tied to snow, light, calving, and reindeer grazing across{" "}
              <strong className="text-[var(--text-primary)]">
                Gabna &amp; Laevas
              </strong>{" "}
              samebyar. Highlighted above:{" "}
              <strong className="text-[var(--season-primary)]">
                {season.shortName}
              </strong>
              .
            </p>
          </article>

          <article className="surface-card overflow-hidden">
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src={getSeasonalPhoto("./images/nature-sami.jpg", activeSeason)}
                alt="Traditional Sámi goahti in Abisko"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 30%, rgba(12,14,18,0.86) 100%)",
                }}
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/58 px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/20 backdrop-blur-md">
                <SamiSunWheelIcon strokeWidth={2} className="h-3.5 w-3.5 text-amber-300" />
                <span>Ábeskovvu · Sápmi</span>
              </span>
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="text-lg font-extrabold text-white">
                  Sámi Heritage in Abisko
                </h2>
                <p className="text-[11.5px] text-white/85">
                  Gabna &amp; Laevas reindeer-herding lands
                </p>
              </div>
            </div>
            <SamiDuodjiRibbon />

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
                      <span className="font-bold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                      <span className="mono-num inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[var(--season-primary)]">
                        <span>{item.samiTerm}</span>
                        {isOpen ? (
                          <ChevronUp strokeWidth={2} className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown strokeWidth={2} className="h-3.5 w-3.5" />
                        )}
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
            <div className="relative h-38 w-full overflow-hidden">
              <img
                src={getSeasonalPhoto("./images/nature-reindeer.jpg", activeSeason)}
                alt="Reindeer herd in Swedish Lapland"
                loading="lazy"
                className="night-media-filter h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 28%, rgba(12,14,18,0.86) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <p className="text-base font-extrabold text-white">
                  The Eight Sámi Seasons
                </p>
                <p className="text-[11px] text-white/85">
                  Highlighted for {season.shortName} · tap any season for reindeer life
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
                    className="rounded-2xl border p-2.5 text-left transition-colors"
                    style={{
                      background: matchesSeason
                        ? "var(--season-primary-soft)"
                        : "var(--bg-surface-subtle)",
                      borderColor: matchesSeason
                        ? "var(--season-primary)"
                        : "var(--border-subtle)",
                      borderWidth: matchesSeason ? "1.5px" : "1px",
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-extrabold text-[var(--text-primary)]">
                        {s.sami}
                      </p>
                      {matchesSeason && (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase"
                          style={{
                            background: "var(--season-primary)",
                            color: "var(--season-ink)",
                          }}
                        >
                          {season.shortName}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[10.5px] font-medium text-[var(--text-secondary)]">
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

      {/* 7. ABISKO NATIONAL PARK — Mirrors Peaks & Waters layout (diagram, 5 highlights, official rules) */}
      {topic === "rules" && (
        <section
          className="space-y-3.5"
          aria-label="Abisko National Park overview and rules"
        >
          {/* 1. Illustrated Park Valley & Zones Card (matching Lapporten & Torneträsk cards!) */}
          <article className="surface-card space-y-3 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <KungsledenGateIcon strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base leading-tight font-extrabold text-[var(--text-primary)]">
                  Abisko National Park
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Sweden&apos;s first national parks (1909) · Gabna Sámi homeland
                </p>
              </div>
            </div>

            <AbiskoParkZonesSvg season={activeSeason} />

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Founded in{" "}
              <strong className="text-[var(--text-primary)]">1909</strong> —
              when Sweden created Europe&apos;s first national parks — Abisko
              protects 77 km² from Lake Torneträsk along the roaring Abiskojåkka
              river to Mt. Njullá. Famous for its rain-shadow{" "}
              <strong className="text-[var(--text-primary)]">Blue Hole</strong>,
              rare alpine orchids, marble canyon, and Kungsleden Mile 0, it is
              also living reindeer-herding land for{" "}
              <strong className="text-[var(--text-primary)]">
                Gabna Sámi village
              </strong>
              .
            </p>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5 text-center">
              {ABISKO_PARK_STATS.map((st) => (
                <div
                  key={st.label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-2"
                >
                  <div className="mono-num text-xs font-extrabold text-[var(--season-primary)]">
                    {st.value}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>

            <a
              href="https://www.sverigesnationalparker.se/en/parks/abisko-national-park"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11.5px] font-bold transition-transform active:scale-95"
              style={{
                background: "var(--season-primary-soft)",
                color: "var(--season-primary)",
              }}
            >
              <span>Official Park Website (Sveriges Nationalparker)</span>
              <ExternalLink strokeWidth={1.9} className="h-3.5 w-3.5" />
            </a>
          </article>

          {/* 2. Five Highlights Inside the Park (matching Peaks & Waters hero-photo list card!) */}
          <article className="surface-card overflow-hidden">
            <div className="relative h-40 w-full overflow-hidden">
              <img
                src={getSeasonalPhoto(
                  "./images/place-abisko-park.jpg",
                  activeSeason
                )}
                alt="Abisko National Park valley, birch forest, and mountains"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 28%, rgba(12,14,18,0.86) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="text-base font-extrabold text-white">
                  Five Highlights Inside the Park
                </h2>
                <p className="text-[11px] text-white/82">
                  Visitor center, canyon, alpine flora &amp; bird sanctuary
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {ABISKO_PARK_LANDMARKS.map((lm) => {
                const isOpen = expandedId === `lm-${lm.id}`;
                const isSanctuary = lm.id === "bird-delta";
                return (
                  <div key={lm.id} className="px-4 py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleExpand(`lm-${lm.id}`)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      <img
                        src={getSeasonalPhoto(lm.image, activeSeason)}
                        alt={lm.title}
                        loading="lazy"
                        className="night-media-filter h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="truncate font-extrabold text-[var(--text-primary)]">
                          {lm.title}
                        </span>
                        <div className="mt-1">
                          <span
                            className="mono-num inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold"
                            style={
                              isSanctuary
                                ? {
                                    background: "rgba(217, 119, 6, 0.14)",
                                    color: "#b45309",
                                  }
                                : {
                                    background: "var(--season-primary-soft)",
                                    color: "var(--season-primary)",
                                  }
                            }
                          >
                            {lm.tag}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 text-[var(--text-muted)]">
                        {isOpen ? (
                          <ChevronUp strokeWidth={2} className="h-4 w-4" />
                        ) : (
                          <ChevronDown strokeWidth={2} className="h-4 w-4" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="mt-2.5 rounded-xl bg-[var(--bg-surface-subtle)] p-3 leading-relaxed text-[var(--text-secondary)]">
                        {lm.summary}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          {/* 3. National Park Rules (matching Geology & Water Science hero-photo card!) */}
          <article className="surface-card overflow-hidden">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src={getSeasonalPhoto("./images/place-njulla.jpg", activeSeason)}
                alt="Mt. Njullá inside Abisko National Park"
                loading="lazy"
                className="night-media-filter animate-photo-reveal h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16,16,14,0.08) 32%, rgba(16,16,14,0.84) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <h2 className="font-display text-lg font-extrabold text-white">
                  National Park Rules
                </h2>
                <p className="text-[11px] text-white/82">
                  Special rules override Sweden&apos;s Right of Public Access
                </p>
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
                      strokeWidth={2}
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-go)]"
                    />
                  ) : (
                    <XCircle
                      strokeWidth={2}
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]"
                    />
                  )}
                  <div>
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
          </article>
        </section>
      )}

      {/* 8. HISTORY & LOCALS — Mirrors Peaks, Waters & National Park layout */}
      {topic === "history" && (
        <section
          className="space-y-3.5"
          aria-label="Abisko history and local life"
        >
          {/* 1. Illustrated Abisko Through Time Card (matching Peaks, Waters & National Park!) */}
          <article className="surface-card space-y-3 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <Landmark strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base leading-tight font-extrabold text-[var(--text-primary)]">
                  Abisko Through Time
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Sámi homeland · Iron Ore Railway · Arctic science
                </p>
              </div>
            </div>

            <AbiskoTimelineSvg />

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Long before the railway arrived in{" "}
              <strong className="text-[var(--text-primary)]">1902</strong>, this
              valley was living reindeer-herding land of{" "}
              <strong className="text-[var(--text-primary)]">Sápmi</strong>.
              Today Abisko blends railway heritage, a century of climate
              research, Sweden&apos;s first national parks, and a quiet
              year-round village of roughly 150 locals.
            </p>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5 text-center">
              {[
                { value: "1902", label: "Railway" },
                { value: "1903", label: "ANS Lab" },
                { value: "1909", label: "Nat. Park" },
                { value: "~150", label: "Locals" },
              ].map((st) => (
                <div
                  key={st.label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-2"
                >
                  <div className="mono-num text-xs font-extrabold text-[var(--season-primary)]">
                    {st.value}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* 2 & 3. Unified Hero-Photo Story Cards (Locals & Village Life + STF Heritage) */}
          {ABISKO_STORIES.map((chapter) => (
            <article key={chapter.id} className="surface-card overflow-hidden">
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={getSeasonalPhoto(chapter.image, activeSeason)}
                  alt={chapter.title}
                  loading="lazy"
                  className="night-media-filter animate-photo-reveal h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 28%, rgba(12,14,18,0.86) 100%)",
                  }}
                />
                <div className="absolute inset-x-4 bottom-3 text-white">
                  <h2 className="text-base font-extrabold text-white">
                    {chapter.title}
                  </h2>
                  <p className="text-[11px] text-white/82">
                    {chapter.subtitle}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] px-4">
                {chapter.entries.map((entry) => {
                  const isOpen = expandedId === entry.id;
                  return (
                    <div key={entry.id} className="py-3 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleExpand(entry.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-2 text-left"
                      >
                        <div className="min-w-0">
                          <span className="mono-num text-[10px] font-bold uppercase tracking-wider text-[var(--season-primary)]">
                            {entry.tag}
                          </span>
                          <p className="mt-0.5 font-bold text-[var(--text-primary)]">
                            {entry.title}
                          </p>
                        </div>
                        <span className="shrink-0 text-[var(--text-muted)]">
                          {isOpen ? (
                            <ChevronUp strokeWidth={2} className="h-4 w-4" />
                          ) : (
                            <ChevronDown strokeWidth={2} className="h-4 w-4" />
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
          ))}
        </section>
      )}

      {/* 9. SEASONS — Polar Daylight Curve & Year-Round Arctic Guide */}
      {topic === "seasons" && (
        <section className="space-y-3.5" aria-label="What to expect by season">
          <article className="surface-card space-y-3 p-4">
            <div className="flex items-center gap-2.5">
              <span
                className="today-vivid-card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--season-primary)" }}
              >
                <CalendarDays strokeWidth={2} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base leading-tight font-extrabold text-[var(--text-primary)]">
                  Daylight at 68.35° N
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  From Polar Night (0 h) to Midnight Sun (24 h)
                </p>
              </div>
            </div>

            <ArcticDaylightChartSvg season={activeSeason} />

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Above the Arctic Circle, the sun swings between weeks of{" "}
              <strong className="text-[var(--text-primary)]">Polar Night</strong>{" "}
              (blue twilight, prime aurora) and weeks of{" "}
              <strong className="text-[var(--text-primary)]">Midnight Sun</strong>{" "}
              (late May–mid-July). Currently viewing:{" "}
              <strong className="text-[var(--season-primary)]">
                {season.shortName}
              </strong>{" "}
              ({season.months}).
            </p>
          </article>

          {SEASONS.map((s) => {
            const isActive = s.id === activeSeason;
            const isOpen = expandedId === `nat-season-${s.id}`;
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
                        "linear-gradient(180deg, rgba(16,16,14,0.12) 0%, rgba(16,16,14,0.82) 100%)",
                    }}
                  />
                  <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
                    <span className="mono-num rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                      {s.months} · {s.typicalTempC}
                    </span>
                    {onSelectSeason && (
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
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleExpand(`nat-season-${s.id}`)}
                    className="absolute inset-x-4 bottom-3 text-left text-white"
                  >
                    <h3 className="font-display text-lg font-bold text-white">
                      {s.name}
                    </h3>
                    <p className="text-xs text-white/85">{s.tagline}</p>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(`nat-season-${s.id}`)}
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
        </section>
      )}
    </div>
  );
}
