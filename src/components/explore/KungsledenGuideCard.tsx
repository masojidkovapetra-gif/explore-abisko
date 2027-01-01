import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  ExternalLink,
  Home,
  MapPin,
  Mountain,
  ShieldCheck,
  Snowflake,
  Sun,
  TrainFront,
} from "lucide-react";
import { KungsledenGateIcon } from "@/components/icons/AbiskoIcons";
import { getSeasonalPhoto } from "@/lib/seasons";
import type { SeasonId } from "@/lib/types";

interface KungsledenBannerProps {
  activeSeason: SeasonId;
  onOpen: () => void;
}

export function KungsledenEntryCard({
  activeSeason,
  onOpen,
}: KungsledenBannerProps) {
  const heroImg = getSeasonalPhoto("./images/place-kungsleden.jpg", activeSeason);
  const isPrimeSeason = activeSeason === "spring" || activeSeason === "summer";

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative w-full overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-left shadow-sm transition-transform active:scale-[0.99]"
    >
      <div className="relative flex min-h-[104px] items-end p-3.5 sm:min-h-[116px]">
        <img
          src={heroImg}
          alt="Kungsleden trail starting in Abisko"
          className="night-media-filter absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(6,16,28,0.88) 0%, rgba(6,16,28,0.62) 55%, rgba(6,16,28,0.34) 100%)",
          }}
        />
        <div className="relative flex w-full items-center justify-between gap-3 text-white">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.07em] backdrop-blur-xs">
                <KungsledenGateIcon strokeWidth={2.2} className="h-3 w-3" />
                <span>King&apos;s Trail</span>
              </span>
              {isPrimeSeason && (
                <span className="rounded-full bg-emerald-400/25 px-2 py-0.5 text-[10px] font-bold text-emerald-200 ring-1 ring-emerald-300/35">
                  {activeSeason === "spring" ? "Ski season" : "Prime hiking"}
                </span>
              )}
            </div>
            <p className="font-display text-[17px] leading-tight font-extrabold drop-shadow-xs">
              Kungsleden from Abisko
            </p>
            <p className="text-[11.5px] font-medium text-white/82">
              440 km route · Stages, STF huts &amp; Abisko basics
            </p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/25 backdrop-blur-xs transition-transform group-hover:translate-x-0.5">
            <ArrowUpRight strokeWidth={2.2} className="h-4 w-4" />
          </span>
        </div>
      </div>
    </button>
  );
}

interface KungsledenDetailViewProps {
  activeSeason: SeasonId;
  onBack: () => void;
  onOpenHike: (hikeId: string) => void;
  onLocateOnMap?: (mapPinId: string) => void;
}

const ABISKO_STAGES = [
  {
    step: "1",
    id: "kungsleden-abiskojaure",
    mapPinId: "map-kungsleden",
    title: "Abisko → STF Abiskojaure",
    meta: "15 km · 4–5 h · Moderate",
    note: "Starts at the wooden portal arch. Follows Abiskojåkka river, birch forest & Marble Quarry inside the National Park.",
  },
  {
    step: "2",
    id: "kungsleden-alesjaure",
    mapPinId: "map-kungsleden-alesjaure",
    title: "STF Abiskojaure → STF Alesjaure",
    meta: "20.4 km · 6–8 h · Challenging",
    note: "Climbs above treeline onto open tundra and alpine lakes (optional summer boat trims ~5.5 km). Sauna & shop at Alesjaure.",
  },
  {
    step: "3",
    id: "kungsleden-tjaktja",
    mapPinId: "map-kungsleden-tjaktja",
    title: "STF Alesjaure → STF Tjäktja",
    meta: "12.6 km · 4–5 h · Moderate",
    note: "Gentle valley climb to the highest STF cabin on Kungsleden (1,000 m), just below Tjäktjapasset. No shop — bring food.",
  },
] as const;

export function KungsledenDetailView({
  activeSeason,
  onBack,
  onOpenHike,
  onLocateOnMap,
}: KungsledenDetailViewProps) {
  const heroImg = getSeasonalPhoto("./images/place-kungsleden.jpg", activeSeason);

  return (
    <div className="space-y-3.5">
      {/* Minimal icon back button */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to trails"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-[var(--text-primary)] shadow-xs transition-transform active:scale-95"
      >
        <ArrowLeft strokeWidth={2.2} className="h-4 w-4" />
      </button>

      {/* Hero card */}
      <article className="surface-card overflow-hidden rounded-[22px] border border-[var(--border-subtle)]">
        <div className="relative h-52 w-full sm:h-60">
          <img
            src={heroImg}
            alt="Kungsleden trail starting at Abisko Turiststation"
            className="night-media-filter h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(6,16,28,0.92) 0%, rgba(6,16,28,0.38) 55%, rgba(6,16,28,0.16) 100%)",
            }}
          />
          <div className="absolute inset-x-4 bottom-4 text-white">
            <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] backdrop-blur-xs">
              <KungsledenGateIcon strokeWidth={2.2} className="h-3 w-3" />
              <span>The King&apos;s Trail · Northern Start</span>
            </span>
            <h1 className="font-display text-[25px] leading-tight font-extrabold drop-shadow-xs">
              Kungsleden
            </h1>
            <p className="mt-0.5 text-[12.5px] font-medium text-white/85">
              Sweden&apos;s iconic 440 km Arctic trail begins right behind Abisko Turiststation.
            </p>
          </div>
        </div>

        {/* At-a-glance facts */}
        <div className="grid grid-cols-2 gap-px bg-[var(--border-subtle)] sm:grid-cols-4">
          {[
            { label: "Total trail", value: "440 km" },
            { label: "End to end", value: "Abisko → Hemavan" },
            { label: "Classic week", value: "105 km to Nikkaluokta" },
            { label: "Main seasons", value: "Spring & Summer" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[var(--bg-surface-solid)] px-3.5 py-2.5"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                {stat.label}
              </p>
              <p className="mt-0.5 text-[13px] font-extrabold text-[var(--text-primary)]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </article>

      {/* Spring & Summer seasons (core focus) */}
      <section className="space-y-2">
        <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          Best seasons from Abisko
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <div
            className={`surface-card rounded-2xl border p-3.5 ${
              activeSeason === "spring"
                ? "border-[var(--season-primary)]"
                : "border-[var(--border-subtle)]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/12 text-sky-600 dark:text-sky-300">
                <Snowflake strokeWidth={2.1} className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
                  Spring · Ski touring
                </p>
                <p className="text-[10.5px] font-semibold text-[var(--text-muted)]">
                  Late Feb – Apr (Vårvinter)
                </p>
              </div>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
              Red-cross marked winter trail across frozen lakes and bright snowy valleys between open STF huts. May is the quiet snowmelt pause between ski and hiking seasons.
            </p>
          </div>

          <div
            className={`surface-card rounded-2xl border p-3.5 ${
              activeSeason === "summer"
                ? "border-[var(--season-primary)]"
                : "border-[var(--border-subtle)]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-300">
                <Sun strokeWidth={2.1} className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
                  Summer · Classic hiking
                </p>
                <p className="text-[10.5px] font-semibold text-[var(--text-muted)]">
                  Late Jun – early Sep
                </p>
              </div>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
              Mostly snow-free boardwalks and alpine paths under the Midnight Sun (and golden ruska foliage in September). Bridges and STF mountain huts are open.
            </p>
          </div>
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
          Outside these windows: winter brings Polar Night darkness (first few km walkable or skiable), and huts close in mid-September for autumn/early winter.
        </p>
      </section>

      {/* Route stages connected to Abisko */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            First stages from Abisko
          </h2>
          {onLocateOnMap && (
            <button
              type="button"
              onClick={() => onLocateOnMap("map-kungsleden")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--season-primary)]"
            >
              <MapPin strokeWidth={2.1} className="h-3 w-3" />
              <span>View on map</span>
            </button>
          )}
        </div>

        <div className="space-y-2">
          {ABISKO_STAGES.map((stage) => (
            <div
              key={stage.id}
              className="surface-card flex flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] p-3.5"
            >
              <div className="flex items-start gap-2.5">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
                  style={{ background: "var(--season-primary)" }}
                >
                  {stage.step}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] leading-snug font-extrabold text-[var(--text-primary)]">
                    {stage.title}
                  </p>
                  <p className="text-[11px] font-semibold text-[var(--season-primary)]">
                    {stage.meta}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                    {stage.note}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 pl-8">
                <button
                  type="button"
                  onClick={() => onOpenHike(stage.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--season-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--season-primary)] transition-transform active:scale-95"
                >
                  <span>Stage details</span>
                  <ArrowUpRight strokeWidth={2.2} className="h-3 w-3" />
                </button>
                {onLocateOnMap && (
                  <button
                    type="button"
                    onClick={() => onLocateOnMap(stage.mapPinId)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition-transform active:scale-95"
                  >
                    <Compass strokeWidth={2} className="h-3 w-3" />
                    <span>Map</span>
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Brief summary of onward trail */}
          <div className="surface-card flex items-start gap-2.5 rounded-2xl border border-dashed border-[var(--border-strong)] p-3.5">
            <Mountain
              strokeWidth={2}
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]"
            />
            <div className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Onward south:</strong>{" "}
              Cross Tjäktjapasset (1,150 m) → Sälka → Singi. Most hikers branch east to Kebnekaise &amp; Nikkaluokta (~105 km total, ~1 week) or continue south along Kungsleden to Hemavan (440 km).
            </div>
          </div>
        </div>
      </section>

      {/* What's connected to Abisko */}
      <section className="space-y-2">
        <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          Connected to Abisko
        </h2>
        <div className="surface-card divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)]">
          <div className="flex items-start gap-3 p-3.5">
            <TrainFront
              strokeWidth={2}
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Train right to the trailhead.</strong>{" "}
              Get off at <em>Abisko Turiststation</em> — the wooden Kungsleden arch, Naturum visitor centre, shop, and gear rental sit 2 minutes away.
            </div>
          </div>
          <div className="flex items-start gap-3 p-3.5">
            <Home
              strokeWidth={2}
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">STF Mountain Huts.</strong>{" "}
              Bunk beds, kitchens, drying rooms, and wood-fired saunas (Abiskojaure &amp; Alesjaure). Book ahead during peak summer &amp; spring weeks.
            </div>
          </div>
          <div className="flex items-start gap-3 p-3.5">
            <ShieldCheck
              strokeWidth={2}
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
            />
            <div className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Respect Abisko National Park.</strong>{" "}
              The first ~14 km lie inside the park: pitch tents only at Nissunjokk (4 km) or Abiskojaure, keep dogs on a leash, and give Sámi reindeer space.
            </div>
          </div>
        </div>
      </section>

      {/* Verified official links */}
      <div className="flex flex-wrap gap-2 pb-2">
        <a
          href="https://www.swedishtouristassociation.com/trails/kungsleden/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2.5 text-[12px] font-bold text-[var(--text-primary)] transition-transform active:scale-95"
        >
          <span>STF Kungsleden</span>
          <ExternalLink strokeWidth={2} className="h-3.5 w-3.5 opacity-65" />
        </a>
        <a
          href="https://www.sverigesnationalparker.se/en/parks/abisko-national-park"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2.5 text-[12px] font-bold text-[var(--text-primary)] transition-transform active:scale-95"
        >
          <span>National Park</span>
          <ExternalLink strokeWidth={2} className="h-3.5 w-3.5 opacity-65" />
        </a>
      </div>
    </div>
  );
}
