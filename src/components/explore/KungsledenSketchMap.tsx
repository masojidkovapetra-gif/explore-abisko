import { useState } from "react";
import { ArrowDown, Compass, Snowflake, Sun } from "lucide-react";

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
  hasSauna?: boolean;
  hasShop?: boolean;
}

const FONT_SERIF = "'Fraunces', Georgia, 'Times New Roman', serif";
const FONT_SANS = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

const SKETCH_STOPS: SketchStop[] = [
  {
    id: "abisko",
    label: "Abisko",
    x: 156,
    y: 84,
    km: "0 km",
    ele: "385 m",
    kind: "start",
    branch: "shared",
    image: "./images/place-kungsleden.jpg",
    summerFact: "SJ night train drops you 2 min from the wooden Kungsleden arch, Naturum, gear rental & STF hotel.",
    winterFact: "Start of the red-cross (×) winter ski route. Rent touring skis or snowshoes at STF Fjällboden.",
    stageStep: "1",
    mapPinId: "map-kungsleden",
    labelSide: "left",
    dx: -20,
    dy: 0,
  },
  {
    id: "lapporten",
    label: "Lapporten",
    x: 304,
    y: 112,
    km: "View east",
    ele: "950 m",
    kind: "landmark",
    branch: "landmark",
    image: "./images/aurora-lapporten.jpg",
    summerFact: "Iconic U-shaped glacial valley framed between two sweeping peaks east of Abisko — Sweden's most photographed gate.",
    winterFact: "Dramatic frozen skyline visible across Torneträsk & from the ski trail south of Abisko.",
    labelSide: "bottom",
    dy: 16,
  },
  {
    id: "abiskojaure",
    label: "Abiskojaure",
    x: 138,
    y: 170,
    km: "15 km",
    ele: "488 m",
    kind: "hut",
    branch: "shared",
    image: "./images/place-abiskojaure.jpg",
    summerFact: "Lakeside birch-forest cabins with wood-fired sauna & shop at the south end of Abisko NP. Great spot for kokkaffe!",
    winterFact: "First overnight STF hut on the winter ski route (open late Feb – late Apr). Warm sauna & stocked shop.",
    stageStep: "1",
    mapPinId: "map-abiskojaure-cabin",
    labelSide: "right",
    dx: 19,
    dy: -2,
    hasSauna: true,
    hasShop: true,
  },
  {
    id: "alesjaure",
    label: "Alesjaure",
    x: 154,
    y: 262,
    km: "35 km",
    ele: "780 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-alesjaure.jpg",
    summerFact: "Major mountain hub: 76 beds, panoramic sauna, well-stocked shop & optional boat across Lake Alesjaure (-5.5 km).",
    winterFact: "Winter ski trail cuts straight across frozen Lake Alesjaure (Álesjávri) — fast & flat in clear weather!",
    stageStep: "2",
    mapPinId: "map-alesjaure-cabin",
    labelSide: "left",
    dx: -19,
    dy: 0,
    hasSauna: true,
    hasShop: true,
  },
  {
    id: "tjaktja",
    label: "Tjäktja",
    x: 126,
    y: 326,
    km: "48 km",
    ele: "1,000 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-tjaktja.jpg",
    summerFact: "Highest STF cabin on Kungsleden. Pure self-catering — no shop, so buy food in Alesjaure first.",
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
    y: 368,
    km: "52 km",
    ele: "1,150 m",
    kind: "pass",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    summerFact: "Highest pass on the route! Rocky ridge, shelter hut & vast views south down Tjäktjavagge valley.",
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
    y: 420,
    km: "60 km",
    ele: "835 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    summerFact: "Lively alpine cabins with a stocked shop & wood-fired sauna beside a glacial river.",
    winterFact: "Popular spring ski-touring base with shop, sauna & warm drying room.",
    stageStep: "4",
    mapPinId: "map-salka-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
    hasSauna: true,
    hasShop: true,
  },
  {
    id: "singi",
    label: "Singi",
    x: 148,
    y: 476,
    km: "72 km",
    ele: "720 m",
    kind: "fork",
    branch: "shared",
    image: "./images/hut-singi.jpg",
    summerFact: "The big fork! Turn east for Kebnekaise & Nikkaluokta, or continue south toward Saltoluokta.",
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
    x: 230,
    y: 462,
    km: "86 km",
    ele: "690 m",
    kind: "hut",
    branch: "nikkaluokta",
    image: "./images/hut-kebnekaise.jpg",
    summerFact: "Full mountain station below Sweden's highest peak (~2,096 m): restaurant, sauna & outdoor shop.",
    winterFact: "Major spring ski-touring lodge (late Feb – late Apr) with warm meals & showers.",
    stageStep: "6",
    mapPinId: "map-kebnekaise-station",
    labelSide: "top",
    dy: -17,
    hasSauna: true,
    hasShop: true,
  },
  {
    id: "nikkaluokta",
    label: "Nikkaluokta",
    x: 348,
    y: 470,
    km: "105 km",
    ele: "470 m",
    kind: "end-nikka",
    branch: "nikkaluokta",
    image: "./images/place-nikkaluokta.jpg",
    summerFact: "Finish line! Celebrate with a famous reindeer burger, optional boat on Láddjujávri (-5.5 km) & bus to Kiruna.",
    winterFact: "Ski straight over frozen Lake Láddjujávri to Nikkaluokta & the Kiruna bus.",
    stageStep: "7",
    mapPinId: "map-nikkaluokta",
    labelSide: "bottom",
    dx: -4,
    dy: 21,
  },
  {
    id: "kaitumjaure",
    label: "Kaitumjaure",
    x: 120,
    y: 536,
    km: "84 km",
    ele: "580 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-kaitumjaure.jpg",
    summerFact: "Quiet pure Kungsleden valley with scenic lakeside cabins & wood-fired sauna. No shop.",
    winterFact: "Peaceful winter ski hut south of Singi — bring all your own food (no shop).",
    stageStep: "6",
    mapPinId: "map-kaitumjaure-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
    hasSauna: true,
  },
  {
    id: "teusajaure",
    label: "Teusajaure",
    x: 132,
    y: 588,
    km: "93 km",
    ele: "495 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-teusajaure.jpg",
    summerFact: "Cross Lake Teusajaure (Dievssajávri) by free STF rowboat or paid motorboat. No shop.",
    winterFact: "No boats needed — ski straight across frozen Lake Teusajaure along red crosses (×).",
    stageStep: "7",
    mapPinId: "map-teusajaure-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
  },
  {
    id: "saltoluokta",
    label: "Saltoluokta",
    x: 332,
    y: 630,
    km: "109 km",
    ele: "390 m",
    kind: "end-salto",
    branch: "saltoluokta",
    image: "./images/hut-saltoluokta.jpg",
    summerFact: "Walk to Vakkotavare, bus to Kebnats, then sail the historic M/S Langas ferry across Lake Langas.",
    winterFact: "No ferry in winter! Ski or walk the marked ice trail across frozen Lake Langas from Kebnats.",
    stageStep: "8",
    mapPinId: "map-saltoluokta-station",
    labelSide: "top",
    dx: -4,
    dy: -18,
    hasSauna: true,
    hasShop: true,
  },
];

// Tiny charming spruce/birch cluster helper
function LaplandTree({ x, y, s = 1, winter }: { x: number; y: number; s?: number; winter: boolean }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`} opacity={winter ? 0.52 : 0.6}>
      <path d="M 0 -9 L 4.5 -1 L 2 -1 L 5.5 5 L -5.5 5 L -2 -1 L -4.5 -1 Z" fill={winter ? "#8ba3b8" : "#5e7f68"} />
      <rect x="-1" y="5" width="2" height="3" fill={winter ? "#64748b" : "#6b5442"} />
    </g>
  );
}

// Cute tiny red Falu-style STF cabin icon
function StfCabinIcon({ selected, winter }: { selected: boolean; winter: boolean }) {
  const roof = winter ? "#c8322b" : "#b53d2c";
  const body = selected ? roof : "#fffaf3";
  const stroke = selected ? "#5b1912" : roof;
  return (
    <g>
      <path
        d="M -8 0.5 L 0 -7.5 L 8 0.5 L 6.5 0.5 L 6.5 7.5 L -6.5 7.5 L -6.5 0.5 Z"
        fill={body}
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Roof accent */}
      <path d="M -8.6 0.8 L 0 -7.8 L 8.6 0.8" fill="none" stroke={roof} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      {/* Tiny door */}
      <rect x="-1.6" y="3" width="3.2" height="4.4" rx="0.4" fill={selected ? "#fffaf3" : roof} />
    </g>
  );
}

interface KungsledenSketchMapProps {
  activeRoute: RouteOption;
  onSelectRoute: (route: RouteOption) => void;
  onJumpToStage: (step: string) => void;
  onLocateOnMap?: (mapPinId: string) => void;
}

export function KungsledenSketchMap({
  activeRoute,
  onSelectRoute,
  onJumpToStage,
  onLocateOnMap,
}: KungsledenSketchMapProps) {
  const [selectedId, setSelectedId] = useState<string>("singi");
  const [mode, setMode] = useState<TrailSeasonMode>("summer");
  const selected = SKETCH_STOPS.find((s) => s.id === selectedId) ?? SKETCH_STOPS[0];

  const isNikka = activeRoute === "nikkaluokta";
  const isWinter = mode === "winter";
  const accent = isWinter ? "#c8322b" : isNikka ? "#0f766e" : "#a16207";
  const routeStroke = isWinter ? "#c8322b" : "#0f766e";
  const lakeCrossingColor = isWinter ? "#c8322b" : "#0369a1";

  const handleTapStop = (stop: SketchStop) => {
    setSelectedId(stop.id);
    if (stop.branch === "nikkaluokta" && activeRoute !== "nikkaluokta") {
      onSelectRoute("nikkaluokta");
    } else if (stop.branch === "saltoluokta" && activeRoute !== "saltoluokta") {
      onSelectRoute("saltoluokta");
    }
  };

  // Classic Swedish red-cross (×) pole markers along the winter ski route
  const winterCrosses: [number, number][] = [
    [144, 128],
    [176, 224], // Straight across frozen Lake Alesjaure!
    [136, 294],
    [144, 347],
    [142, 395],
    [136, 449],
    ...(isNikka
      ? ([
          [190, 468],
          [289, 469], // Straight across frozen Lake Láddjujávri!
        ] as [number, number][])
      : ([
          [134, 507],
          [125, 563],
          [166, 614], // Straight across frozen Lake Teusajaure!
          [268, 648], // Straight across frozen Lake Langas (no ferry in winter!)
        ] as [number, number][])),
  ];

  return (
    <section
      className="overflow-hidden rounded-[26px] border shadow-sm"
      style={{
        borderColor: isWinter ? "#c5d9ec" : "#d4cfc2",
        background: isWinter ? "#edf4fb" : "#f4efe4",
      }}
    >
      {/* Map Canvas */}
      <div className="relative">
        {/* Clean floating Summer / Winter × switcher */}
        <div
          className="absolute top-3 left-3 z-10 inline-flex rounded-full border border-[#0f172a]/10 bg-white/92 p-0.5 shadow-sm backdrop-blur-xs"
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

        {/* Full-width Bigger Swedish Lapland Editorial Map */}
        <svg
          viewBox="0 0 400 716"
          className="block w-full select-none"
          style={{
            WebkitTapHighlightColor: "transparent",
            fontFamily: FONT_SANS,
          }}
          role="img"
          aria-label={`Kungsleden ${mode} trail map from Abisko to Nikkaluokta and Saltoluokta with lake crossings`}
        >
          <defs>
            <linearGradient id="sl-bg-summer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e3ede8" />
              <stop offset="32%" stopColor="#f2efe5" />
              <stop offset="68%" stopColor="#f5f0e3" />
              <stop offset="100%" stopColor="#e8e3d5" />
            </linearGradient>
            <linearGradient id="sl-bg-winter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9e7f4" />
              <stop offset="45%" stopColor="#edf3fa" />
              <stop offset="100%" stopColor="#f6f9fd" />
            </linearGradient>
            <linearGradient id="sl-water-summer" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#85c4db" />
              <stop offset="100%" stopColor="#65aec9" />
            </linearGradient>
            <linearGradient id="sl-water-winter" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#cfe3f4" />
              <stop offset="100%" stopColor="#dfedf8" />
            </linearGradient>
            <filter id="sl-pin-shadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="1.4" stdDeviation="1.4" floodColor="#1c1917" floodOpacity="0.24" />
            </filter>
          </defs>

          {/* Background parchment / Arctic snowfield */}
          <rect
            x="0"
            y="0"
            width="400"
            height="716"
            fill={isWinter ? "url(#sl-bg-winter)" : "url(#sl-bg-summer)"}
          />

          {/* Soft hypsometric fjäll elevation bands */}
          <path
            d="M 0 218 C 82 188, 134 228, 188 202 C 254 168, 316 196, 400 164 L 400 454 C 318 430, 258 398, 188 422 C 118 446, 56 410, 0 426 Z"
            fill={isWinter ? "rgba(148,163,184,0.12)" : "rgba(138,125,104,0.08)"}
          />
          <path
            d="M 28 292 C 102 256, 162 298, 224 268 C 290 236, 338 274, 400 254 L 400 402 C 330 390, 268 358, 198 380 C 128 402, 70 368, 28 388 Z"
            fill={isWinter ? "rgba(148,163,184,0.09)" : "rgba(138,125,104,0.07)"}
          />

          {/* Delicate topographic contour lines */}
          <g
            fill="none"
            stroke={isWinter ? "#94a3b8" : "#9c9382"}
            strokeOpacity={isWinter ? 0.24 : 0.22}
            strokeWidth="0.9"
          >
            <path d="M -8 134 C 66 112, 134 152, 220 130 S 332 108, 408 140" />
            <path d="M -8 190 C 70 164, 142 206, 224 182 S 338 164, 408 194" />
            <path d="M -8 258 C 78 228, 140 278, 232 248 S 336 228, 408 264" />
            <path d="M -8 326 C 72 296, 132 346, 236 318 S 342 296, 408 332" />
            <path d="M -8 394 C 72 366, 138 416, 240 384 S 344 366, 408 400" />
            <path d="M -8 518 C 70 490, 140 542, 246 512 S 346 496, 408 528" />
            <path d="M -8 582 C 78 552, 144 606, 238 576 S 346 558, 408 594" />
          </g>

          {/* Subtle river threads */}
          <g
            fill="none"
            stroke={isWinter ? "#93c5fd" : "#5ca5bf"}
            strokeOpacity="0.48"
            strokeWidth="1.25"
            strokeLinecap="round"
          >
            <path d="M 134 166 C 122 134, 144 104, 152 54" />
            <path d="M 142 384 C 150 416, 140 448, 150 490" />
            <path d="M 164 472 C 204 460, 238 464, 266 470" />
            <path d="M 150 562 C 158 574, 166 588, 174 600" />
          </g>

          {/* Little birch/pine forests (Swedish Lapland texture!) */}
          <LaplandTree x={64} y={114} s={0.95} winter={isWinter} />
          <LaplandTree x={78} y={124} s={0.82} winter={isWinter} />
          <LaplandTree x={54} y={132} s={0.78} winter={isWinter} />
          <LaplandTree x={198} y={142} s={0.88} winter={isWinter} />
          <LaplandTree x={212} y={150} s={0.74} winter={isWinter} />
          <LaplandTree x={56} y={562} s={0.9} winter={isWinter} />
          <LaplandTree x={70} y={572} s={0.75} winter={isWinter} />
          <LaplandTree x={358} y={584} s={0.9} winter={isWinter} />
          <LaplandTree x={372} y={594} s={0.76} winter={isWinter} />
          <LaplandTree x={346} y={598} s={0.72} winter={isWinter} />

          {/* Abisko National Park boundary */}
          <path
            d="M 42 78 C 42 58, 224 58, 230 92 C 236 144, 214 190, 148 196 C 84 202, 42 162, 42 78 Z"
            fill={isWinter ? "rgba(15,118,110,0.035)" : "rgba(15,118,110,0.065)"}
            stroke="rgba(15,118,110,0.32)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x="52"
            y="174"
            fontSize="6.8"
            fontWeight="800"
            fill="#0f766e"
            opacity="0.72"
            letterSpacing="0.8"
            style={{ pointerEvents: "none" }}
          >
            ABISKO NP
          </text>

          {/* 1. LAKE TORNETRÄSK (top) */}
          <path
            d="M 0 12 C 68 0, 144 28, 216 18 C 288 8, 344 24, 400 12 L 400 50 C 338 62, 268 46, 200 54 C 132 62, 62 44, 0 54 Z"
            fill={isWinter ? "url(#sl-water-winter)" : "url(#sl-water-summer)"}
            stroke={isWinter ? "#90b5d1" : "#4b92ab"}
            strokeWidth="1.2"
          />
          {/* Wave glints (summer) or ice sheen (winter) */}
          {!isWinter ? (
            <g stroke="white" strokeOpacity="0.48" strokeWidth="1" strokeLinecap="round" fill="none">
              <path d="M 88 30 q 6 -2 12 0 t 12 0" />
              <path d="M 304 34 q 5 -2 10 0 t 10 0" />
            </g>
          ) : (
            <path d="M 76 26 L 94 34 L 84 42" stroke="white" strokeOpacity="0.65" strokeWidth="1" fill="none" />
          )}
          <text
            x="224"
            y="34"
            textAnchor="middle"
            fontSize="10.2"
            fontWeight="600"
            fontStyle="italic"
            fill={isWinter ? "#2b5270" : "#0b4b63"}
            style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
          >
            Lake Torneträsk {isWinter ? "(frozen)" : ""}
          </text>

          {/* Malmbanan Railway + Cute Tiny SJ Train */}
          <path
            d="M 0 68 C 86 60, 160 70, 240 66 C 306 62, 354 70, 400 66"
            fill="none"
            stroke="#475569"
            strokeWidth="1.3"
            strokeDasharray="6 4"
            opacity="0.52"
          />
          <g transform="translate(86, 62)" opacity="0.72">
            <rect x="-11" y="-5" width="22" height="7" rx="2" fill="#334155" />
            <rect x="-8" y="-3.2" width="3.8" height="2.6" rx="0.5" fill="#e2e8f0" />
            <rect x="-2" y="-3.2" width="3.8" height="2.6" rx="0.5" fill="#e2e8f0" />
            <rect x="4" y="-3.2" width="3.8" height="2.6" rx="0.5" fill="#e2e8f0" />
            <circle cx="-6" cy="2.8" r="1.4" fill="#0f172a" />
            <circle cx="6" cy="2.8" r="1.4" fill="#0f172a" />
          </g>
          <text
            x="86"
            y="77"
            textAnchor="middle"
            fontSize="5.8"
            fontWeight="700"
            fill="#475569"
            opacity="0.75"
            style={{ pointerEvents: "none" }}
          >
            SJ Night Train
          </text>

          {/* 2. LAKE ALESJAURE (Álesjávri) — CLEAR CROSSING */}
          <g>
            <path
              d="M 152 214 C 170 202, 206 196, 224 210 C 238 220, 228 242, 204 246 C 178 250, 148 240, 148 226 Z"
              fill={isWinter ? "url(#sl-water-winter)" : "url(#sl-water-summer)"}
              stroke={isWinter ? "#90b5d1" : "#4b92ab"}
              strokeWidth="1.2"
            />
            <text
              x="240"
              y="222"
              textAnchor="start"
              fontSize="8.2"
              fontWeight="600"
              fontStyle="italic"
              fill={isWinter ? "#2b5270" : "#0b4b63"}
              style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
            >
              Álesjávri
            </text>
            <text
              x="240"
              y="232"
              textAnchor="start"
              fontSize="6.5"
              fontWeight="700"
              fill={lakeCrossingColor}
              style={{ pointerEvents: "none" }}
            >
              {isWinter ? "Ski over ice (×)" : "Boat -5.5 km"}
            </text>
            {/* Summer boat crossing line */}
            {!isWinter && (
              <path
                d="M 152 212 Q 190 222 158 256"
                fill="none"
                stroke="#0369a1"
                strokeWidth="1.9"
                strokeDasharray="3 3.5"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* 3. LAKE LÁDDJUJÁVRI (Kebnekaise – Nikkaluokta) — CLEAR CROSSING */}
          <g>
            <ellipse
              cx="290"
              cy="470"
              rx="34"
              ry="12.5"
              transform="rotate(3 290 470)"
              fill={isWinter ? "url(#sl-water-winter)" : "url(#sl-water-summer)"}
              stroke={isWinter ? "#90b5d1" : "#4b92ab"}
              strokeWidth="1.2"
            />
            <text
              x="290"
              y="495"
              textAnchor="middle"
              fontSize="8"
              fontWeight="600"
              fontStyle="italic"
              fill={isWinter ? "#2b5270" : "#0b4b63"}
              style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
            >
              Láddjujávri
            </text>
            <text
              x="290"
              y="505"
              textAnchor="middle"
              fontSize="6.3"
              fontWeight="700"
              fill={lakeCrossingColor}
              style={{ pointerEvents: "none" }}
            >
              {isWinter ? "Ice track (×)" : "Boat -5.5 km"}
            </text>
          </g>

          {/* 4. LAKE TEUSAJAURE (Dievssajávri) — CLEAR CROSSING */}
          <g>
            <ellipse
              cx="176"
              cy="606"
              rx="36"
              ry="10.5"
              transform="rotate(10 176 606)"
              fill={isWinter ? "url(#sl-water-winter)" : "url(#sl-water-summer)"}
              stroke={isWinter ? "#90b5d1" : "#4b92ab"}
              strokeWidth="1.2"
            />
            <text
              x="219"
              y="602"
              textAnchor="start"
              fontSize="8"
              fontWeight="600"
              fontStyle="italic"
              fill={isWinter ? "#2b5270" : "#0b4b63"}
              style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
            >
              Teusajaure
            </text>
            <text
              x="219"
              y="612"
              textAnchor="start"
              fontSize="6.3"
              fontWeight="700"
              fill={lakeCrossingColor}
              style={{ pointerEvents: "none" }}
            >
              {isWinter ? "Ice trail (×)" : "STF rowboat"}
            </text>
          </g>

          {/* 5. LAKE LANGAS (Vakkotavare → Kebnats → Saltoluokta) — CLEAR CROSSING */}
          <g>
            <ellipse
              cx="278"
              cy="656"
              rx="66"
              ry="15.5"
              transform="rotate(-5 278 656)"
              fill={isWinter ? "url(#sl-water-winter)" : "url(#sl-water-summer)"}
              stroke={isWinter ? "#90b5d1" : "#4b92ab"}
              strokeWidth="1.2"
            />
            <text
              x="278"
              y="679"
              textAnchor="middle"
              fontSize="8.2"
              fontWeight="600"
              fontStyle="italic"
              fill={isWinter ? "#2b5270" : "#0b4b63"}
              style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
            >
              Lake Langas
            </text>
            <text
              x="278"
              y="689"
              textAnchor="middle"
              fontSize="6.2"
              fontWeight="700"
              fill={lakeCrossingColor}
              style={{ pointerEvents: "none" }}
            >
              {isWinter ? "No ferry — ice track (×)" : "Bus → Kebnats + M/S Langas ferry"}
            </text>
          </g>

          {/* Minimalist Nordic Compass Rose */}
          <g transform="translate(362, 86)">
            <circle cx="0" cy="0" r="15" fill="#fffdf9" fillOpacity="0.94" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M 0 -11 L 3.2 2 L 0 -0.6 L -3.2 2 Z" fill={accent} />
            <path d="M 0 11 L 2.2 2 L 0 0.6 L -2.2 2 Z" fill="#94a3b8" />
            <text
              x="0"
              y="-18"
              textAnchor="middle"
              fontSize="8.2"
              fontWeight="700"
              fill="#1c1917"
              style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
            >
              N
            </text>
          </g>

          {/* Shaded Relief Mountain Illustrations (Lapporten & Kebnekaise) */}
          <g transform="translate(268, 74)">
            <path
              d="M 0 32 L 16 5 L 28 22 Q 36 28, 44 22 L 56 5 L 72 32 Z"
              fill={isWinter ? "#dce7f2" : "#cfd7d1"}
              stroke="#475569"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M 16 5 L 28 22 L 20 32 L 0 32 Z" fill="rgba(255,255,255,0.58)" />
            <path d="M 56 5 L 64 32 L 72 32 Z" fill="rgba(15,23,42,0.08)" />
          </g>

          <g transform="translate(206, 368)">
            <path
              d="M 0 42 L 22 4 L 38 28 L 54 12 L 74 42 Z"
              fill={isWinter ? "#d5e2ef" : "#cbd5d0"}
              stroke="#475569"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path d="M 22 4 L 12 42 L 0 42 Z" fill="rgba(255,255,255,0.68)" />
            <path d="M 22 4 L 38 28 L 28 42 L 22 42 Z" fill="rgba(15,23,42,0.08)" />
            <path d="M 15 16 L 22 4 L 29 16 L 23 13 Z" fill="white" />
            <text
              x="36"
              y="-5"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#1e293b"
              style={{ fontFamily: FONT_SERIF, pointerEvents: "none" }}
            >
              Kebnekaise
            </text>
            <text
              x="36"
              y="4"
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="600"
              fill="#475569"
              style={{ fontFamily: FONT_MONO, pointerEvents: "none" }}
            >
              2,096 m · Sweden's roof
            </text>
          </g>

          {/* FUNNY / CHARMING SWEDISH LAPLAND MICRO-DETAILS */}
          {/* 1. Cute reindeer silhouette near Alesjaure/Sälka */}
          <g transform="translate(262, 294)" opacity="0.72">
            <path
              d="M -6 4 L -5 -1 L 3 -1 L 5 4 M -3 4 L -3 9 M 3 4 L 3 9 M -5 -1 L -7 -6 M -7 -6 L -10 -5 M -7 -6 L -8 -10 M -8 -10 L -11 -11 M -8 -10 L -6 -12 M -7 -6 L -5 -10"
              fill="none"
              stroke="#5c4632"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="1"
              y="18"
              textAnchor="middle"
              fontSize="5.6"
              fontWeight="700"
              fontStyle="italic"
              fill="#5c4632"
              style={{ pointerEvents: "none" }}
            >
              reindeer have right of way!
            </text>
          </g>

          {/* 2. Tiny Kokkaffe kettle puffing steam near Abiskojaure */}
          {!isWinter && (
            <g transform="translate(268, 172)" opacity="0.74">
              <path d="M -5 5 L 5 5 L 4 -1 L -4 -1 Z" fill="#334155" />
              <path d="M -4 2 L -7 0" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M -2 -3 Q -3 -6 -1 -8 M 2 -3 Q 3 -6 1 -8" fill="none" stroke="#94a3b8" strokeWidth="0.9" strokeLinecap="round" />
              <text
                x="0"
                y="13"
                textAnchor="middle"
                fontSize="5.5"
                fontWeight="700"
                fontStyle="italic"
                fill="#5c4632"
                style={{ pointerEvents: "none" }}
              >
                fika &amp; kokkaffe
              </text>
            </g>
          )}

          {/* 3. Subtle cute Sámi wooden kåta silhouette near Singi/Kaitumjaure */}
          <g transform="translate(232, 540)" opacity="0.62">
            <path d="M -9 8 L 0 -6 L 9 8 Z" fill="#8b6f4e" stroke="#5c4632" strokeWidth="1" />
            <path d="M -2.5 8 L 0 2 L 2.5 8" fill="#3f3124" />
            <path d="M -3 -8 L 0 -5 M 3 -8 L 0 -5" stroke="#5c4632" strokeWidth="1" strokeLinecap="round" />
          </g>

          {/* 4. Summer mosquito joke near Abiskojaure */}
          {!isWinter && (
            <g transform="translate(216, 186)" opacity="0.55">
              <circle cx="0" cy="0" r="0.9" fill="#334155" />
              <circle cx="5" cy="-3" r="0.8" fill="#334155" />
              <circle cx="3" cy="3" r="0.7" fill="#334155" />
              <text x="8" y="1" fontSize="5.2" fontWeight="700" fontStyle="italic" fill="#475569" style={{ pointerEvents: "none" }}>
                bzz!
              </text>
            </g>
          )}

          {/* 5. Reindeer burger badge in summer near Nikkaluokta */}
          {!isWinter && (
            <text
              x="344"
              y="520"
              textAnchor="middle"
              fontSize="5.8"
              fontWeight="700"
              fontStyle="italic"
              fill="#92400e"
              opacity="0.85"
              style={{ pointerEvents: "none" }}
            >
              famous reindeer burger!
            </text>
          )}

          {/* Vakkotavare road node */}
          <g transform="translate(192, 650)">
            <circle cx="0" cy="0" r="3.6" fill={isWinter ? "#c8322b" : "#0369a1"} stroke="white" strokeWidth="1.5" />
            <text
              x="0"
              y="13"
              textAnchor="middle"
              fontSize="6.7"
              fontWeight="700"
              fill="#334155"
              paintOrder="stroke"
              stroke="white"
              strokeWidth="2.6"
              style={{ pointerEvents: "none" }}
            >
              Vakkotavare
            </text>
          </g>

          {/* Kebnats dock node */}
          <g transform="translate(242, 658)">
            <circle cx="0" cy="0" r="2.8" fill={isWinter ? "#c8322b" : "#0369a1"} stroke="white" strokeWidth="1.2" />
            <text
              x="0"
              y="-6"
              textAnchor="middle"
              fontSize="5.6"
              fontWeight="700"
              fill={lakeCrossingColor}
              paintOrder="stroke"
              stroke="white"
              strokeWidth="2"
              style={{ pointerEvents: "none" }}
            >
              Kebnats
            </text>
          </g>

          {/* SHARED SPINE (Summer hugs shore vs Winter cuts straight over frozen Lake Alesjaure!) */}
          <path
            d={
              isWinter
                ? "M 156 84 C 142 118, 132 142, 138 170 C 148 198, 186 212, 178 232 C 170 248, 162 254, 154 262 C 140 286, 120 302, 126 326 C 134 346, 156 352, 162 368 C 166 388, 120 398, 126 420 C 132 442, 144 456, 148 476"
                : "M 156 84 C 138 118, 128 142, 138 170 C 148 198, 144 218, 146 238 C 148 250, 150 256, 154 262 C 138 286, 120 302, 126 326 C 134 346, 156 352, 162 368 C 168 386, 118 398, 126 420 C 134 442, 142 456, 148 476"
            }
            fill="none"
            stroke="white"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d={
              isWinter
                ? "M 156 84 C 142 118, 132 142, 138 170 C 148 198, 186 212, 178 232 C 170 248, 162 254, 154 262 C 140 286, 120 302, 126 326 C 134 346, 156 352, 162 368 C 166 388, 120 398, 126 420 C 132 442, 144 456, 148 476"
                : "M 156 84 C 138 118, 128 142, 138 170 C 148 198, 144 218, 146 238 C 148 250, 150 256, 154 262 C 138 286, 120 302, 126 326 C 134 346, 156 352, 162 368 C 168 386, 118 398, 126 420 C 134 442, 142 456, 148 476"
            }
            fill="none"
            stroke={routeStroke}
            strokeWidth="3.6"
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
          />

          {/* NIKKALUOKTA BRANCH (Summer shore + blue boat line vs Winter straight across frozen Láddjujávri) */}
          <path
            d={
              isWinter
                ? "M 148 476 C 184 468, 206 462, 230 462 C 266 462, 308 468, 348 470"
                : "M 148 476 C 184 468, 206 462, 230 462 C 260 450, 314 450, 348 470"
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
                ? "M 148 476 C 184 468, 206 462, 230 462 C 266 462, 308 468, 348 470"
                : "M 148 476 C 184 468, 206 462, 230 462 C 260 450, 314 450, 348 470"
            }
            fill="none"
            stroke={routeStroke}
            strokeWidth={isNikka ? 3.6 : 2.2}
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.42}
          />
          {/* Summer boat crossing across Lake Láddjujávri */}
          {!isWinter && (
            <path
              d="M 254 466 Q 290 476 322 468"
              fill="none"
              stroke="#0369a1"
              strokeWidth="2"
              strokeDasharray="3 3.5"
              strokeLinecap="round"
              opacity={isNikka ? 0.95 : 0.45}
            />
          )}

          {/* SALTOLUOKTA BRANCH (through Teusajaure) */}
          <path
            d="M 148 476 C 134 498, 114 514, 120 536 C 126 558, 128 570, 132 588"
            fill="none"
            stroke="white"
            strokeWidth={!isNikka ? 7.5 : 5.5}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.6}
          />
          <path
            d="M 148 476 C 134 498, 114 514, 120 536 C 126 558, 128 570, 132 588"
            fill="none"
            stroke={routeStroke}
            strokeWidth={!isNikka ? 3.6 : 2.2}
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.42}
          />

          {/* Teusajaure lake crossing -> Vakkotavare */}
          <path
            d="M 132 588 C 148 600, 166 610, 174 624 L 192 650"
            fill="none"
            stroke="white"
            strokeWidth={!isNikka ? 6 : 4.5}
            strokeLinecap="round"
            opacity={!isNikka ? 0.95 : 0.55}
          />
          <path
            d="M 132 588 C 148 600, 166 610, 174 624 L 192 650"
            fill="none"
            stroke={lakeCrossingColor}
            strokeWidth={!isNikka ? 2.8 : 1.9}
            strokeDasharray="3.5 4"
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.48}
          />

          {/* Vakkotavare -> Kebnats -> Saltoluokta (Summer: Bus + M/S Langas ferry, Winter: Marked ice track!) */}
          <path
            d="M 192 650 C 212 654, 226 656, 242 658 C 276 654, 304 642, 332 630"
            fill="none"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            opacity={!isNikka ? 0.95 : 0.52}
          />
          <path
            d="M 192 650 C 212 654, 226 656, 242 658 C 276 654, 304 642, 332 630"
            fill="none"
            stroke={lakeCrossingColor}
            strokeWidth={!isNikka ? 2.8 : 1.9}
            strokeDasharray={isWinter ? "4 5" : "3 4.5"}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.48}
          />

          {/* Red-Cross (×) Markers in Winter Mode */}
          {isWinter &&
            winterCrosses.map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`} style={{ pointerEvents: "none" }}>
                <circle r="5.2" fill="white" fillOpacity="0.95" />
                <line x1="-2.9" y1="-2.9" x2="2.9" y2="2.9" stroke="#c8322b" strokeWidth="1.7" strokeLinecap="round" />
                <line x1="2.9" y1="-2.9" x2="-2.9" y2="2.9" stroke="#c8322b" strokeWidth="1.7" strokeLinecap="round" />
              </g>
            ))}

          {/* LABELS LAYER (non-clickable so ONLY icons are tappable!) */}
          <g style={{ pointerEvents: "none" }}>
            {SKETCH_STOPS.map((stop) => {
              const isSelected = stop.id === selected.id;
              const nodeColor =
                stop.kind === "landmark"
                  ? "#475569"
                  : stop.kind === "fork"
                    ? "#6d28d9"
                    : isWinter
                      ? "#c8322b"
                      : "#b53d2c";

              const isDimmed =
                (stop.branch === "nikkaluokta" && !isNikka && !isSelected) ||
                (stop.branch === "saltoluokta" && isNikka && !isSelected);

              const lx = stop.x + (stop.dx ?? 0);
              const ly = stop.y + (stop.dy ?? 0);
              const anchor =
                stop.labelSide === "left"
                  ? "end"
                  : stop.labelSide === "right"
                    ? "start"
                    : "middle";

              return (
                <g key={`lbl-${stop.id}`} style={{ opacity: isDimmed ? 0.56 : 1 }}>
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    fontSize={stop.kind === "landmark" ? "8.8" : "10.6"}
                    fontWeight={isSelected ? "700" : "600"}
                    fill="#1c1917"
                    paintOrder="stroke"
                    stroke={isWinter ? "#f4f8fc" : "#f7f4ec"}
                    strokeWidth="3.6"
                    strokeLinejoin="round"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {stop.label}
                  </text>
                  {stop.kind !== "landmark" && (
                    <text
                      x={lx}
                      y={ly + 10.5}
                      textAnchor={anchor}
                      fontSize="6.7"
                      fontWeight="600"
                      fill={isSelected ? nodeColor : "#57534e"}
                      paintOrder="stroke"
                      stroke={isWinter ? "#f4f8fc" : "#f7f4ec"}
                      strokeWidth="3"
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

          {/* CLICKABLE ICONS ONLY (NO ugly browser focus square!) */}
          {SKETCH_STOPS.map((stop) => {
            const isSelected = stop.id === selected.id;
            const nodeColor =
              stop.kind === "landmark"
                ? "#475569"
                : stop.kind === "fork"
                  ? "#6d28d9"
                  : isWinter
                    ? "#c8322b"
                    : "#b53d2c";

            const isDimmed =
              (stop.branch === "nikkaluokta" && !isNikka && !isSelected) ||
              (stop.branch === "saltoluokta" && isNikka && !isSelected);

            return (
              <g
                key={stop.id}
                onClick={() => handleTapStop(stop)}
                className="outline-none focus:outline-none focus-visible:outline-none"
                style={{
                  cursor: "pointer",
                  opacity: isDimmed ? 0.62 : 1,
                  outline: "none",
                  WebkitTapHighlightColor: "transparent",
                }}
                aria-label={`${stop.label} — ${stop.km}, ${stop.ele}`}
                filter={isSelected ? "url(#sl-pin-shadow)" : undefined}
              >
                {/* Tight icon-only hit target */}
                <circle cx={stop.x} cy={stop.y} r="15" fill="transparent" />

                {/* Soft glowing selection halo (no harsh box!) */}
                {isSelected && (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="13.5"
                    fill={nodeColor}
                    fillOpacity="0.16"
                    stroke={nodeColor}
                    strokeOpacity="0.55"
                    strokeWidth="1.6"
                  />
                )}

                {stop.kind === "start" ? (
                  /* Classic Wooden Kungsleden Portal Arch */
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <rect x="-10" y="-8" width="20" height="16" rx="4" fill="#1c1917" stroke="#fffaf3" strokeWidth="1.8" />
                    <path d="M -5 5 L -5 -3 L 5 -3 L 5 5" fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                ) : stop.kind === "hut" || stop.kind === "end-nikka" || stop.kind === "end-salto" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <StfCabinIcon selected={isSelected} winter={isWinter} />
                  </g>
                ) : stop.kind === "pass" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <path d="M -8 6.5 L 0 -6.5 L 8 6.5 Z" fill={isSelected ? "#1c1917" : "#fffaf3"} stroke="#1c1917" strokeWidth="1.9" strokeLinejoin="round" />
                    <line x1="0" y1="-6.5" x2="0" y2="-13.5" stroke="#1c1917" strokeWidth="1.5" />
                    <path d="M 0 -13.5 L 6.5 -10.5 L 0 -7.5 Z" fill="#c8322b" />
                  </g>
                ) : stop.kind === "fork" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <polygon points="0,-9.5 9.5,0 0,9.5 -9.5,0" fill={isSelected ? "#6d28d9" : "#fffaf3"} stroke="#6d28d9" strokeWidth="2.2" strokeLinejoin="round" />
                  </g>
                ) : (
                  <circle cx={stop.x} cy={stop.y} r="5" fill={isSelected ? "#475569" : "#fffaf3"} stroke="#475569" strokeWidth="1.8" />
                )}
              </g>
            );
          })}

          {/* Subtle Sámi-inspired decorative woven strip at bottom edge */}
          <g transform="translate(0, 712)">
            <rect x="0" y="0" width="100" height="4" fill="#1e3a5f" />
            <rect x="100" y="0" width="100" height="4" fill="#b53d2c" />
            <rect x="200" y="0" width="100" height="4" fill="#d97706" />
            <rect x="300" y="0" width="100" height="4" fill="#0f766e" />
          </g>
        </svg>

        {/* Compact, crisp Legend Bar */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t px-3 py-2 text-[10px] font-bold"
          style={{
            borderColor: isWinter ? "#cbd5e1" : "#dcd5c5",
            background: isWinter ? "rgba(255,255,255,0.88)" : "rgba(255,252,245,0.92)",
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
            {isWinter ? "Winter ski trail (×)" : "Kungsleden"}
          </span>
          <span className="inline-flex items-center gap-1.5" style={{ color: lakeCrossingColor }}>
            <span
              className="inline-block w-4 border-t-2 border-dashed"
              style={{ borderColor: lakeCrossingColor }}
            />
            {isWinter ? "Frozen lake crossing" : "Boat / Bus / Ferry"}
          </span>
          <span className="inline-flex items-center gap-1 text-[#b53d2c]">
            <span className="inline-block h-2 w-2 rotate-45 rounded-[1px] bg-[#b53d2c]" />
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

      {/* Selected Stop Preview Card */}
      <div className="flex items-start gap-3 border-t border-[#d4cfc2] bg-white p-3.5 text-[#1c1917]">
        {selected.image && (
          <img
            src={selected.image}
            alt={selected.label}
            className="night-media-filter h-16 w-20 shrink-0 rounded-xl object-cover shadow-xs"
            loading="lazy"
          />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p
              className="text-[15.5px] leading-tight font-bold text-[#1c1917]"
              style={{ fontFamily: FONT_SERIF }}
            >
              {selected.label}
            </p>
            <span
              className="rounded-full px-2 py-0.5 text-[9.5px] font-semibold"
              style={{
                background: isWinter ? "rgba(200,50,43,0.12)" : "rgba(15,118,110,0.12)",
                color: isWinter ? "#b91c1c" : "#0f766e",
                fontFamily: FONT_MONO,
              }}
            >
              {selected.km} · {selected.ele}
            </span>
          </div>
          <p className="text-[11.8px] leading-relaxed text-[#475569]">
            {isWinter ? selected.winterFact : selected.summerFact}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {selected.stageStep && (
              <button
                type="button"
                onClick={() => onJumpToStage(selected.stageStep!)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold text-white transition-transform active:scale-95"
                style={{ background: accent }}
              >
                <ArrowDown strokeWidth={2.2} className="h-3 w-3" />
                <span>Stage {selected.stageStep}</span>
              </button>
            )}
            {onLocateOnMap && selected.mapPinId && (
              <button
                type="button"
                onClick={() => onLocateOnMap(selected.mapPinId!)}
                className="inline-flex items-center gap-1 rounded-full border border-[#cbd5e1] bg-[#f8fafc] px-2.5 py-1 text-[10.5px] font-bold text-[#0f172a] transition-transform active:scale-95"
              >
                <Compass strokeWidth={2} className="h-3 w-3" />
                <span>GPS Map</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
