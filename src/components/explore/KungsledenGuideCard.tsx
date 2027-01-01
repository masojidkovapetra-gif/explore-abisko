import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bus,
  Clock,
  Compass,
  ExternalLink,
  Flame,
  Home,
  MapPin,
  Mountain,
  ShieldCheck,
  Ship,
  ShoppingBag,
  Snowflake,
  Sun,
  TrainFront,
  TrendingUp,
  Utensils,
} from "lucide-react";
import { KungsledenGateIcon } from "@/components/icons/AbiskoIcons";
import { getSeasonalPhoto } from "@/lib/seasons";
import type { SeasonId } from "@/lib/types";
import { KungsledenSketchMap } from "@/components/explore/KungsledenSketchMap";

type RouteOption = "nikkaluokta" | "saltoluokta";

interface StageItem {
  step: string;
  id?: string;
  mapPinId?: string;
  title: string;
  distance: string;
  duration: string;
  elevation: string;
  difficulty: "Easy–Mod" | "Moderate" | "Challenging";
  image?: string;
  winterImage?: string;
  shared?: boolean;
  isFork?: boolean;
  note: string;
  amenities: {
    label: string;
    icon: "shop" | "sauna" | "boat" | "bus" | "food" | "pass" | "park" | "noshop";
  }[];
}

const SHARED_STAGES: StageItem[] = [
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
    shared: true,
    note: "Starts at the wooden Kungsleden portal arch. Birch forest, Abiskojåkka river & Marble Quarry lead to cozy lakeside cabins.",
    amenities: [
      { label: "National Park", icon: "park" },
      { label: "Shop", icon: "shop" },
      { label: "Sauna", icon: "sauna" },
    ],
  },
  {
    step: "2",
    id: "kungsleden-alesjaure",
    mapPinId: "map-alesjaure-cabin",
    title: "STF Abiskojaure → STF Alesjaure",
    distance: "20.4 km",
    duration: "6–8 h",
    elevation: "+420 m",
    difficulty: "Challenging",
    image: "./images/hut-alesjaure.jpg",
    winterImage: "./images/hut-alesjaure.jpg",
    shared: true,
    note: "Climbs above treeline onto wide Arctic tundra and turquoise alpine lakes. Optional summer boat trims ~5.5 km off Lake Alesjaure.",
    amenities: [
      { label: "Boat shortcut", icon: "boat" },
      { label: "Shop", icon: "shop" },
      { label: "Sauna", icon: "sauna" },
    ],
  },
  {
    step: "3",
    id: "kungsleden-tjaktja",
    mapPinId: "map-tjaktja-cabin",
    title: "STF Alesjaure → STF Tjäktja",
    distance: "12.6 km",
    duration: "4–5 h",
    elevation: "+250 m",
    difficulty: "Moderate",
    image: "./images/hut-tjaktja.jpg",
    winterImage: "./images/hut-tjaktja.jpg",
    shared: true,
    note: "Gentle valley climb to the highest STF cabin on Kungsleden (1,000 m), just below Tjäktja Pass. Stock up at Alesjaure first.",
    amenities: [
      { label: "No shop", icon: "noshop" },
      { label: "1,000 m high", icon: "pass" },
    ],
  },
  {
    step: "4",
    id: "kungsleden-salka",
    mapPinId: "map-salka-cabin",
    title: "STF Tjäktja → STF Sälka",
    distance: "12.1 km",
    duration: "4–5 h",
    elevation: "+150 / -315 m",
    difficulty: "Moderate",
    image: "./images/hut-salka.jpg",
    shared: true,
    note: "The dramatic crest! Climb over rocky Tjäktjapasset (1,150 m) with a shelter hut and wide valley views descending into lush Tjäktjavagge.",
    amenities: [
      { label: "Tjäktja Pass", icon: "pass" },
      { label: "Shop", icon: "shop" },
      { label: "Sauna", icon: "sauna" },
    ],
  },
  {
    step: "5",
    id: "kungsleden-singi",
    mapPinId: "map-singi-cabin",
    title: "STF Sälka → STF Singi",
    distance: "11.7 km",
    duration: "3–4 h",
    elevation: "-100 m",
    difficulty: "Easy–Mod",
    image: "./images/hut-singi.jpg",
    shared: true,
    isFork: true,
    note: "Easy, open valley walk with braided rivers and huge alpine peaks. Singi is the famous fork — turn east to Nikkaluokta or stay south to Salto!",
    amenities: [
      { label: "Trail fork", icon: "pass" },
      { label: "No shop", icon: "noshop" },
    ],
  },
];

const NIKKALUOKTA_BRANCH: StageItem[] = [
  {
    step: "6",
    id: "kungsleden-kebnekaise",
    mapPinId: "map-kebnekaise-station",
    title: "STF Singi → STF Kebnekaise",
    distance: "14.1 km",
    duration: "4–5 h",
    elevation: "+50 / -80 m",
    difficulty: "Moderate",
    image: "./images/hut-kebnekaise.jpg",
    note: "Branches east off Kungsleden through dramatic Ladtjovagge beneath Sweden's highest mountain. Full mountain station with restaurant, shop & sauna.",
    amenities: [
      { label: "Restaurant", icon: "food" },
      { label: "Shop", icon: "shop" },
      { label: "Sauna", icon: "sauna" },
    ],
  },
  {
    step: "7",
    id: "kungsleden-nikkaluokta",
    mapPinId: "map-nikkaluokta",
    title: "STF Kebnekaise → Nikkaluokta",
    distance: "18.4 km",
    duration: "5–6 h",
    elevation: "-220 m",
    difficulty: "Easy–Mod",
    image: "./images/place-nikkaluokta.jpg",
    note: "Walk through birch forests past Lake Láddjujávri (optional boat saves ~5.5 km). Ends at Nikkaluokta with café, famous reindeer burgers & bus to Kiruna.",
    amenities: [
      { label: "Boat shortcut", icon: "boat" },
      { label: "Café", icon: "food" },
      { label: "Bus to Kiruna", icon: "bus" },
    ],
  },
];

const SALTOLUOKTA_BRANCH: StageItem[] = [
  {
    step: "6",
    id: "kungsleden-kaitumjaure",
    mapPinId: "map-kaitumjaure-cabin",
    title: "STF Singi → STF Kaitumjaure",
    distance: "12.3 km",
    duration: "4–5 h",
    elevation: "-130 m",
    difficulty: "Moderate",
    image: "./images/hut-kaitumjaure.jpg",
    note: "Stays on pure Kungsleden south into quieter valleys with big river crossings and birch slopes. Small scenic cabin with wood-fired sauna.",
    amenities: [
      { label: "No shop", icon: "noshop" },
      { label: "Sauna", icon: "sauna" },
    ],
  },
  {
    step: "7",
    id: "kungsleden-teusajaure",
    mapPinId: "map-teusajaure-cabin",
    title: "STF Kaitumjaure → STF Teusajaure",
    distance: "8.6 km",
    duration: "3 h",
    elevation: "-90 m",
    difficulty: "Easy–Mod",
    image: "./images/hut-teusajaure.jpg",
    note: "Short, beautiful forest and ridge walk down to Lake Teusajaure. Cross by free rowboat or STF motorboat (always leave at least one boat on each shore!).",
    amenities: [
      { label: "Row / motorboat", icon: "boat" },
      { label: "No shop", icon: "noshop" },
    ],
  },
  {
    step: "8",
    id: "kungsleden-saltoluokta",
    mapPinId: "map-saltoluokta-station",
    title: "STF Teusajaure → Vakkotavare → Salto",
    distance: "14.5 km + bus/boat",
    duration: "5–6 h",
    elevation: "+450 / -520 m",
    difficulty: "Challenging",
    image: "./images/hut-saltoluokta.jpg",
    note: "Steep climb over the mountain plateau and down to the road at Vakkotavare. Catch the bus to Kebnats, then the M/S Langas boat to historic STF Saltoluokta!",
    amenities: [
      { label: "Bus to Kebnats", icon: "bus" },
      { label: "M/S Langas boat", icon: "boat" },
      { label: "Sauna & dining", icon: "food" },
    ],
  },
];

const ROUTE_META: Record<
  RouteOption,
  {
    label: string;
    shortName: string;
    distance: string;
    days: string;
    accent: string;
    accentSoft: string;
    gradient: string;
    tagline: string;
    exitTitle: string;
    exitBody: string;
    exitNote: string;
    stages: StageItem[];
  }
> = {
  nikkaluokta: {
    label: "Abisko → Nikkaluokta",
    shortName: "Nikkaluokta",
    distance: "105 km",
    days: "5–7 days",
    accent: "#0d9488",
    accentSoft: "rgba(13, 148, 136, 0.14)",
    gradient: "linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #14b8a6 100%)",
    tagline: "Classic 1-week Arctic trek via Kebnekaise — Sweden's highest mountain.",
    exitTitle: "Getting home from Nikkaluokta",
    exitBody: "Direct summer bus (Länstrafiken Norrbotten, Line 92) connects Nikkaluokta to Kiruna train station & airport (~1 h).",
    exitNote: "Popular for first-time multi-day hikers — more hut shops & options.",
    stages: [...SHARED_STAGES, ...NIKKALUOKTA_BRANCH],
  },
  saltoluokta: {
    label: "Abisko → Saltoluokta",
    shortName: "Saltoluokta",
    distance: "109 km",
    days: "6–7 days",
    accent: "#d97706",
    accentSoft: "rgba(217, 119, 6, 0.14)",
    gradient: "linear-gradient(135deg, #78350f 0%, #b45309 55%, #f59e0b 100%)",
    tagline: "Quieter pure Kungsleden south through wild valleys to cozy Saltoluokta.",
    exitTitle: "Getting home from Saltoluokta",
    exitBody: "Bus from Vakkotavare to Kebnats, then the M/S Langas boat across to STF Saltoluokta. Return boat + bus continues to Gällivare.",
    exitNote: "Fewer crowds south of Singi — pack extra food (no shops at Kaitumjaure/Teusajaure).",
    stages: [...SHARED_STAGES, ...SALTOLUOKTA_BRANCH],
  },
};

function AmenityIcon({ type }: { type: StageItem["amenities"][number]["icon"] }) {
  const cls = "h-3 w-3 shrink-0";
  switch (type) {
    case "shop":
      return <ShoppingBag strokeWidth={2.1} className={cls} />;
    case "sauna":
      return <Flame strokeWidth={2.1} className={cls} />;
    case "boat":
      return <Ship strokeWidth={2.1} className={cls} />;
    case "bus":
      return <Bus strokeWidth={2.1} className={cls} />;
    case "food":
      return <Utensils strokeWidth={2.1} className={cls} />;
    case "pass":
      return <Mountain strokeWidth={2.1} className={cls} />;
    case "park":
      return <ShieldCheck strokeWidth={2.1} className={cls} />;
    case "noshop":
      return <ShoppingBag strokeWidth={2.1} className={`${cls} opacity-50`} />;
  }
}

function ElevationProfileSvg({ route }: { route: RouteOption }) {
  const isNikka = route === "nikkaluokta";
  const accent = isNikka ? "#0d9488" : "#d97706";

  const stops = isNikka
    ? [
        { x: 18, y: 80, name: "Abisko", sub: "385 m", align: "start" as const },
        { x: 70, y: 74, name: "Abiskoj.", sub: "488 m", align: "middle" as const },
        { x: 128, y: 53, name: "Alesj.", sub: "780 m", align: "middle" as const },
        { x: 174, y: 37, name: "Tjäktja", sub: "1,000 m", align: "middle" as const },
        { x: 204, y: 24, name: "Pass", sub: "1,150 m", align: "middle" as const },
        { x: 246, y: 50, name: "Singi", sub: "720 m", align: "middle" as const },
        { x: 294, y: 56, name: "Kebne", sub: "690 m", align: "middle" as const },
        { x: 342, y: 76, name: "Nikka", sub: "470 m", align: "end" as const },
      ]
    : [
        { x: 18, y: 80, name: "Abisko", sub: "385 m", align: "start" as const },
        { x: 66, y: 74, name: "Abiskoj.", sub: "488 m", align: "middle" as const },
        { x: 120, y: 53, name: "Alesj.", sub: "780 m", align: "middle" as const },
        { x: 162, y: 37, name: "Tjäktja", sub: "1,000 m", align: "middle" as const },
        { x: 190, y: 24, name: "Pass", sub: "1,150 m", align: "middle" as const },
        { x: 228, y: 50, name: "Singi", sub: "720 m", align: "middle" as const },
        { x: 268, y: 61, name: "Kaitum", sub: "580 m", align: "middle" as const },
        { x: 304, y: 67, name: "Teusa", sub: "495 m", align: "middle" as const },
        { x: 342, y: 77, name: "Salto", sub: "390 m", align: "end" as const },
      ];

  const pathD = stops
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const fillD = `${pathD} L 342 88 L 18 88 Z`;

  return (
    <div className="surface-card overflow-hidden rounded-2xl border border-[var(--border-subtle)] p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <TrendingUp strokeWidth={2.2} className="h-3.5 w-3.5" style={{ color: accent }} />
          <p className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-[var(--text-primary)]">
            Full Elevation Profile
          </p>
        </div>
        <span className="text-[10.5px] font-bold" style={{ color: accent }}>
          {isNikka ? "105 km · Peak 1,150 m" : "109 km · Peak 1,150 m"}
        </span>
      </div>

      <svg
        viewBox="0 0 360 112"
        className="w-full overflow-visible"
        role="img"
        aria-label={`Elevation profile for ${ROUTE_META[route].label}`}
      >
        <defs>
          <linearGradient id={`kungs-fill-${route}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <line x1="16" y1="24" x2="344" y2="24" stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <line x1="16" y1="54" x2="344" y2="54" stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <line x1="16" y1="88" x2="344" y2="88" stroke="var(--border-subtle)" />

        <path d={fillD} fill={`url(#kungs-fill-${route})`} />
        <path
          d={pathD}
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {stops.map((pt) => {
          const isSingi = pt.name === "Singi";
          const isPass = pt.name === "Pass";
          return (
            <g key={pt.name}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isPass || isSingi ? 4.4 : 3.4}
                fill={isPass ? accent : "var(--bg-surface-solid)"}
                stroke={accent}
                strokeWidth="2.2"
              />
              <text
                x={pt.x}
                y={pt.y - 8}
                textAnchor={pt.align}
                fill={isPass ? accent : "var(--text-primary)"}
                fontSize="7.4"
                fontWeight="700"
              >
                {pt.sub}
              </text>
              <text
                x={pt.x}
                y={102}
                textAnchor={pt.align}
                fill={isSingi ? accent : "var(--text-muted)"}
                fontSize="7.8"
                fontWeight={isSingi ? "800" : "600"}
              >
                {pt.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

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
      className="group relative w-full overflow-hidden rounded-[24px] border border-emerald-400/30 bg-[var(--bg-surface-solid)] text-left shadow-md transition-transform active:scale-[0.99]"
    >
      <div className="relative flex min-h-[164px] flex-col justify-between p-4 sm:min-h-[178px]">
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
              "linear-gradient(155deg, rgba(6,24,28,0.42) 0%, rgba(6,22,28,0.72) 50%, rgba(4,16,24,0.94) 100%)",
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
                  : "bg-amber-400/25 text-amber-100 ring-1 ring-amber-300/40"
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

        {/* Title + dual route chips */}
        <div className="relative mt-5 space-y-2.5 text-white">
          <div>
            <h2 className="font-display text-[24px] leading-tight font-extrabold drop-shadow-xs">
              Kungsleden
            </h2>
            <p className="mt-0.5 text-[12px] font-medium text-white/84">
              Full multi-day stage guide, elevation &amp; STF huts
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[10.5px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/30 px-2.5 py-0.5 text-teal-100 ring-1 ring-teal-300/45 backdrop-blur-xs">
              <Mountain strokeWidth={2.1} className="h-3 w-3" />
              Nikkaluokta · 105 km
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/30 px-2.5 py-0.5 text-amber-100 ring-1 ring-amber-300/45 backdrop-blur-xs">
              <Ship strokeWidth={2.1} className="h-3 w-3" />
              Saltoluokta · 109 km
            </span>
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

export function KungsledenDetailView({
  activeSeason,
  onBack,
  onOpenHike,
  onLocateOnMap,
}: KungsledenDetailViewProps) {
  const [route, setRoute] = useState<RouteOption>("nikkaluokta");
  const meta = ROUTE_META[route];
  const heroImg = getSeasonalPhoto("./images/place-kungsleden.jpg", activeSeason);
  const isSnowSeason = activeSeason === "winter" || activeSeason === "spring";

  return (
    <div className="space-y-4">
      {/* Top action bar */}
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
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1.5 text-[11.5px] font-bold shadow-xs transition-transform active:scale-95"
            style={{ color: meta.accent }}
          >
            <MapPin strokeWidth={2.2} className="h-3.5 w-3.5" />
            <span>Open on Map</span>
          </button>
        )}
      </div>

      {/* Cinematic Hero */}
      <article className="surface-card overflow-hidden rounded-[24px] border border-[var(--border-subtle)] shadow-md">
        <div className="relative h-56 w-full sm:h-68">
          <img
            src={heroImg}
            alt="Kungsleden trail starting at Abisko Turiststation"
            className="night-media-filter h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(5,14,24,0.95) 0%, rgba(5,14,24,0.46) 54%, rgba(5,14,24,0.18) 100%)",
            }}
          />
          <div className="absolute inset-x-4 bottom-4 text-white sm:inset-x-5 sm:bottom-5">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ring-1 ring-white/25 backdrop-blur-xs">
              <KungsledenGateIcon strokeWidth={2.2} className="h-3 w-3" />
              <span>The King&apos;s Trail · 440 km Total</span>
            </span>
            <h1 className="font-display text-[29px] leading-[1.05] font-extrabold drop-shadow-sm">
              {meta.label}
            </h1>
            <p className="mt-1 max-w-lg text-[12.5px] leading-snug font-medium text-white/88">
              {meta.tagline}
            </p>
          </div>
        </div>

        {/* Colorful Interactive Route Switcher */}
        <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-2.5">
          {(["nikkaluokta", "saltoluokta"] as const).map((opt) => {
            const active = route === opt;
            const m = ROUTE_META[opt];
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setRoute(opt)}
                className="flex flex-col items-start rounded-2xl border p-3 text-left transition-all active:scale-[0.98]"
                style={
                  active
                    ? {
                        background: m.gradient,
                        borderColor: "transparent",
                        color: "#ffffff",
                        boxShadow: `0 8px 18px -8px ${m.accent}`,
                      }
                    : {
                        background: "var(--bg-surface-subtle)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-primary)",
                      }
                }
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.07em] opacity-85">
                    {opt === "nikkaluokta" ? "Via Kebnekaise" : "Pure Kungsleden"}
                  </span>
                  {opt === "nikkaluokta" ? (
                    <Mountain strokeWidth={2.2} className="h-3.5 w-3.5 opacity-90" />
                  ) : (
                    <Ship strokeWidth={2.2} className="h-3.5 w-3.5 opacity-90" />
                  )}
                </div>
                <span className="mt-1 text-[14px] font-extrabold leading-tight">
                  → {m.shortName}
                </span>
                <span className="mt-0.5 text-[11px] font-semibold opacity-85">
                  {m.distance} · {m.days}
                </span>
              </button>
            );
          })}
        </div>
      </article>

      {/* Charming Interactive Hand-Drawn Trail Map */}
      <KungsledenSketchMap
        activeRoute={route}
        onSelectRoute={setRoute}
        onJumpToStage={(step) => {
          const el = document.getElementById(`kungs-stage-${step}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("target-focus-flash");
            setTimeout(() => el.classList.remove("target-focus-flash"), 1200);
          }
        }}
        onLocateOnMap={onLocateOnMap}
      />

      {/* Elevation Profile for Active Route */}
      <ElevationProfileSvg route={route} />

      {/* Spring & Summer Visual Season Cards */}
      <section className="space-y-2.5">
        <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          Best seasons (Spring &amp; Summer)
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="surface-card overflow-hidden rounded-[20px] border border-[var(--border-subtle)]">
            <div className="relative h-24 w-full">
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
                    "linear-gradient(to top, rgba(6,16,28,0.88) 0%, rgba(6,16,28,0.2) 100%)",
                }}
              />
              <div className="absolute inset-x-3 bottom-2 flex items-center justify-between text-white">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-extrabold">
                  <Snowflake strokeWidth={2.2} className="h-3.5 w-3.5 text-sky-300" />
                  Spring · Ski Tour
                </span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-bold">
                  Late Feb – Apr
                </span>
              </div>
            </div>
            <p className="p-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              Bright <em>vårvinter</em> days across frozen lakes on red-cross winter trails. May is the quiet snowmelt pause.
            </p>
          </div>

          <div className="surface-card overflow-hidden rounded-[20px] border border-[var(--border-subtle)]">
            <div className="relative h-24 w-full">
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
                    "linear-gradient(to top, rgba(6,16,28,0.88) 0%, rgba(6,16,28,0.2) 100%)",
                }}
              />
              <div className="absolute inset-x-3 bottom-2 flex items-center justify-between text-white">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-extrabold">
                  <Sun strokeWidth={2.2} className="h-3.5 w-3.5 text-amber-300" />
                  Summer · Hiking
                </span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-bold">
                  Late Jun – Sep
                </span>
              </div>
            </div>
            <p className="p-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              Snow-free boardwalks, boats &amp; open huts under Midnight Sun — plus golden September colors before mid-Sep closing.
            </p>
          </div>
        </div>
      </section>

      {/* Full Stage-by-Stage Breakdown */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            All {meta.stages.length} stages · {meta.distance}
          </h2>
          <span className="text-[11px] font-bold" style={{ color: meta.accent }}>
            {meta.days}
          </span>
        </div>

        <div className="space-y-2.5">
          {meta.stages.map((stage) => {
            const hasPhoto = Boolean(stage.image);
            return (
              <article
                id={`kungs-stage-${stage.step}`}
                key={`${route}-${stage.step}`}
                className="surface-card overflow-hidden rounded-[22px] border border-[var(--border-subtle)] shadow-xs"
              >
                {hasPhoto ? (
                  <div className="relative h-36 w-full sm:h-40">
                    <img
                      src={
                        isSnowSeason && stage.winterImage
                          ? stage.winterImage
                          : stage.image
                      }
                      alt={stage.title}
                      className="night-media-filter h-full w-full object-cover"
                      loading="lazy"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(6,16,28,0.92) 0%, rgba(6,16,28,0.28) 58%, transparent 100%)",
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-white ring-1 ring-white/20 backdrop-blur-xs">
                      Stage {stage.step}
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
                ) : (
                  <div
                    className="relative overflow-hidden px-3.5 py-3 text-white"
                    style={{
                      background: stage.shared
                        ? "linear-gradient(125deg, #1e293b 0%, #334155 100%)"
                        : meta.gradient,
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 240 60"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute right-0 bottom-0 h-full w-2/3 opacity-20"
                    >
                      <path
                        d="M0 60 L48 28 L92 46 L146 14 L198 38 L240 20 L240 60 Z"
                        fill="white"
                      />
                    </svg>
                    <div className="relative flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                          Stage {stage.step}
                        </span>
                        {stage.isFork && (
                          <span className="rounded-full bg-amber-300/30 px-2 py-0.5 text-[10px] font-bold text-amber-100 ring-1 ring-amber-200/40">
                            Route Fork
                          </span>
                        )}
                      </div>
                      <span className="text-[10.5px] font-bold text-white/90">
                        {stage.difficulty}
                      </span>
                    </div>
                    <h3 className="font-display relative mt-1.5 text-[16px] leading-tight font-extrabold">
                      {stage.title}
                    </h3>
                    <div className="relative mt-1 flex flex-wrap items-center gap-2.5 text-[11px] font-semibold text-white/88">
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
                )}

                <div className="space-y-2.5 p-3.5">
                  <p className="text-[12.2px] leading-relaxed text-[var(--text-secondary)]">
                    {stage.note}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {stage.amenities.map((a) => (
                      <span
                        key={a.label}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--text-secondary)]"
                      >
                        <AmenityIcon type={a.icon} />
                        <span>{a.label}</span>
                      </span>
                    ))}
                  </div>

                  {(stage.id || (onLocateOnMap && stage.mapPinId)) && (
                    <div className="flex items-center gap-2 pt-0.5">
                      {stage.id && (
                        <button
                          type="button"
                          onClick={() => onOpenHike(stage.id!)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-bold text-white transition-transform active:scale-95"
                          style={{ background: meta.accent }}
                        >
                          <span>Stage details &amp; GPX</span>
                          <ArrowUpRight strokeWidth={2.2} className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {onLocateOnMap && stage.mapPinId && (
                        <button
                          type="button"
                          onClick={() => onLocateOnMap(stage.mapPinId!)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-[12px] font-bold text-[var(--text-primary)] transition-transform active:scale-95 ${
                            stage.id ? "" : "flex-1"
                          }`}
                        >
                          <Compass strokeWidth={2} className="h-3.5 w-3.5" />
                          <span>{stage.id ? "Map" : "View on Map"}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Exit Transport Card for Selected Route */}
      <section
        className="overflow-hidden rounded-2xl border p-4 text-white shadow-sm"
        style={{ background: meta.gradient, borderColor: "transparent" }}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/18 backdrop-blur-xs">
            <Bus strokeWidth={2.1} className="h-4.5 w-4.5" />
          </span>
          <div className="space-y-1">
            <p className="text-[13.5px] font-extrabold">{meta.exitTitle}</p>
            <p className="text-[12px] leading-relaxed text-white/90">
              {meta.exitBody}
            </p>
            <p className="pt-0.5 text-[11px] font-semibold text-white/75">
              {meta.exitNote}
            </p>
          </div>
        </div>
      </section>

      {/* Connected to Abisko Essentials */}
      <section className="space-y-2.5">
        <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          Connected to Abisko
        </h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="surface-card rounded-2xl border border-[var(--border-subtle)] p-3.5">
            <span
              className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: meta.accentSoft, color: meta.accent }}
            >
              <TrainFront strokeWidth={2.1} className="h-4 w-4" />
            </span>
            <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
              Train to the arch
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              Step off SJ / Vy at <em>Abisko Turiststation</em> — arch, Naturum &amp; shop are 2 min away.
            </p>
          </div>
          <div className="surface-card rounded-2xl border border-[var(--border-subtle)] p-3.5">
            <span
              className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: meta.accentSoft, color: meta.accent }}
            >
              <Home strokeWidth={2.1} className="h-4 w-4" />
            </span>
            <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
              STF Mountain Huts
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              Kitchens, bunks, dry-rooms &amp; wood saunas. Book ahead in peak spring &amp; summer.
            </p>
          </div>
          <div className="surface-card rounded-2xl border border-[var(--border-subtle)] p-3.5">
            <span
              className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: meta.accentSoft, color: meta.accent }}
            >
              <ShieldCheck strokeWidth={2.1} className="h-4 w-4" />
            </span>
            <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
              Respect the Park
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              First 14 km in Abisko National Park: camp at Nissunjokk or Abiskojaure, leash dogs, respect reindeer.
            </p>
          </div>
        </div>
      </section>

      {/* Official Links */}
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
