import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Compass,
  ExternalLink,
  Home,
  MapPin,
  Mountain,
  ShieldCheck,
  Snowflake,
  Sun,
  TrainFront,
  TrendingUp,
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
      className="group relative w-full overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-left shadow-md transition-transform active:scale-[0.99]"
    >
      <div className="relative flex min-h-[158px] flex-col justify-between p-4 sm:min-h-[172px]">
        <img
          src={heroImg}
          alt="Kungsleden trail starting in Abisko"
          className="night-media-filter absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(155deg, rgba(6,16,28,0.45) 0%, rgba(6,16,28,0.68) 48%, rgba(6,16,28,0.92) 100%)",
          }}
        />

        {/* Top pills */}
        <div className="relative flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white ring-1 ring-white/25 backdrop-blur-xs">
              <KungsledenGateIcon strokeWidth={2.2} className="h-3 w-3" />
              <span>King&apos;s Trail</span>
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-xs ${
                isPrimeSeason
                  ? "bg-emerald-400/30 text-emerald-100 ring-1 ring-emerald-300/45"
                  : "bg-black/35 text-white/90 ring-1 ring-white/20"
              }`}
            >
              {activeSeason === "spring"
                ? "Spring ski season"
                : activeSeason === "summer"
                  ? "Prime hiking"
                  : "Spring & Summer best"}
            </span>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/25 backdrop-blur-xs transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <ArrowUpRight strokeWidth={2.2} className="h-4 w-4" />
          </span>
        </div>

        {/* Title + mini route strip */}
        <div className="relative mt-5 space-y-2 text-white">
          <div>
            <h2 className="font-display text-[21px] leading-tight font-extrabold drop-shadow-xs">
              Kungsleden from Abisko
            </h2>
            <p className="mt-0.5 text-[12px] font-medium text-white/84">
              440 km Arctic trail · STF huts, stages &amp; Abisko basics
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10.5px] font-bold text-white/90">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Abisko
            </span>
            <span className="text-white/45">→</span>
            <span>Abiskojaure</span>
            <span className="text-white/45">→</span>
            <span>Alesjaure</span>
            <span className="text-white/45">→</span>
            <span>Tjäktja</span>
            <span className="text-white/45">→</span>
            <span className="text-white/70">Hemavan</span>
          </div>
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
    distance: "15 km",
    duration: "4–5 h",
    elevation: "+120 m",
    difficulty: "Moderate",
    image: "./images/place-abiskojaure.jpg",
    winterImage: "./images/place-abiskojaure-winter.jpg",
    chips: ["National Park", "Sauna", "Shop"],
    note: "Starts at the famous wooden portal arch. Follows Abiskojåkka river, birch forest & Marble Quarry to cozy lakeside cabins.",
  },
  {
    step: "2",
    id: "kungsleden-alesjaure",
    mapPinId: "map-kungsleden-alesjaure",
    title: "STF Abiskojaure → STF Alesjaure",
    distance: "20.4 km",
    duration: "6–8 h",
    elevation: "+420 m",
    difficulty: "Challenging",
    image: "./images/hut-alesjaure.jpg",
    winterImage: "./images/hut-alesjaure.jpg",
    chips: ["76 beds", "Boat shortcut", "Sauna & Shop"],
    note: "Climbs above treeline onto wide tundra and shimmering alpine lakes. Optional summer boat trims ~5.5 km off Lake Alesjaure.",
  },
  {
    step: "3",
    id: "kungsleden-tjaktja",
    mapPinId: "map-kungsleden-tjaktja",
    title: "STF Alesjaure → STF Tjäktja",
    distance: "12.6 km",
    duration: "4–5 h",
    elevation: "+250 m",
    difficulty: "Moderate",
    image: "./images/hut-tjaktja.jpg",
    winterImage: "./images/hut-tjaktja.jpg",
    chips: ["1,000 m high", "No shop", "Self-catering"],
    note: "Gentle valley climb to Kungsleden's highest STF cabin, just below Tjäktjapasset (1,150 m). Stock up at Alesjaure first.",
  },
] as const;

function ElevationProfileSvg() {
  return (
    <div className="surface-card overflow-hidden rounded-2xl border border-[var(--border-subtle)] p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <TrendingUp
            strokeWidth={2.2}
            className="h-3.5 w-3.5 text-[var(--season-primary)]"
          />
          <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-[var(--text-primary)]">
            Abisko Elevation Profile
          </p>
        </div>
        <span className="text-[10.5px] font-semibold text-[var(--text-muted)]">
          0 → 48 km + Pass
        </span>
      </div>

      <svg
        viewBox="0 0 360 112"
        className="w-full overflow-visible"
        role="img"
        aria-label="Kungsleden elevation profile from Abisko 385 m to Tjäktjapasset 1,150 m"
      >
        <defs>
          <linearGradient id="kungs-elev-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--season-primary)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--season-primary)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle reference lines */}
        <line x1="20" y1="24" x2="340" y2="24" stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <line x1="20" y1="54" x2="340" y2="54" stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <line x1="20" y1="84" x2="340" y2="84" stroke="var(--border-subtle)" />

        {/* Filled ridge */}
        <path
          d="M 24 80 L 106 72 C 138 66, 168 48, 198 46 C 228 44, 256 36, 276 30 L 330 20 L 330 84 L 24 84 Z"
          fill="url(#kungs-elev-fill)"
        />
        {/* Trail line */}
        <path
          d="M 24 80 L 106 72 C 138 66, 168 48, 198 46 C 228 44, 256 36, 276 30 L 330 20"
          fill="none"
          stroke="var(--season-primary)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Stops */}
        {[
          { x: 24, y: 80, name: "Abisko", sub: "385 m", align: "start" as const },
          { x: 106, y: 72, name: "Abiskojaure", sub: "488 m", align: "middle" as const },
          { x: 198, y: 46, name: "Alesjaure", sub: "780 m", align: "middle" as const },
          { x: 276, y: 30, name: "Tjäktja", sub: "1,000 m", align: "middle" as const },
          { x: 330, y: 20, name: "Pass", sub: "1,150 m", align: "end" as const },
        ].map((pt) => (
          <g key={pt.name}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="4.2"
              fill="var(--bg-surface-solid)"
              stroke="var(--season-primary)"
              strokeWidth="2.4"
            />
            <text
              x={pt.x}
              y={pt.y - 9}
              textAnchor={pt.align}
              fill="var(--text-primary)"
              fontSize="8.5"
              fontWeight="700"
            >
              {pt.sub}
            </text>
            <text
              x={pt.x}
              y={99}
              textAnchor={pt.align}
              fill="var(--text-muted)"
              fontSize="9"
              fontWeight="600"
            >
              {pt.name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function KungsledenDetailView({
  activeSeason,
  onBack,
  onOpenHike,
  onLocateOnMap,
}: KungsledenDetailViewProps) {
  const heroImg = getSeasonalPhoto("./images/place-kungsleden.jpg", activeSeason);
  const isSnowSeason = activeSeason === "winter" || activeSeason === "spring";

  return (
    <div className="space-y-4">
      {/* Minimal icon back button */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to trails"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-[var(--text-primary)] shadow-xs transition-transform active:scale-95"
        >
          <ArrowLeft strokeWidth={2.2} className="h-4 w-4" />
        </button>
        {onLocateOnMap && (
          <button
            type="button"
            onClick={() => onLocateOnMap("map-kungsleden")}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1.5 text-[11.5px] font-bold text-[var(--season-primary)] shadow-xs transition-transform active:scale-95"
          >
            <MapPin strokeWidth={2.2} className="h-3.5 w-3.5" />
            <span>Open on Map</span>
          </button>
        )}
      </div>

      {/* Cinematic Hero */}
      <article className="surface-card overflow-hidden rounded-[24px] border border-[var(--border-subtle)] shadow-md">
        <div className="relative h-60 w-full sm:h-72">
          <img
            src={heroImg}
            alt="Kungsleden trail starting at Abisko Turiststation"
            className="night-media-filter h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(5,14,24,0.94) 0%, rgba(5,14,24,0.45) 52%, rgba(5,14,24,0.18) 100%)",
            }}
          />
          <div className="absolute inset-x-4 bottom-4 text-white sm:inset-x-5 sm:bottom-5">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ring-1 ring-white/25 backdrop-blur-xs">
              <KungsledenGateIcon strokeWidth={2.2} className="h-3 w-3" />
              <span>The King&apos;s Trail · Northern Gateway</span>
            </span>
            <h1 className="font-display text-[30px] leading-[1.05] font-extrabold drop-shadow-sm">
              Kungsleden
            </h1>
            <p className="mt-1 max-w-md text-[13px] leading-snug font-medium text-white/88">
              One of the world&apos;s classic Arctic trails begins 2 minutes behind Abisko Turiststation — running 440 km south through wild Swedish Lapland to Hemavan.
            </p>
          </div>
        </div>

        {/* Clean 4-stat bar */}
        <div className="grid grid-cols-2 gap-px bg-[var(--border-subtle)] sm:grid-cols-4">
          {[
            { label: "Total route", value: "440 km" },
            { label: "Classic week", value: "105 km" },
            { label: "Hut network", value: "STF Cabins" },
            { label: "Best seasons", value: "Spring · Summer" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[var(--bg-surface-solid)] px-3.5 py-3"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.07em] text-[var(--text-muted)]">
                {stat.label}
              </p>
              <p className="mt-0.5 text-[14px] font-extrabold text-[var(--text-primary)]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </article>

      {/* Visual Elevation Profile */}
      <ElevationProfileSvg />

      {/* Spring & Summer Visual Season Cards */}
      <section className="space-y-2.5">
        <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          When to go (Spring &amp; Summer)
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {/* Spring */}
          <div
            className={`surface-card overflow-hidden rounded-[20px] border ${
              activeSeason === "spring"
                ? "border-[var(--season-primary)] ring-1 ring-[var(--season-primary)]/30"
                : "border-[var(--border-subtle)]"
            }`}
          >
            <div className="relative h-28 w-full">
              <img
                src="./images/place-kungsleden-winter.jpg"
                alt="Kungsleden in spring ski touring season"
                className="night-media-filter h-full w-full object-cover"
                loading="lazy"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6,16,28,0.86) 0%, rgba(6,16,28,0.2) 100%)",
                }}
              />
              <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
                <div className="flex items-center gap-1.5">
                  <Snowflake strokeWidth={2.2} className="h-3.5 w-3.5 text-sky-300" />
                  <span className="text-[13.5px] font-extrabold">Spring · Ski Tour</span>
                </div>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold backdrop-blur-xs">
                  Late Feb – Apr
                </span>
              </div>
            </div>
            <p className="p-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">
              Bright <em>vårvinter</em> days across frozen lakes and red-cross winter trails between open STF huts. May is the quiet snowmelt pause before summer.
            </p>
          </div>

          {/* Summer */}
          <div
            className={`surface-card overflow-hidden rounded-[20px] border ${
              activeSeason === "summer"
                ? "border-[var(--season-primary)] ring-1 ring-[var(--season-primary)]/30"
                : "border-[var(--border-subtle)]"
            }`}
          >
            <div className="relative h-28 w-full">
              <img
                src="./images/place-kungsleden.jpg"
                alt="Kungsleden in summer hiking season"
                className="night-media-filter h-full w-full object-cover"
                loading="lazy"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6,16,28,0.86) 0%, rgba(6,16,28,0.2) 100%)",
                }}
              />
              <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
                <div className="flex items-center gap-1.5">
                  <Sun strokeWidth={2.2} className="h-3.5 w-3.5 text-amber-300" />
                  <span className="text-[13.5px] font-extrabold">Summer · Hiking</span>
                </div>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold backdrop-blur-xs">
                  Late Jun – Sep
                </span>
              </div>
            </div>
            <p className="p-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">
              Snow-free boardwalks and alpine tundra under the Midnight Sun — plus golden <em>ruska</em> autumn colors right before huts close mid-September.
            </p>
          </div>
        </div>
      </section>

      {/* Photo-Rich Stage Cards from Abisko */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            First 3 stages from Abisko
          </h2>
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
            48 km total
          </span>
        </div>

        <div className="space-y-3">
          {ABISKO_STAGES.map((stage) => (
            <article
              key={stage.id}
              className="surface-card overflow-hidden rounded-[22px] border border-[var(--border-subtle)] shadow-xs"
            >
              <div className="relative h-36 w-full sm:h-40">
                <img
                  src={isSnowSeason ? stage.winterImage : stage.image}
                  alt={stage.title}
                  className="night-media-filter h-full w-full object-cover"
                  loading="lazy"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(6,16,28,0.9) 0%, rgba(6,16,28,0.28) 58%, transparent 100%)",
                  }}
                />
                <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-white ring-1 ring-white/20 backdrop-blur-xs">
                  <span>Stage {stage.step}</span>
                </div>
                <div className="absolute top-2.5 right-2.5 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-white/95 ring-1 ring-white/20 backdrop-blur-xs">
                  {stage.difficulty}
                </div>
                <div className="absolute inset-x-3.5 bottom-3 text-white">
                  <h3 className="font-display text-[17px] leading-tight font-extrabold drop-shadow-xs">
                    {stage.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2.5 text-[11px] font-semibold text-white/88">
                    <span>{stage.distance}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock strokeWidth={2} className="h-3 w-3" />
                      {stage.duration}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp strokeWidth={2} className="h-3 w-3" />
                      {stage.elevation}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 p-3.5">
                <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  {stage.note}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {stage.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--text-secondary)]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onOpenHike(stage.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-bold text-white transition-transform active:scale-95"
                    style={{ background: "var(--season-primary)" }}
                  >
                    <span>Stage details &amp; GPX</span>
                    <ArrowUpRight strokeWidth={2.2} className="h-3.5 w-3.5" />
                  </button>
                  {onLocateOnMap && (
                    <button
                      type="button"
                      onClick={() => onLocateOnMap(stage.mapPinId)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-[12px] font-bold text-[var(--text-primary)] transition-transform active:scale-95"
                    >
                      <Compass strokeWidth={2} className="h-3.5 w-3.5" />
                      <span>Map</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}

          {/* Onward south card */}
          <div className="surface-card flex items-start gap-3 rounded-2xl border border-dashed border-[var(--border-strong)] p-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--season-primary-soft)] text-[var(--season-primary)]">
              <Mountain strokeWidth={2.1} className="h-4 w-4" />
            </span>
            <div className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Continuing south:</strong>{" "}
              Cross Tjäktjapasset (1,150 m) → Sälka → Singi. Most hikers finish via Kebnekaise &amp; Nikkaluokta (~105 km, 1 week) or continue all the way along Kungsleden to Hemavan (440 km).
            </div>
          </div>
        </div>
      </section>

      {/* What's connected to Abisko */}
      <section className="space-y-2.5">
        <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          Connected to Abisko
        </h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="surface-card rounded-2xl border border-[var(--border-subtle)] p-3.5">
            <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--season-primary-soft)] text-[var(--season-primary)]">
              <TrainFront strokeWidth={2.1} className="h-4 w-4" />
            </span>
            <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
              Train to the arch
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              Step off SJ / Vy at <em>Abisko Turiststation</em> — the trailhead arch, Naturum &amp; shop are 2 min away.
            </p>
          </div>
          <div className="surface-card rounded-2xl border border-[var(--border-subtle)] p-3.5">
            <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--season-primary-soft)] text-[var(--season-primary)]">
              <Home strokeWidth={2.1} className="h-4 w-4" />
            </span>
            <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
              STF Mountain Huts
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              Bunk beds, kitchens, dry-rooms &amp; wood saunas. Book ahead for peak spring and summer weeks.
            </p>
          </div>
          <div className="surface-card rounded-2xl border border-[var(--border-subtle)] p-3.5">
            <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--season-primary-soft)] text-[var(--season-primary)]">
              <ShieldCheck strokeWidth={2.1} className="h-4 w-4" />
            </span>
            <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
              Respect the Park
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              First 14 km are in Abisko National Park: camp only at Nissunjokk or Abiskojaure, leash dogs, respect reindeer.
            </p>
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
