import { useState } from "react";
import { Snowflake, Sun } from "lucide-react";

type RouteOption = "nikkaluokta" | "saltoluokta";
type TrailSeasonMode = "summer" | "winter";

interface SketchStop {
  id: string;
  label: string;
  x: number;
  y: number;
  km: string;
  ele: string;
  kind: "start" | "hut" | "pass" | "fork" | "landmark" | "end-nikka" | "end-salto";
  branch: "shared" | "nikkaluokta" | "saltoluokta" | "landmark";
  image?: string;
  summerFact: string;
  winterFact: string;
  stageStep?: string;
  mapPinId?: string;
  labelSide: "left" | "right" | "top" | "bottom";
  dx?: number;
  dy?: number;
  isStation?: boolean;
}

const FONT_SERIF = "'Fraunces', Georgia, 'Times New Roman', serif";
const FONT_SANS = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

const SKETCH_STOPS: SketchStop[] = [
  {
    id: "abisko",
    label: "Abisko",
    x: 158,
    y: 92,
    km: "0 km",
    ele: "385 m",
    kind: "start",
    branch: "shared",
    image: "./images/place-kungsleden-v2.jpg",
    summerFact: "SJ night train drops you 2 min from the wooden Kungsleden portal arch, Naturum, gear rental & STF Turiststation.",
    winterFact: "Start of the Swedish red-cross (×) winter ski route. Rent touring skis or snowshoes at STF Fjällboden.",
    stageStep: "1",
    mapPinId: "map-kungsleden",
    labelSide: "left",
    dx: -20,
    dy: 0,
    isStation: true,
  },
  {
    id: "lapporten",
    label: "Lapporten",
    x: 304,
    y: 120,
    km: "Čuonjávággi",
    ele: "950 m",
    kind: "landmark",
    branch: "landmark",
    image: "./images/aurora-lapporten.jpg",
    summerFact: "Iconic U-shaped glacial valley framed between two sweeping peaks east of Abisko — Lapland's classic silhouette.",
    winterFact: "Dramatic frozen skyline visible across Lake Torneträsk and along the winter ski trail.",
    labelSide: "bottom",
    dy: 17,
  },
  {
    id: "abiskojaure",
    label: "Abiskojaure",
    x: 138,
    y: 176,
    km: "15 km",
    ele: "488 m",
    kind: "hut",
    branch: "shared",
    image: "./images/place-abiskojaure.jpg",
    summerFact: "Lakeside birch-forest STF cabins with wood-fired sauna & shop at the south end of Abisko NP. Perfect for kokkaffe!",
    winterFact: "First overnight STF hut on the winter ski route (late Feb – late Apr). Warm sauna & stocked shop.",
    stageStep: "1",
    mapPinId: "map-abiskojaure-cabin",
    labelSide: "right",
    dx: 19,
    dy: -2,
  },
  {
    id: "alesjaure",
    label: "Alesjaure",
    x: 152,
    y: 268,
    km: "35 km",
    ele: "780 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-alesjaure.jpg",
    summerFact: "Major STF hub (76 beds): panoramic sauna, shop & optional paid motorboat across Lake Alesjaure (-5.5 km, no rowboats).",
    winterFact: "Winter red-cross (×) trail skis straight across frozen Lake Alesjaure (Álesjávri) — fast & flat in clear weather!",
    stageStep: "2",
    mapPinId: "map-alesjaure-cabin",
    labelSide: "left",
    dx: -19,
    dy: 0,
  },
  {
    id: "tjaktja",
    label: "Tjäktja",
    x: 124,
    y: 332,
    km: "48 km",
    ele: "1,000 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-tjaktja.jpg",
    summerFact: "Highest STF cabin on Kungsleden. Pure self-catering — no shop, so buy supplies in Alesjaure first.",
    winterFact: "Exposed high-alpine hut. Carry wind-sack, shovel & extra rations (no shop here).",
    stageStep: "3",
    mapPinId: "map-tjaktja-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
  },
  {
    id: "pass",
    label: "Tjäktjapasset",
    x: 162,
    y: 374,
    km: "52 km",
    ele: "1,150 m",
    kind: "pass",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    summerFact: "Highest pass on the route! Rocky ridge, shelter hut (rastskydd) & sweeping views down Tjäktjavagge valley.",
    winterFact: "Very exposed to whiteouts & avalanche slopes — always check lavinprognoser.se before crossing.",
    stageStep: "4",
    mapPinId: "map-salka-cabin",
    labelSide: "left",
    dx: -19,
    dy: 0,
  },
  {
    id: "salka",
    label: "Sälka",
    x: 126,
    y: 424,
    km: "60 km",
    ele: "835 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    summerFact: "Lively alpine STF cabins with a stocked shop & wood-fired sauna beside a glacial stream.",
    winterFact: "Popular spring ski-touring base with shop, sauna & warm drying room.",
    stageStep: "4",
    mapPinId: "map-salka-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
  },
  {
    id: "singi",
    label: "Singi",
    x: 148,
    y: 480,
    km: "72 km",
    ele: "720 m",
    kind: "fork",
    branch: "shared",
    image: "./images/hut-singi.jpg",
    summerFact: "The big fork! Turn east for Kebnekaise & Nikkaluokta, or continue south along Kungsleden to Saltoluokta.",
    winterFact: "Key winter junction east to Kebnekaise or south to Kaitumjaure. No shop.",
    stageStep: "5",
    mapPinId: "map-singi-cabin",
    labelSide: "left",
    dx: -20,
    dy: 0,
  },
  {
    id: "kebnekaise",
    label: "Kebnekaise",
    x: 228,
    y: 468,
    km: "86 km",
    ele: "690 m",
    kind: "hut",
    branch: "nikkaluokta",
    image: "./images/hut-kebnekaise.jpg",
    summerFact: "Full STF Fjällstation below Sweden's highest peak (~2,096 m): restaurant, sauna & outdoor shop.",
    winterFact: "Major spring ski-touring lodge (late Feb – late Apr) with warm meals & showers.",
    stageStep: "6",
    mapPinId: "map-kebnekaise-station",
    labelSide: "top",
    dy: -24,
    isStation: true,
  },
  {
    id: "nikkaluokta",
    label: "Nikkaluokta",
    x: 350,
    y: 476,
    km: "105 km",
    ele: "470 m",
    kind: "end-nikka",
    branch: "nikkaluokta",
    image: "./images/place-nikkaluokta.jpg",
    summerFact: "Finish line! Famous reindeer burger café, optional paid motorboat on Láddjujávri (-5.5 km, no rowboats) & bus to Kiruna.",
    winterFact: "Winter ski trail crosses straight over frozen Lake Láddjujávri to Nikkaluokta & the Kiruna bus.",
    stageStep: "7",
    mapPinId: "map-nikkaluokta",
    labelSide: "bottom",
    dx: -6,
    dy: 22,
  },
  {
    id: "kaitumjaure",
    label: "Kaitumjaure",
    x: 118,
    y: 540,
    km: "84 km",
    ele: "580 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-kaitumjaure.jpg",
    summerFact: "Quiet pure Kungsleden valley with scenic lakeside STF cabins & wood-fired sauna. No shop.",
    winterFact: "Peaceful winter ski hut south of Singi — bring all your own food (no shop).",
    stageStep: "6",
    mapPinId: "map-kaitumjaure-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
  },
  {
    id: "teusajaure",
    label: "Teusajaure",
    x: 132,
    y: 594,
    km: "93 km",
    ele: "495 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-teusajaure.jpg",
    summerFact: "Cross Lake Teusajaure by STF motorboat service OR free STF rowboats (keep at least 1 boat on each shore). No shop.",
    winterFact: "No boats needed — ski straight across frozen Lake Teusajaure along red crosses (×).",
    stageStep: "7",
    mapPinId: "map-teusajaure-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
  },
  {
    id: "vakkotavare",
    label: "Vakkotavare",
    x: 192,
    y: 644,
    km: "108 km",
    ele: "430 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-saltoluokta.jpg",
    summerFact: "Small STF cabin right by the road! Catch Bus 93 here east to Kebnats, then cross Lake Langas on M/S Langas ferry.",
    winterFact: "STF cabin by the road (late Feb – late Apr). From Kebnats, ski south across frozen Lake Langas or book STF's snowmobile transfer.",
    stageStep: "8",
    mapPinId: "map-saltoluokta-station",
    labelSide: "left",
    dx: -10,
    dy: 18,
  },
  {
    id: "saltoluokta",
    label: "Saltoluokta",
    x: 296,
    y: 682,
    km: "109 km",
    ele: "390 m",
    kind: "end-salto",
    branch: "saltoluokta",
    image: "./images/hut-saltoluokta.jpg",
    summerFact: "Historic STF Fjällstation on the south shore of Lake Langas, reached by Bus 93 to Kebnats + M/S Langas ferry.",
    winterFact: "No ferry in winter! Ski/walk the marked ice trail south from Kebnats across frozen Lake Langas — or book STF's snowmobile service.",
    stageStep: "8",
    mapPinId: "map-saltoluokta-station",
    labelSide: "right",
    dx: 17,
    dy: 1,
    isStation: true,
  },
];

// Layered Swedish mountain birch / spruce icon
function NordicTree({ x, y, s = 1, winter }: { x: number; y: number; s?: number; winter: boolean }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`} opacity={winter ? 0.48 : 0.62}>
      <ellipse cx="0" cy="7.5" rx="4.5" ry="1.2" fill="#1c1917" opacity="0.1" />
      <rect x="-0.9" y="4.5" width="1.8" height="3.2" fill={winter ? "#64748b" : "#5e4633"} />
      <path d="M 0 -10 L 4.6 -2 L 1.8 -2 L 5.8 5 L -5.8 5 L -1.8 -2 L -4.6 -2 Z" fill={winter ? "#92abbf" : "#4f7259"} />
      <path d="M 0 -10 L 2.3 -2 L 0 -2 L 2.9 5 L -0.4 5 Z" fill={winter ? "#c4d7e6" : "#678d71"} opacity="0.55" />
    </g>
  );
}

// Authentic Swedish Falu-red STF wooden cabin with white corner trim & warm amber window
function StfCabinIcon({ selected, winter, isStation }: { selected: boolean; winter: boolean; isStation?: boolean }) {
  const red = winter ? "#c8322b" : "#a93627";
  const body = selected ? red : isStation ? "#fff5eb" : "#fffbf4";
  const trim = selected ? "#fffbf4" : red;
  return (
    <g>
      <ellipse cx="0" cy="8.5" rx="9" ry="2.2" fill="#1c1917" opacity="0.14" />
      {/* Chimney */}
      <rect x="3.2" y="-7.5" width="2.4" height="4.8" fill="#475569" rx="0.3" />
      {/* Walls */}
      <path
        d="M -7.5 0 L 0 -7.2 L 7.5 0 L 7.5 7.5 L -7.5 7.5 Z"
        fill={body}
        stroke={selected ? "#58160f" : red}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* White Swedish corner trim */}
      <line x1="-6.7" y1="0.8" x2="-6.7" y2="7.2" stroke={selected ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.8)"} strokeWidth="0.9" />
      <line x1="6.7" y1="0.8" x2="6.7" y2="7.2" stroke={selected ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.8)"} strokeWidth="0.9" />
      {/* Dark slate pitched roof */}
      <path d="M -9.2 0.8 L 0 -8 L 9.2 0.8" fill="none" stroke={isStation ? "#1e293b" : red} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      {/* Tiny door */}
      <rect x="-1.6" y="3.2" width="3.2" height="4.2" rx="0.3" fill={trim} />
      {/* Warm amber window on stations / larger huts */}
      {isStation && <rect x="-5.2" y="2.2" width="2.4" height="2.4" rx="0.3" fill="#f59e0b" />}
      {isStation && <rect x="2.8" y="2.2" width="2.4" height="2.4" rx="0.3" fill="#f59e0b" />}
    </g>
  );
}

// Tiny Swedish red-boat / motorboat / ferry icon
function BoatGlyph({ x, y, type }: { x: number; y: number; type: "rowboat" | "motorboat" | "ferry" }) {
  if (type === "rowboat") {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <path d="M -5 0 L 5 0 L 3.4 2.8 L -3.4 2.8 Z" fill="#a93627" stroke="white" strokeWidth="0.6" />
        <line x1="-1.5" y1="0.6" x2="-4.8" y2="-2.2" stroke="#5c4632" strokeWidth="0.85" strokeLinecap="round" />
        <line x1="1.5" y1="0.6" x2="4.8" y2="-2.2" stroke="#5c4632" strokeWidth="0.85" strokeLinecap="round" />
      </g>
    );
  }
  if (type === "ferry") {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <path d="M -7 0.5 L 7 0.5 L 5 3.6 L -5.5 3.6 Z" fill="#0f3d57" stroke="white" strokeWidth="0.6" />
        <rect x="-3.5" y="-2.2" width="6.5" height="2.8" rx="0.4" fill="white" stroke="#0f3d57" strokeWidth="0.5" />
        <rect x="0.8" y="-3.8" width="1.6" height="1.8" fill="#a93627" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M -5.5 0.5 L 5.8 0.5 L 4 3.2 L -4.2 3.2 Z" fill="#0369a1" stroke="white" strokeWidth="0.6" />
      <rect x="-2" y="-1.6" width="3.8" height="2.1" rx="0.4" fill="white" stroke="#0369a1" strokeWidth="0.45" />
    </g>
  );
}

interface KungsledenSketchMapProps {
  activeRoute: RouteOption;
  onSelectRoute: (route: RouteOption) => void;
  onOpenHike: (hikeId: string) => void;
}

export function KungsledenSketchMap({
  activeRoute,
  onSelectRoute,
  onOpenHike,
}: KungsledenSketchMapProps) {
  const [mode, setMode] = useState<TrailSeasonMode>("summer");

  const isNikka = activeRoute === "nikkaluokta";
  const isWinter = mode === "winter";
  const accent = isWinter ? "#c8322b" : isNikka ? "#0f766e" : "#a16207";
  const routeStroke = isWinter ? "#c8322b" : "#0f766e";
  const waterInk = isWinter ? "#2b5270" : "#0c4e66";
  const crossingStroke = isWinter ? "#c8322b" : "#0369a1";

  const handleTapStage = (hikeId: string, branch?: "nikkaluokta" | "saltoluokta") => {
    if (branch === "nikkaluokta" && activeRoute !== "nikkaluokta") {
      onSelectRoute("nikkaluokta");
    } else if (branch === "saltoluokta" && activeRoute !== "saltoluokta") {
      onSelectRoute("saltoluokta");
    }
    onOpenHike(hikeId);
  };

  // Authentic Swedish red-cross (×) pole markers along the winter ski route
  const winterCrosses: [number, number][] = [
    [144, 134],
    [182, 232], // Straight across frozen Álesjávri
    [136, 300],
    [144, 353],
    [142, 400],
    [136, 453],
    ...(isNikka
      ? ([
          [188, 474],
          [289, 477], // Straight across frozen Láddjujávri
        ] as [number, number][])
      : ([
          [134, 511],
          [125, 567],
          [166, 616], // Straight across frozen Teusajaure
          [296, 659], // Straight south across frozen Lake Langas (Kebnats → Saltoluokta)
        ] as [number, number][])),
  ];

  return (
    <section
      className="overflow-hidden rounded-[26px] border shadow-sm"
      style={{
        borderColor: isWinter ? "#bdd4ea" : "#cfc8b6",
        background: isWinter ? "#edf4fb" : "#f3ede0",
      }}
    >
      <div className="relative">
        {/* Clean floating Summer / Winter × toggle */}
        <div
          className="absolute top-3.5 left-3.5 z-10 inline-flex rounded-full border border-[#1c1917]/10 bg-white/94 p-0.5 shadow-sm backdrop-blur-xs"
          style={{ fontFamily: FONT_SANS }}
        >
          <button
            type="button"
            onClick={() => setMode("summer")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-all ${
              !isWinter ? "bg-[#0f766e] text-white shadow-xs" : "text-[#475569]"
            }`}
          >
            <Sun strokeWidth={2.2} className="h-3 w-3" />
            <span>Summer</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("winter")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-all ${
              isWinter ? "bg-[#c8322b] text-white shadow-xs" : "text-[#475569]"
            }`}
          >
            <Snowflake strokeWidth={2.2} className="h-3 w-3" />
            <span>Winter ×</span>
          </button>
        </div>

        {/* Illustrated Swedish Lapland Fjällkartan SVG */}
        <svg
          viewBox="0 0 400 726"
          className="block w-full select-none"
          style={{ WebkitTapHighlightColor: "transparent", fontFamily: FONT_SANS }}
          role="img"
          aria-label={`Illustrated Swedish Lapland Kungsleden ${mode} map with lake crossings`}
        >
          <defs>
            <linearGradient id="fj-bg-sum" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dfebe4" />
              <stop offset="28%" stopColor="#f3efe3" />
              <stop offset="68%" stopColor="#f4eee0" />
              <stop offset="100%" stopColor="#e5dece" />
            </linearGradient>
            <linearGradient id="fj-bg-win" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d4e4f3" />
              <stop offset="45%" stopColor="#ecf2f9" />
              <stop offset="100%" stopColor="#f7fafd" />
            </linearGradient>
            <linearGradient id="fj-water-sum" x1="0" y1="0" x2="1" y2="0.6">
              <stop offset="0%" stopColor="#77bcd4" />
              <stop offset="52%" stopColor="#5aa4be" />
              <stop offset="100%" stopColor="#488fa9" />
            </linearGradient>
            <linearGradient id="fj-water-win" x1="0" y1="0" x2="1" y2="0.6">
              <stop offset="0%" stopColor="#c9e0f2" />
              <stop offset="55%" stopColor="#d8e9f6" />
              <stop offset="100%" stopColor="#e5f1fa" />
            </linearGradient>
            <filter id="fj-paper" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="noise" />
              <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
              <feComponentTransfer in="mono" result="faint">
                <feFuncA type="linear" slope="0.04" />
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="faint" mode="multiply" />
            </filter>
            <filter id="fj-shadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="1.4" stdDeviation="1.5" floodColor="#1c1917" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Textured archival map base */}
          <rect
            x="0"
            y="0"
            width="400"
            height="726"
            fill={isWinter ? "url(#fj-bg-win)" : "url(#fj-bg-sum)"}
            filter="url(#fj-paper)"
          />

          {/* Subtle double-rule vintage map border */}
          <rect x="6" y="6" width="388" height="712" rx="14" fill="none" stroke={isWinter ? "#94b4d0" : "#b9b09b"} strokeWidth="1" opacity="0.6" />
          <rect x="10" y="10" width="380" height="704" rx="11" fill="none" stroke={isWinter ? "#94b4d0" : "#b9b09b"} strokeWidth="0.6" strokeDasharray="3 3" opacity="0.45" />

          {/* Hypsometric high-fjäll shading zones */}
          <path
            d="M 10 218 C 88 188, 134 228, 194 198 C 258 164, 316 196, 390 164 L 390 460 C 314 432, 256 398, 188 424 C 118 450, 56 410, 10 426 Z"
            fill={isWinter ? "rgba(148,163,184,0.12)" : "rgba(128,112,88,0.08)"}
          />
          <path
            d="M 32 292 C 102 256, 162 298, 224 268 C 290 236, 336 274, 390 254 L 390 404 C 330 390, 268 358, 198 380 C 128 402, 70 368, 32 388 Z"
            fill={isWinter ? "rgba(148,163,184,0.09)" : "rgba(128,112,88,0.07)"}
          />

          {/* Organic radiating topographic contour rings */}
          <g fill="none" stroke={isWinter ? "#8fa8c2" : "#9c917d"} strokeOpacity={isWinter ? 0.24 : 0.22} strokeWidth="0.85">
            <ellipse cx="268" cy="396" rx="84" ry="52" transform="rotate(-14 268 396)" />
            <ellipse cx="268" cy="396" rx="64" ry="38" transform="rotate(-14 268 396)" />
            <ellipse cx="296" cy="116" rx="66" ry="34" transform="rotate(-8 296 116)" />
            <path d="M 10 144 C 70 122, 134 162, 220 138 S 332 118, 390 148" />
            <path d="M 10 212 C 74 186, 140 226, 226 202 S 336 184, 390 214" />
            <path d="M 10 318 C 72 288, 134 338, 232 310 S 338 290, 390 324" />
            <path d="M 10 524 C 74 494, 142 544, 246 516 S 342 498, 390 532" />
            <path d="M 10 590 C 78 558, 144 612, 240 582 S 340 564, 390 598" />
          </g>

          {/* Subtle alpine rivers */}
          <g fill="none" stroke={isWinter ? "#93c5fd" : "#569eb8"} strokeOpacity="0.5" strokeWidth="1.25" strokeLinecap="round">
            <path d="M 134 172 C 122 140, 142 108, 152 58" />
            <path d="M 142 388 C 150 420, 140 452, 150 494" />
            <path d="M 164 476 C 204 464, 238 468, 266 474" />
            <path d="M 150 566 C 158 580, 166 592, 174 606" />
          </g>

          {/* Abisko National Park boundary */}
          <path
            d="M 42 82 C 42 62, 224 62, 230 96 C 236 148, 214 196, 148 202 C 84 208, 42 166, 42 82 Z"
            fill={isWinter ? "rgba(15,118,110,0.035)" : "rgba(15,118,110,0.065)"}
            stroke="rgba(15,118,110,0.34)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text x="52" y="182" fontSize="6.7" fontWeight="800" fill="#0f766e" opacity="0.76" letterSpacing="0.8" style={{ pointerEvents: "none" }}>
            ABISKO NP
          </text>

          {/* Birch & pine forest clusters */}
          <NordicTree x={60} y={118} s={0.95} winter={isWinter} />
          <NordicTree x={74} y={128} s={0.8} winter={isWinter} />
          <NordicTree x={50} y={136} s={0.76} winter={isWinter} />
          <NordicTree x={198} y={146} s={0.86} winter={isWinter} />
          <NordicTree x={212} y={154} s={0.72} winter={isWinter} />
          <NordicTree x={56} y={568} s={0.9} winter={isWinter} />
          <NordicTree x={70} y={578} s={0.74} winter={isWinter} />
          <NordicTree x={358} y={592} s={0.9} winter={isWinter} />
          <NordicTree x={372} y={602} s={0.75} winter={isWinter} />
          <NordicTree x={346} y={606} s={0.72} winter={isWinter} />

          {/* 1. LAKE TORNETRÄSK — organic fjord silhouette */}
          <path
            d="M 10 20 C 46 10, 92 26, 138 22 C 186 18, 224 28, 272 18 C 318 10, 358 24, 390 16 L 390 52 C 350 62, 304 46, 256 54 C 208 62, 162 46, 118 54 C 74 62, 38 48, 10 56 Z"
            fill={isWinter ? "url(#fj-water-win)" : "url(#fj-water-sum)"}
            stroke={isWinter ? "#8db3d0" : "#3d7f98"}
            strokeWidth="1.2"
          />
          {!isWinter ? (
            <g stroke="white" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" fill="none">
              <path d="M 88 34 q 7 -2.2 14 0 t 14 0" />
              <path d="M 304 38 q 6 -2 12 0 t 12 0" />
            </g>
          ) : (
            <g stroke="white" strokeOpacity="0.7" strokeWidth="1" fill="none">
              <path d="M 74 28 L 94 38 L 82 46" />
              <path d="M 326 26 L 344 36" />
            </g>
          )}
          <text
            x="278"
            y="38"
            textAnchor="middle"
            fontSize="10.4"
            fontWeight="600"
            fontStyle="italic"
            fill={waterInk}
            style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
          >
            Torneträsk {isWinter ? "(ice)" : ""}
          </text>

          {/* Malmbanan Railway + Classic SJ Night Train */}
          <path
            d="M 10 72 C 92 64, 166 74, 246 70 C 306 66, 350 74, 390 70"
            fill="none"
            stroke="#334155"
            strokeWidth="1.35"
            strokeDasharray="6 4"
            opacity="0.54"
          />
          <g transform="translate(82, 66)" opacity="0.82">
            <rect x="-12" y="-5.5" width="24" height="7.5" rx="2" fill="#1e293b" />
            <rect x="-9" y="-3.5" width="4" height="2.7" rx="0.5" fill="#e2e8f0" />
            <rect x="-2.5" y="-3.5" width="4" height="2.7" rx="0.5" fill="#e2e8f0" />
            <rect x="4" y="-3.5" width="4" height="2.7" rx="0.5" fill="#e2e8f0" />
            <rect x="-11" y="0.2" width="22" height="1.1" fill="#f59e0b" opacity="0.8" />
            <circle cx="-7" cy="3" r="1.4" fill="#0f172a" />
            <circle cx="7" cy="3" r="1.4" fill="#0f172a" />
          </g>
          <text x="82" y="81" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="#334155" opacity="0.78" style={{ pointerEvents: "none" }}>
            SJ Train
          </text>

          {/* 2. LAKE ALESJAURE (Álesjávri) — authentic slender curved glacial lake */}
          <g>
            <path
              d="M 148 214 C 166 206, 198 198, 224 204 C 242 208, 248 220, 236 228 C 222 236, 200 234, 184 246 C 170 256, 154 256, 148 246 C 142 236, 140 220, 148 214 Z"
              fill={isWinter ? "url(#fj-water-win)" : "url(#fj-water-sum)"}
              stroke={isWinter ? "#8db3d0" : "#3d7f98"}
              strokeWidth="1.2"
            />
            <path d="M 164 218 C 186 212, 212 210, 228 216" fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
            <text x="250" y="218" textAnchor="start" fontSize="9.2" fontWeight="600" fontStyle="italic" fill={waterInk} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="3.2" strokeLinejoin="round" style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}>
              Álesjávri
            </text>
            <text x="250" y="230" textAnchor="start" fontSize="7" fontWeight="700" fill={crossingStroke} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="2.8" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
              {isWinter ? "Ice ×" : "Boat"}
            </text>
            {!isWinter && (
              <>
                <path d="M 152 216 Q 194 226 160 252" fill="none" stroke="#0369a1" strokeWidth="1.9" strokeDasharray="3 3.5" strokeLinecap="round" />
                <BoatGlyph x={198} y={222} type="motorboat" />
              </>
            )}
          </g>

          {/* 3. LAKE LÁDDJUJÁVRI — label BELOW lake in wide open space (zero overlap with trail!) */}
          <g>
            <path
              d="M 248 474 C 262 464, 286 462, 312 466 C 328 469, 336 476, 330 484 C 322 492, 294 490, 272 487 C 254 485, 240 480, 248 474 Z"
              fill={isWinter ? "url(#fj-water-win)" : "url(#fj-water-sum)"}
              stroke={isWinter ? "#8db3d0" : "#3d7f98"}
              strokeWidth="1.2"
            />
            <ellipse cx="268" cy="477" rx="4.5" ry="1.8" fill={isWinter ? "#dce7f2" : "#cfd6c4"} stroke="#6b7280" strokeWidth="0.4" />
            <text x="282" y="504" textAnchor="middle" fontSize="9.1" fontWeight="600" fontStyle="italic" fill={waterInk} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="3.2" strokeLinejoin="round" style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}>
              Láddjujávri
            </text>
            <text x="282" y="515" textAnchor="middle" fontSize="6.9" fontWeight="700" fill={crossingStroke} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="2.8" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
              {isWinter ? "Ice ×" : "Boat"}
            </text>
          </g>

          {/* 4. LAKE TEUSAJAURE — BOTH STF motorboat service AND free STF rowboats */}
          <g>
            <path
              d="M 136 596 C 148 592, 166 598, 184 602 C 202 606, 220 606, 226 614 C 230 622, 214 628, 194 624 C 174 620, 152 618, 138 612 C 128 608, 128 599, 136 596 Z"
              fill={isWinter ? "url(#fj-water-win)" : "url(#fj-water-sum)"}
              stroke={isWinter ? "#8db3d0" : "#3d7f98"}
              strokeWidth="1.2"
            />
            <text x="234" y="608" textAnchor="start" fontSize="9" fontWeight="600" fontStyle="italic" fill={waterInk} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="3.2" strokeLinejoin="round" style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}>
              Teusajaure
            </text>
            <text x="234" y="619" textAnchor="start" fontSize="6.9" fontWeight="700" fill={crossingStroke} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="2.8" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
              {isWinter ? "Ice ×" : "Boat · Rowboat"}
            </text>
            {!isWinter && (
              <>
                <BoatGlyph x={165} y={606} type="rowboat" />
                <BoatGlyph x={198} y={614} type="motorboat" />
              </>
            )}
          </g>

          {/* 5. LAKE LANGAS (Láŋŋas) — true east–west fjord lake between Kebnats (N) and Saltoluokta (S) */}
          <g>
            <path
              d="M 196 654 C 224 642, 260 638, 304 636 C 338 635, 366 640, 376 650 C 382 658, 366 672, 336 676 C 296 680, 250 676, 212 672 C 192 670, 186 660, 196 654 Z"
              fill={isWinter ? "url(#fj-water-win)" : "url(#fj-water-sum)"}
              stroke={isWinter ? "#8db3d0" : "#3d7f98"}
              strokeWidth="1.2"
            />
            <ellipse cx="346" cy="656" rx="5.5" ry="2.2" fill={isWinter ? "#dce7f2" : "#cfd6c4"} stroke="#6b7280" strokeWidth="0.4" />
            <text x="232" y="692" textAnchor="middle" fontSize="9.1" fontWeight="600" fontStyle="italic" fill={waterInk} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="3.2" strokeLinejoin="round" style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}>
              Lake Langas
            </text>
            <text x="232" y="704" textAnchor="middle" fontSize="6.7" fontWeight="700" fill={crossingStroke} paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="2.8" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
              {isWinter ? "Ice × · Snowmobile" : "M/S Langas Ferry"}
            </text>
          </g>

          {/* Classic Nordic Compass Rose */}
          <g transform="translate(360, 92)">
            <circle cx="0" cy="0" r="15.5" fill="#fffdf9" fillOpacity="0.95" stroke="#b9b09b" strokeWidth="1" />
            <circle cx="0" cy="0" r="12.5" fill="none" stroke="#d4cfc2" strokeWidth="0.6" strokeDasharray="1.5 2" />
            <path d="M 0 -11.5 L 3.2 2 L 0 -0.6 L -3.2 2 Z" fill={accent} />
            <path d="M 0 11.5 L 2.2 2 L 0 0.6 L -2.2 2 Z" fill="#94a3b8" />
            <text x="0" y="-19" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1c1917" style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}>
              N
            </text>
          </g>

          {/* Shaded Relief Mountain Illustrations with Hachures */}
          {/* Lapporten */}
          <g transform="translate(268, 82)">
            <path d="M 0 32 L 16 5 L 28 22 Q 36 28, 44 22 L 56 5 L 72 32 Z" fill={isWinter ? "#d8e5f2" : "#ced5cd"} stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M 16 5 L 28 22 L 20 32 L 0 32 Z" fill="rgba(255,255,255,0.62)" />
            <path d="M 56 5 L 64 32 L 72 32 Z" fill="rgba(15,23,42,0.1)" />
            <path d="M 19 12 L 23 20 M 49 12 L 53 20 M 53 16 L 57 25" stroke="#475569" strokeWidth="0.6" opacity="0.45" />
          </g>

          {/* Kebnekaise Massif */}
          <g transform="translate(206, 374)">
            <path d="M -6 44 L 22 4 L 38 28 L 54 10 L 82 44 Z" fill={isWinter ? "#d1dfee" : "#c9d2cc"} stroke="#475569" strokeWidth="1.25" strokeLinejoin="round" />
            <path d="M 22 4 L 10 44 L -6 44 Z" fill="rgba(255,255,255,0.68)" />
            <path d="M 22 4 L 38 28 L 28 44 L 22 44 Z" fill="rgba(15,23,42,0.1)" />
            <path d="M 13 17 L 22 4 L 30 16 L 23 13 Z" fill="white" />
            <path d="M 48 18 L 54 10 L 60 19 L 54 17 Z" fill="white" opacity="0.88" />
            <path d="M 26 16 L 32 28 M 50 18 L 46 30" stroke="#475569" strokeWidth="0.6" opacity="0.4" />
            <text x="38" y="-5" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#1e293b" style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}>
              Kebnekaise
            </text>
            <text x="38" y="5" textAnchor="middle" fontSize="6.8" fontWeight="600" fill="#475569" style={{ fontFamily: FONT_MONO, pointerEvents: "none" }}>
              2,096 m
            </text>
          </g>

          {/* SWEDISH LAPLAND ICONS (icons speak for themselves — minimal text!) */}
          {/* 1. Reindeer silhouette */}
          <g transform="translate(274, 300)" opacity="0.76">
            <path
              d="M -6 4 L -5 -1 L 3 -1 L 5 4 M -3 4 L -3 9 M 3 4 L 3 9 M -5 -1 L -7 -6 M -7 -6 L -10 -5 M -7 -6 L -8 -10 M -8 -10 L -11 -11 M -8 -10 L -6 -12 M -7 -6 L -5 -10"
              fill="none"
              stroke="#5c4632"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* 2. Steaming kokkaffe kettle (summer) */}
          {!isWinter && (
            <g transform="translate(276, 178)" opacity="0.8">
              <path d="M -5 5 L 5 5 L 4 -1 L -4 -1 Z" fill="#334155" />
              <path d="M -4 2 L -7 0" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M -2 -3 Q -3 -6 -1 -8 M 2 -3 Q 3 -6 1 -8" fill="none" stroke="#94a3b8" strokeWidth="0.9" strokeLinecap="round" />
            </g>
          )}

          {/* 3. Golden cloudberry (hjortron) cluster */}
          {!isWinter && (
            <g transform="translate(216, 548)" opacity="0.86">
              <circle cx="0" cy="0" r="2.5" fill="#f59e0b" />
              <circle cx="2.8" cy="2" r="2.1" fill="#d97706" />
              <circle cx="-2.4" cy="2" r="2.1" fill="#fbbf24" />
              <path d="M -3.5 5.5 Q 0 2.5 3.5 5.5" fill="none" stroke="#4f7259" strokeWidth="1.2" />
            </g>
          )}

          {/* 4. Traditional Sámi goahti */}
          <g transform="translate(246, 548)" opacity="0.72">
            <path d="M -8.5 7.5 L 0 -5.5 L 8.5 7.5 Z" fill="#8b6f4e" stroke="#5c4632" strokeWidth="1" />
            <path d="M -2.2 7.5 L 0 2 L 2.2 7.5" fill="#3f3124" />
            <path d="M -2.8 -7.5 L 0 -4.8 M 2.8 -7.5 L 0 -4.8" stroke="#5c4632" strokeWidth="1" strokeLinecap="round" />
          </g>

          {/* 5. Kebnats ferry dock dot on the NORTH shore of Lake Langas */}
          <g transform="translate(296, 636)">
            <circle cx="0" cy="0" r="3" fill={crossingStroke} stroke="white" strokeWidth="1.3" />
            <text x="5" y="-7.5" textAnchor="start" fontSize="6.4" fontWeight="700" fill="#1c1917" paintOrder="stroke" stroke={isWinter ? "#f4f8fc" : "#f3ede0"} strokeWidth="2.8" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
              Kebnats
            </text>
          </g>

          {/* SHARED SPINE (Summer shore vs Winter red-cross straight over frozen Álesjávri!) */}
          <path
            d={
              isWinter
                ? "M 158 92 C 142 124, 132 148, 138 176 C 148 204, 192 216, 184 236 C 176 252, 162 258, 152 268 C 138 292, 118 308, 124 332 C 132 352, 156 358, 162 374 C 166 394, 120 404, 126 424 C 132 446, 144 460, 148 480"
                : "M 158 92 C 138 124, 128 148, 138 176 C 146 202, 140 224, 142 246 C 144 258, 148 262, 152 268 C 136 292, 118 308, 124 332 C 132 352, 156 358, 162 374 C 168 392, 118 404, 126 424 C 134 446, 142 460, 148 480"
            }
            fill="none"
            stroke="white"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d={
              isWinter
                ? "M 158 92 C 142 124, 132 148, 138 176 C 148 204, 192 216, 184 236 C 176 252, 162 258, 152 268 C 138 292, 118 308, 124 332 C 132 352, 156 358, 162 374 C 166 394, 120 404, 126 424 C 132 446, 144 460, 148 480"
                : "M 158 92 C 138 124, 128 148, 138 176 C 146 202, 140 224, 142 246 C 144 258, 148 262, 152 268 C 136 292, 118 308, 124 332 C 132 352, 156 358, 162 374 C 168 392, 118 404, 126 424 C 134 446, 142 460, 148 480"
            }
            fill="none"
            stroke={routeStroke}
            strokeWidth="3.6"
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
          />

          {/* NIKKALUOKTA BRANCH */}
          <path
            d={
              isWinter
                ? "M 148 480 C 184 472, 206 468, 228 468 C 268 470, 310 476, 350 476"
                : "M 148 480 C 184 472, 206 468, 228 468 C 260 456, 314 456, 350 476"
            }
            fill="none"
            stroke="white"
            strokeWidth={isNikka ? 7.5 : 5.5}
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.6}
          />
          <path
            d={
              isWinter
                ? "M 148 480 C 184 472, 206 468, 228 468 C 268 470, 310 476, 350 476"
                : "M 148 480 C 184 472, 206 468, 228 468 C 260 456, 314 456, 350 476"
            }
            fill="none"
            stroke={routeStroke}
            strokeWidth={isNikka ? 3.6 : 2.2}
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.42}
          />
          {!isWinter && (
            <>
              <path
                d="M 254 475 Q 290 484 324 476"
                fill="none"
                stroke="#0369a1"
                strokeWidth="2"
                strokeDasharray="3 3.5"
                strokeLinecap="round"
                opacity={isNikka ? 0.95 : 0.45}
              />
              <BoatGlyph x={294} y={474} type="motorboat" />
            </>
          )}

          {/* SALTOLUOKTA BRANCH */}
          <path
            d="M 148 480 C 134 504, 112 518, 118 540 C 124 562, 128 576, 132 594"
            fill="none"
            stroke="white"
            strokeWidth={!isNikka ? 7.5 : 5.5}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.6}
          />
          <path
            d="M 148 480 C 134 504, 112 518, 118 540 C 124 562, 128 576, 132 594"
            fill="none"
            stroke={routeStroke}
            strokeWidth={!isNikka ? 3.6 : 2.2}
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.42}
          />

          {/* Teusajaure lake crossing -> Vakkotavare */}
          <path
            d="M 132 594 C 148 604, 166 614, 178 626 L 192 644"
            fill="none"
            stroke="white"
            strokeWidth={!isNikka ? 6 : 4.5}
            strokeLinecap="round"
            opacity={!isNikka ? 0.95 : 0.55}
          />
          <path
            d="M 132 594 C 148 604, 166 614, 178 626 L 192 644"
            fill="none"
            stroke={crossingStroke}
            strokeWidth={!isNikka ? 2.8 : 1.9}
            strokeDasharray="3.5 4"
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.48}
          />

          {/* Road 827: Ritsem ← Vakkotavare → Kebnats → Gällivare */}
          <path
            d="M 10 660 C 78 656, 138 654, 192 644 C 224 636, 260 634, 296 636 C 334 637, 366 636, 390 634"
            fill="none"
            stroke="white"
            strokeWidth="4.4"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M 10 660 C 78 656, 138 654, 192 644 C 224 636, 260 634, 296 636 C 334 637, 366 636, 390 634"
            fill="none"
            stroke="#64748b"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            strokeLinecap="round"
            opacity="0.72"
          />
          <text
            x="22"
            y="671"
            textAnchor="start"
            fontSize="6"
            fontWeight="700"
            fill="#475569"
            paintOrder="stroke"
            stroke={isWinter ? "#f4f8fc" : "#f3ede0"}
            strokeWidth="2.4"
            style={{ pointerEvents: "none" }}
          >
            ← Ritsem
          </text>
          <text
            x="382"
            y="627"
            textAnchor="end"
            fontSize="6"
            fontWeight="700"
            fill="#475569"
            paintOrder="stroke"
            stroke={isWinter ? "#f4f8fc" : "#f3ede0"}
            strokeWidth="2.4"
            style={{ pointerEvents: "none" }}
          >
            Gällivare →
          </text>

          {/* Stage 8 Bus 93 section along Road 827: Vakkotavare → Kebnats */}
          <path
            d="M 192 644 C 224 636, 260 634, 296 636"
            fill="none"
            stroke="white"
            strokeWidth="5.6"
            strokeLinecap="round"
            opacity={!isNikka ? 0.96 : 0.55}
          />
          <path
            d="M 192 644 C 224 636, 260 634, 296 636"
            fill="none"
            stroke="#334155"
            strokeWidth={!isNikka ? 2.4 : 1.6}
            strokeLinecap="round"
            opacity={!isNikka ? 0.92 : 0.45}
          />
          <text
            x="244"
            y="627"
            textAnchor="middle"
            fontSize="6.1"
            fontWeight="800"
            fill="#334155"
            paintOrder="stroke"
            stroke={isWinter ? "#f4f8fc" : "#f3ede0"}
            strokeWidth="2.6"
            style={{ pointerEvents: "none" }}
          >
            Road · Bus 93
          </text>

          {/* Lake Langas crossing (NORTH -> SOUTH): Kebnats -> Saltoluokta */}
          <path
            d="M 296 636 L 296 682"
            fill="none"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            opacity={!isNikka ? 0.95 : 0.52}
          />
          <path
            d="M 296 636 L 296 682"
            fill="none"
            stroke={crossingStroke}
            strokeWidth={!isNikka ? 2.8 : 1.9}
            strokeDasharray={isWinter ? "4 5" : "3 4.5"}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.48}
          />
          {!isWinter && <BoatGlyph x={296} y={656} type="ferry" />}

          {/* Authentic Swedish red-cross (×) pole markers in Winter */}
          {isWinter &&
            winterCrosses.map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`} style={{ pointerEvents: "none" }}>
                <circle r="5.3" fill="white" fillOpacity="0.95" />
                <line x1="-2.9" y1="-2.9" x2="2.9" y2="2.9" stroke="#c8322b" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="2.9" y1="-2.9" x2="-2.9" y2="2.9" stroke="#c8322b" strokeWidth="1.75" strokeLinecap="round" />
              </g>
            ))}

          {/* CLICKABLE TRAIL-ONLY STAGE SEGMENTS (opens each stage directly!) */}
          <g fill="none" stroke="transparent" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round">
            {/* Stage 1: Abisko → Abiskojaure */}
            <path
              d={isWinter ? "M 158 92 C 142 124, 132 148, 138 176" : "M 158 92 C 138 124, 128 148, 138 176"}
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-abiskojaure")}
            >
              <title>Stage 1: Abisko → Abiskojaure</title>
            </path>
            {/* Stage 2: Abiskojaure → Alesjaure */}
            <path
              d={isWinter ? "M 138 176 C 148 204, 192 216, 184 236 C 176 252, 162 258, 152 268" : "M 138 176 C 146 202, 140 224, 142 246 C 144 258, 148 262, 152 268"}
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-alesjaure")}
            >
              <title>Stage 2: Abiskojaure → Alesjaure</title>
            </path>
            {/* Stage 3: Alesjaure → Tjäktja */}
            <path
              d={isWinter ? "M 152 268 C 138 292, 118 308, 124 332" : "M 152 268 C 136 292, 118 308, 124 332"}
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-tjaktja")}
            >
              <title>Stage 3: Alesjaure → Tjäktja</title>
            </path>
            {/* Stage 4: Tjäktja → Tjäktjapasset → Sälka */}
            <path
              d={isWinter ? "M 124 332 C 132 352, 156 358, 162 374 C 166 394, 120 404, 126 424" : "M 124 332 C 132 352, 156 358, 162 374 C 168 392, 118 404, 126 424"}
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-salka")}
            >
              <title>Stage 4: Tjäktja → Sälka</title>
            </path>
            {/* Stage 5: Sälka → Singi */}
            <path
              d={isWinter ? "M 126 424 C 132 446, 144 460, 148 480" : "M 126 424 C 134 446, 142 460, 148 480"}
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-singi")}
            >
              <title>Stage 5: Sälka → Singi</title>
            </path>
            {/* Nikkaluokta Stage 6: Singi → Kebnekaise */}
            <path
              d="M 148 480 C 184 472, 206 468, 228 468"
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-kebnekaise", "nikkaluokta")}
            >
              <title>Stage 6: Singi → Kebnekaise</title>
            </path>
            {/* Nikkaluokta Stage 7: Kebnekaise → Nikkaluokta */}
            <path
              d={isWinter ? "M 228 468 C 268 470, 310 476, 350 476" : "M 228 468 C 260 456, 314 456, 350 476"}
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-nikkaluokta", "nikkaluokta")}
            >
              <title>Stage 7: Kebnekaise → Nikkaluokta</title>
            </path>
            {/* Saltoluokta Stage 6: Singi → Kaitumjaure */}
            <path
              d="M 148 480 C 134 504, 112 518, 118 540"
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-kaitumjaure", "saltoluokta")}
            >
              <title>Stage 6: Singi → Kaitumjaure</title>
            </path>
            {/* Saltoluokta Stage 7: Kaitumjaure → Teusajaure */}
            <path
              d="M 118 540 C 124 562, 128 576, 132 594"
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-teusajaure", "saltoluokta")}
            >
              <title>Stage 7: Kaitumjaure → Teusajaure</title>
            </path>
            {/* Saltoluokta Stage 8: Teusajaure → Vakkotavare → Kebnats → Saltoluokta */}
            <path
              d="M 132 594 C 148 604, 166 614, 178 626 L 192 644 C 224 636, 260 634, 296 636 L 296 682"
              style={{ cursor: "pointer", outline: "none" }}
              onClick={() => handleTapStage("kungsleden-saltoluokta", "saltoluokta")}
            >
              <title>Stage 8: Teusajaure → Saltoluokta</title>
            </path>
          </g>

          {/* NON-CLICKABLE TYPOGRAPHY LAYER */}
          <g style={{ pointerEvents: "none" }}>
            {SKETCH_STOPS.map((stop) => {
              const isDimmed =
                (stop.branch === "nikkaluokta" && !isNikka) ||
                (stop.branch === "saltoluokta" && isNikka);
              const lx = stop.x + (stop.dx ?? 0);
              const ly = stop.y + (stop.dy ?? 0);
              const anchor = stop.labelSide === "left" ? "end" : stop.labelSide === "right" ? "start" : "middle";

              return (
                <g key={`lbl-${stop.id}`} style={{ opacity: isDimmed ? 0.56 : 1 }}>
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    fontSize={stop.kind === "landmark" ? "9.2" : "11.4"}
                    fontWeight="600"
                    fill="#1c1917"
                    paintOrder="stroke"
                    stroke={isWinter ? "#f4f8fc" : "#f7f3ea"}
                    strokeWidth="4"
                    strokeLinejoin="round"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {stop.label}
                  </text>
                  {stop.kind !== "landmark" && (
                    <text
                      x={lx}
                      y={ly + 11.2}
                      textAnchor={anchor}
                      fontSize="7.1"
                      fontWeight="600"
                      fill="#57534e"
                      paintOrder="stroke"
                      stroke={isWinter ? "#f4f8fc" : "#f7f3ea"}
                      strokeWidth="3.2"
                      strokeLinejoin="round"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {stop.km} · {stop.ele}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* NON-CLICKABLE STOP ICONS (tap trail segments only!) */}
          <g style={{ pointerEvents: "none" }}>
            {SKETCH_STOPS.map((stop) => {
              const isDimmed =
                (stop.branch === "nikkaluokta" && !isNikka) ||
                (stop.branch === "saltoluokta" && isNikka);

              return (
                <g key={stop.id} style={{ opacity: isDimmed ? 0.62 : 1 }}>
                  {stop.kind === "start" ? (
                    /* Classic Wooden Kungsleden Portal Arch */
                    <g transform={`translate(${stop.x}, ${stop.y})`}>
                      <rect x="-10.5" y="-8.5" width="21" height="17" rx="4" fill="#1c1917" stroke="#fffbf4" strokeWidth="1.8" />
                      <path d="M -5.5 5.2 L -5.5 -3.2 L 5.5 -3.2 L 5.5 5.2" fill="none" stroke="#f59e0b" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ) : stop.kind === "hut" || stop.kind === "end-nikka" || stop.kind === "end-salto" ? (
                    <g transform={`translate(${stop.x}, ${stop.y})`}>
                      <StfCabinIcon selected={false} winter={isWinter} isStation={stop.isStation} />
                    </g>
                  ) : stop.kind === "pass" ? (
                    /* Classic Swedish mountain cairn / shelter marker */
                    <g transform={`translate(${stop.x}, ${stop.y})`}>
                      <path d="M -8.2 6.8 L 0 -6.8 L 8.2 6.8 Z" fill="#fffbf4" stroke="#1c1917" strokeWidth="1.9" strokeLinejoin="round" />
                      <line x1="0" y1="-6.8" x2="0" y2="-13.8" stroke="#1c1917" strokeWidth="1.5" />
                      <path d="M 0 -13.8 L 6.8 -10.8 L 0 -7.8 Z" fill="#c8322b" />
                    </g>
                  ) : stop.kind === "fork" ? (
                    <g transform={`translate(${stop.x}, ${stop.y})`}>
                      <polygon points="0,-9.5 9.5,0 0,9.5 -9.5,0" fill="#fffbf4" stroke="#6d28d9" strokeWidth="2.2" strokeLinejoin="round" />
                    </g>
                  ) : (
                    <circle cx={stop.x} cy={stop.y} r="5.2" fill="#fffbf4" stroke="#475569" strokeWidth="1.8" />
                  )}
                </g>
              );
            })}
          </g>

          {/* Sámi-inspired woven bottom trim (duodji palette) */}
          <g transform="translate(0, 720)">
            <rect x="0" y="0" width="80" height="6" fill="#1e3a5f" />
            <rect x="80" y="0" width="80" height="6" fill="#a93627" />
            <rect x="160" y="0" width="80" height="6" fill="#d97706" />
            <rect x="240" y="0" width="80" height="6" fill="#0f766e" />
            <rect x="320" y="0" width="80" height="6" fill="#1e3a5f" />
          </g>
        </svg>

        {/* Crisp Legend Bar */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t px-3 py-2 text-[10px] font-bold"
          style={{
            borderColor: isWinter ? "#cbd5e1" : "#dcd5c5",
            background: isWinter ? "rgba(255,255,255,0.9)" : "rgba(255,252,245,0.94)",
            color: "#334155",
            fontFamily: FONT_SANS,
          }}
        >
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block w-4 rounded-full"
              style={{
                height: isWinter ? 0 : 2.5,
                background: isWinter ? "transparent" : routeStroke,
                borderTop: isWinter ? `2.5px dashed ${routeStroke}` : undefined,
              }}
            />
            {isWinter ? "Winter ski trail (×)" : "Tap trail for stage"}
          </span>
          <span className="inline-flex items-center gap-1.5" style={{ color: crossingStroke }}>
            <span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: crossingStroke }} />
            {isWinter ? "Ice / Snowmobile" : "Boat / Ferry"}
          </span>
          <span className="inline-flex items-center gap-1 text-[#a93627]">
            <span className="inline-block h-2 w-2 rounded-[1px] bg-[#a93627]" />
            STF hut
          </span>
          <span className="inline-flex items-center gap-1 text-[#6d28d9]">
            <span className="inline-block h-2 w-2 rotate-45 border border-[#6d28d9] bg-white" />
            Fork
          </span>
        </div>

        {isWinter && (
          <div className="border-t border-red-200/80 bg-red-50 px-3.5 py-1.5 text-[10.8px] font-semibold text-red-800">
            Winter huts open late Feb – late Apr/early May. Crosses frozen lakes — check ice &amp; avalanche bulletin first.
          </div>
        )}
      </div>
    </section>
  );
}
