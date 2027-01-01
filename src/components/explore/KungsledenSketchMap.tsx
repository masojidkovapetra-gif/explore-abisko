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
}

const SKETCH_STOPS: SketchStop[] = [
  {
    id: "abisko",
    label: "Abisko",
    x: 158,
    y: 66,
    km: "0 km",
    ele: "385 m",
    kind: "start",
    branch: "shared",
    image: "./images/place-kungsleden.jpg",
    summerFact: "SJ train stops 2 min from the wooden Kungsleden arch, Naturum, gear rental & STF hotel.",
    winterFact: "Start of the red-cross (×) winter ski route. Rent touring skis or snowshoes at STF Fjällboden.",
    stageStep: "1",
    mapPinId: "map-kungsleden",
    labelSide: "left",
    dx: -16,
    dy: 0,
  },
  {
    id: "lapporten",
    label: "Lapporten",
    x: 280,
    y: 94,
    km: "View east",
    ele: "950 m",
    kind: "landmark",
    branch: "landmark",
    image: "./images/aurora-lapporten.jpg",
    summerFact: "Iconic U-shaped glacial valley framed between two sweeping peaks east of Abisko.",
    winterFact: "Dramatic winter skyline visible across frozen Torneträsk & from the ski trail.",
    labelSide: "bottom",
    dy: 18,
  },
  {
    id: "abiskojaure",
    label: "Abiskojaure",
    x: 146,
    y: 146,
    km: "15 km",
    ele: "488 m",
    kind: "hut",
    branch: "shared",
    image: "./images/place-abiskojaure.jpg",
    summerFact: "Lakeside birch-forest cabins with wood-fired sauna & shop at the south end of Abisko NP.",
    winterFact: "First overnight STF hut on the winter ski route (open late Feb – late Apr). Sauna & shop.",
    stageStep: "1",
    mapPinId: "map-abiskojaure-cabin",
    labelSide: "right",
    dx: 16,
    dy: 0,
  },
  {
    id: "alesjaure",
    label: "Alesjaure",
    x: 164,
    y: 208,
    km: "35 km",
    ele: "780 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-alesjaure.jpg",
    summerFact: "Major hub above treeline: 76 beds, panoramic sauna, shop & optional summer boat (-5.5 km).",
    winterFact: "Winter trail skis straight across frozen Lake Alesjaure — fast & flat in good weather!",
    stageStep: "2",
    mapPinId: "map-alesjaure-cabin",
    labelSide: "right",
    dx: 16,
    dy: 0,
  },
  {
    id: "tjaktja",
    label: "Tjäktja",
    x: 136,
    y: 266,
    km: "48 km",
    ele: "1,000 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-tjaktja.jpg",
    summerFact: "Highest STF cabin on Kungsleden. Pure self-catering — buy food in Alesjaure first.",
    winterFact: "Exposed high-alpine hut. Carry wind-sack, shovel & extra rations (no shop here).",
    stageStep: "3",
    mapPinId: "map-tjaktja-cabin",
    labelSide: "left",
    dx: -16,
    dy: 0,
  },
  {
    id: "pass",
    label: "Tjäktjapasset",
    x: 164,
    y: 302,
    km: "52 km",
    ele: "1,150 m",
    kind: "pass",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    summerFact: "Highest pass on the route! Rocky ridge, shelter hut, and wide views south into Tjäktjavagge.",
    winterFact: "Very exposed to whiteouts & avalanche slopes — check lavinprognoser.se before crossing.",
    stageStep: "4",
    mapPinId: "map-salka-cabin",
    labelSide: "right",
    dx: 16,
    dy: -2,
  },
  {
    id: "salka",
    label: "Sälka",
    x: 138,
    y: 344,
    km: "60 km",
    ele: "835 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    summerFact: "Lively valley cabins with a well-stocked shop & wood-fired sauna by a glacial stream.",
    winterFact: "Popular spring ski-touring base with shop, sauna & warm drying room.",
    stageStep: "4",
    mapPinId: "map-salka-cabin",
    labelSide: "left",
    dx: -16,
    dy: 0,
  },
  {
    id: "singi",
    label: "Singi",
    x: 158,
    y: 392,
    km: "72 km",
    ele: "720 m",
    kind: "fork",
    branch: "shared",
    image: "./images/hut-singi.jpg",
    summerFact: "The big fork: turn east for Kebnekaise & Nikkaluokta, or continue south to Saltoluokta.",
    winterFact: "Junction for winter ski routes east to Kebnekaise or south to Kaitumjaure. No shop.",
    stageStep: "5",
    mapPinId: "map-singi-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
  },
  {
    id: "kebnekaise",
    label: "Kebnekaise",
    x: 244,
    y: 376,
    km: "86 km",
    ele: "690 m",
    kind: "hut",
    branch: "nikkaluokta",
    image: "./images/hut-kebnekaise.jpg",
    summerFact: "Full mountain station below Sweden's highest peak (~2,096 m): dining, sauna & shop.",
    winterFact: "Major spring ski-touring lodge (late Feb – late Apr) with full meals & showers.",
    stageStep: "6",
    mapPinId: "map-kebnekaise-station",
    labelSide: "top",
    dy: -16,
  },
  {
    id: "nikkaluokta",
    label: "Nikkaluokta",
    x: 320,
    y: 398,
    km: "105 km",
    ele: "470 m",
    kind: "end-nikka",
    branch: "nikkaluokta",
    image: "./images/place-nikkaluokta.jpg",
    summerFact: "Finish line! Café with reindeer burgers, boat on Láddjujávri (-5.5 km) & bus to Kiruna.",
    winterFact: "Winter trail skis straight over frozen Lake Láddjujávri to Nikkaluokta & Kiruna bus.",
    stageStep: "7",
    mapPinId: "map-nikkaluokta",
    labelSide: "bottom",
    dy: 22,
  },
  {
    id: "kaitumjaure",
    label: "Kaitumjaure",
    x: 132,
    y: 446,
    km: "84 km",
    ele: "580 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-kaitumjaure.jpg",
    summerFact: "Quiet pure Kungsleden valley with scenic cabins & wood-fired sauna. No shop.",
    winterFact: "Serene winter ski hut south of Singi — bring all your own food (no shop).",
    stageStep: "6",
    mapPinId: "map-kaitumjaure-cabin",
    labelSide: "left",
    dx: -16,
    dy: 0,
  },
  {
    id: "teusajaure",
    label: "Teusajaure",
    x: 146,
    y: 496,
    km: "93 km",
    ele: "495 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-teusajaure.jpg",
    summerFact: "Cross Lake Teusajaure by free STF rowboat or motorboat. No shop.",
    winterFact: "No boats needed — ski straight across frozen Lake Teusajaure along red crosses (×).",
    stageStep: "7",
    mapPinId: "map-teusajaure-cabin",
    labelSide: "left",
    dx: -16,
    dy: 0,
  },
  {
    id: "saltoluokta",
    label: "Saltoluokta",
    x: 274,
    y: 526,
    km: "109 km",
    ele: "390 m",
    kind: "end-salto",
    branch: "saltoluokta",
    image: "./images/hut-saltoluokta.jpg",
    summerFact: "Walk to Vakkotavare, bus to Kebnats, then sail M/S Langas ferry across Lake Langas.",
    winterFact: "No ferry in winter! Ski/walk the marked ice trail across frozen Lake Langas from Kebnats.",
    stageStep: "8",
    mapPinId: "map-saltoluokta-station",
    labelSide: "top",
    dy: -16,
  },
];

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
  const accent = isWinter ? "#dc2626" : isNikka ? "#0f766e" : "#b45309";
  const routeStroke = isWinter ? "#dc2626" : "#0f766e";

  const handleTapStop = (stop: SketchStop) => {
    setSelectedId(stop.id);
    if (stop.branch === "nikkaluokta" && activeRoute !== "nikkaluokta") {
      onSelectRoute("nikkaluokta");
    } else if (stop.branch === "saltoluokta" && activeRoute !== "saltoluokta") {
      onSelectRoute("saltoluokta");
    }
  };

  // Little red-cross markers along winter trail
  const winterCrosses: [number, number][] = [
    [144, 108],
    [160, 178],
    [146, 236],
    [152, 324],
    [148, 368],
    ...(isNikka
      ? ([[204, 382], [282, 388]] as [number, number][])
      : ([[142, 420], [140, 472], [232, 526]] as [number, number][])),
  ];

  return (
    <section
      className="overflow-hidden rounded-[24px] border shadow-sm"
      style={{
        borderColor: isWinter ? "#bfdbfe" : "#cbd5e1",
        background: isWinter ? "#edf4fb" : "#eef3f4",
      }}
    >
      {/* Clean floating controls directly on map canvas */}
      <div className="relative">
        <div className="absolute top-3 left-3 z-10 inline-flex rounded-full border border-[#0f172a]/10 bg-white/90 p-0.5 shadow-sm backdrop-blur-xs">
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
              isWinter ? "bg-[#dc2626] text-white shadow-xs" : "text-[#475569]"
            }`}
          >
            <Snowflake strokeWidth={2.2} className="h-3 w-3" />
            <span>Winter ×</span>
          </button>
        </div>

        {/* Pro Nordic Topographic SVG */}
        <svg
          viewBox="0 0 368 576"
          className="mx-auto block w-full max-w-[460px] select-none"
          role="img"
          aria-label={`Kungsleden ${mode} trail map from Abisko to Nikkaluokta and Saltoluokta`}
        >
          <defs>
            <linearGradient id="topo-bg-summer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dfecea" />
              <stop offset="35%" stopColor="#eef3ef" />
              <stop offset="72%" stopColor="#f4f2ea" />
              <stop offset="100%" stopColor="#e9e4d8" />
            </linearGradient>
            <linearGradient id="topo-bg-winter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dce9f5" />
              <stop offset="45%" stopColor="#edf3f9" />
              <stop offset="100%" stopColor="#f5f8fc" />
            </linearGradient>
            <linearGradient id="water-summer" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8ecae0" />
              <stop offset="100%" stopColor="#72b7d1" />
            </linearGradient>
            <linearGradient id="water-winter" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#cfe3f2" />
              <stop offset="100%" stopColor="#dbeaf6" />
            </linearGradient>
            <filter id="pin-drop" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#0f172a" floodOpacity="0.22" />
            </filter>
          </defs>

          <rect
            x="0"
            y="0"
            width="368"
            height="576"
            fill={isWinter ? "url(#topo-bg-winter)" : "url(#topo-bg-summer)"}
          />

          {/* Hypsometric high-fjäll shading bands (gives real depth!) */}
          <path
            d="M 0 180 C 78 158, 128 192, 168 168 C 228 134, 290 160, 368 128 L 368 386 C 296 368, 240 340, 178 360 C 110 382, 54 352, 0 368 Z"
            fill={isWinter ? "rgba(148,163,184,0.12)" : "rgba(120,113,108,0.08)"}
          />
          <path
            d="M 24 236 C 96 206, 152 246, 206 218 C 266 186, 312 222, 368 206 L 368 338 C 304 328, 250 302, 186 320 C 122 338, 62 308, 24 324 Z"
            fill={isWinter ? "rgba(148,163,184,0.1)" : "rgba(120,113,108,0.07)"}
          />

          {/* Fine Nordic topographic contour lines */}
          <g
            fill="none"
            stroke={isWinter ? "#94a3b8" : "#8a99a4"}
            strokeOpacity={isWinter ? 0.22 : 0.2}
            strokeWidth="0.9"
          >
            <path d="M -6 116 C 56 96, 118 132, 198 112 S 306 94, 374 122" />
            <path d="M -6 164 C 64 140, 128 178, 204 156 S 312 138, 374 166" />
            <path d="M -6 218 C 72 192, 124 238, 212 212 S 314 196, 374 226" />
            <path d="M -6 274 C 68 248, 120 296, 218 268 S 318 248, 374 282" />
            <path d="M -6 332 C 66 306, 126 352, 224 322 S 316 304, 374 338" />
            <path d="M -6 434 C 64 408, 126 456, 226 428 S 322 414, 374 446" />
            <path d="M -6 492 C 72 466, 128 514, 218 488 S 318 472, 374 504" />
          </g>

          {/* Subtle river threads (Abiskojåkka, Tjäktjajåkka, Ladtjojåkka) */}
          <g
            fill="none"
            stroke={isWinter ? "#93c5fd" : "#5ea8c2"}
            strokeOpacity="0.48"
            strokeWidth="1.2"
            strokeLinecap="round"
          >
            <path d="M 142 140 C 134 114, 148 86, 154 44" />
            <path d="M 148 312 C 154 338, 148 368, 158 408" />
            <path d="M 176 388 C 216 380, 248 386, 276 394" />
          </g>

          {/* Abisko National Park subtle boundary */}
          <path
            d="M 56 64 C 56 48, 204 48, 210 74 C 216 116, 198 160, 152 164 C 96 168, 56 136, 56 64 Z"
            fill={isWinter ? "rgba(15,118,110,0.04)" : "rgba(15,118,110,0.08)"}
            stroke="rgba(15,118,110,0.28)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text x="64" y="152" fontSize="6.6" fontWeight="800" fill="#0f766e" opacity="0.68" letterSpacing="0.5">
            ABISKO NP
          </text>

          {/* Lake Torneträsk */}
          <path
            d="M 0 10 C 62 0, 128 24, 196 16 C 262 8, 316 22, 368 10 L 368 44 C 312 54, 248 40, 186 46 C 122 52, 56 38, 0 46 Z"
            fill={isWinter ? "url(#water-winter)" : "url(#water-summer)"}
            stroke={isWinter ? "#94b8d4" : "#4b94b0"}
            strokeWidth="1.2"
          />
          <text x="208" y="31" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={isWinter ? "#335877" : "#0b4b63"} fontStyle="italic" letterSpacing="0.3">
            Lake Torneträsk {isWinter ? "(frozen)" : ""}
          </text>

          {/* Malmbanan railway tick line (SJ) */}
          <path
            d="M 0 56 C 78 50, 148 58, 224 54 C 286 50, 330 58, 368 54"
            fill="none"
            stroke="#475569"
            strokeWidth="1.3"
            strokeDasharray="5 4"
            opacity="0.5"
          />

          {/* Lakes along Kungsleden (frozen sheen in winter mode!) */}
          <ellipse cx="186" cy="186" rx="22" ry="8" transform="rotate(-18 186 186)" fill={isWinter ? "url(#water-winter)" : "url(#water-summer)"} stroke={isWinter ? "#94b8d4" : "#4b94b0"} strokeWidth="1" />
          <ellipse cx="286" cy="396" rx="19" ry="6.5" transform="rotate(14 286 396)" fill={isWinter ? "url(#water-winter)" : "url(#water-summer)"} stroke={isWinter ? "#94b8d4" : "#4b94b0"} strokeWidth="1" />
          <ellipse cx="176" cy="498" rx="25" ry="7.5" transform="rotate(7 176 498)" fill={isWinter ? "url(#water-winter)" : "url(#water-summer)"} stroke={isWinter ? "#94b8d4" : "#4b94b0"} strokeWidth="1" />
          <ellipse cx="254" cy="524" rx="44" ry="11" transform="rotate(-8 254 524)" fill={isWinter ? "url(#water-winter)" : "url(#water-summer)"} stroke={isWinter ? "#94b8d4" : "#4b94b0"} strokeWidth="1.1" />

          {/* Minimalist Compass Rose */}
          <g transform="translate(334, 78)">
            <circle cx="0" cy="0" r="14" fill="white" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M 0 -10.5 L 3 2 L 0 -0.5 L -3 2 Z" fill={accent} />
            <path d="M 0 10.5 L 2.2 2 L 0 0.5 L -2.2 2 Z" fill="#94a3b8" />
            <text x="0" y="-16.5" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#1e293b">N</text>
          </g>

          {/* Shaded Relief Mountain Illustrations (Lapporten & Kebnekaise) */}
          <g transform="translate(248, 66)">
            <path d="M 0 26 L 13 4 L 22 18 Q 30 24, 38 18 L 47 4 L 62 26 Z" fill={isWinter ? "#dce7f2" : "#cfdbe0"} stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M 13 4 L 22 18 L 16 26 L 0 26 Z" fill="rgba(255,255,255,0.55)" />
            <path d="M 47 4 L 54 26 L 62 26 Z" fill="rgba(15,23,42,0.08)" />
          </g>

          <g transform="translate(216, 314)">
            <path d="M 0 34 L 18 2 L 32 22 L 45 8 L 62 34 Z" fill={isWinter ? "#d6e2ef" : "#cbd7dc"} stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M 18 2 L 10 34 L 0 34 Z" fill="rgba(255,255,255,0.65)" />
            <path d="M 18 2 L 32 22 L 24 34 L 18 34 Z" fill="rgba(15,23,42,0.08)" />
            <path d="M 12 12 L 18 2 L 24 12 L 19 10 Z" fill="white" />
            <text x="20" y="-4" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#334155">
              Kebnekaise 2,096 m
            </text>
          </g>

          {/* Vakkotavare road node */}
          <g transform="translate(188, 528)">
            <circle cx="0" cy="0" r="3.4" fill={isWinter ? "#dc2626" : "#0369a1"} stroke="white" strokeWidth="1.5" />
            <text x="0" y="13" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#334155" paintOrder="stroke" stroke="white" strokeWidth="2.5">
              Vakkotavare
            </text>
          </g>

          {/* SHARED SPINE (Summer vs Winter — Winter cuts straighter over frozen lakes!) */}
          <path
            d={
              isWinter
                ? "M 158 66 C 148 96, 138 118, 146 146 C 154 170, 178 182, 164 208 C 154 228, 132 246, 136 266 C 142 284, 158 288, 164 302 C 168 318, 134 328, 138 344 C 142 362, 152 374, 158 392"
                : "M 158 66 C 142 96, 134 118, 146 146 C 158 172, 170 182, 164 208 C 154 234, 128 242, 136 266 C 144 284, 158 288, 164 302 C 170 314, 132 324, 138 344 C 144 364, 150 374, 158 392"
            }
            fill="none"
            stroke="white"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d={
              isWinter
                ? "M 158 66 C 148 96, 138 118, 146 146 C 154 170, 178 182, 164 208 C 154 228, 132 246, 136 266 C 142 284, 158 288, 164 302 C 168 318, 134 328, 138 344 C 142 362, 152 374, 158 392"
                : "M 158 66 C 142 96, 134 118, 146 146 C 158 172, 170 182, 164 208 C 154 234, 128 242, 136 266 C 144 284, 158 288, 164 302 C 170 314, 132 324, 138 344 C 144 364, 150 374, 158 392"
            }
            fill="none"
            stroke={routeStroke}
            strokeWidth="3.6"
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
          />

          {/* NIKKALUOKTA BRANCH */}
          <path
            d="M 158 392 C 192 384, 212 374, 244 376 C 276 378, 294 388, 320 398"
            fill="none"
            stroke="white"
            strokeWidth={isNikka ? 7.5 : 5.5}
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.6}
          />
          <path
            d="M 158 392 C 192 384, 212 374, 244 376 C 276 378, 294 388, 320 398"
            fill="none"
            stroke={routeStroke}
            strokeWidth={isNikka ? 3.6 : 2.2}
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.42}
          />

          {/* SALTOLUOKTA BRANCH */}
          <path
            d="M 158 392 C 146 414, 128 426, 132 446 C 136 468, 142 478, 146 496 C 150 516, 166 526, 188 528"
            fill="none"
            stroke="white"
            strokeWidth={!isNikka ? 7.5 : 5.5}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.6}
          />
          <path
            d="M 158 392 C 146 414, 128 426, 132 446 C 136 468, 142 478, 146 496 C 150 516, 166 526, 188 528"
            fill="none"
            stroke={routeStroke}
            strokeWidth={!isNikka ? 3.6 : 2.2}
            strokeDasharray={isWinter ? "6 6" : undefined}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.42}
          />

          {/* Vakkotavare -> Kebnats -> Saltoluokta (Summer: Bus + Boat, Winter: Marked Ice Track!) */}
          <path
            d="M 188 528 C 218 530, 248 528, 274 526"
            fill="none"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            opacity={!isNikka ? 0.9 : 0.5}
          />
          <path
            d="M 188 528 C 218 530, 248 528, 274 526"
            fill="none"
            stroke={isWinter ? "#dc2626" : "#0369a1"}
            strokeWidth={!isNikka ? 2.8 : 1.8}
            strokeDasharray={isWinter ? "4 5" : "3 4.5"}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.48}
          />

          {/* Red-Cross (×) Markers in Winter Mode */}
          {isWinter &&
            winterCrosses.map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`}>
                <circle r="5" fill="white" fillOpacity="0.92" />
                <line x1="-2.8" y1="-2.8" x2="2.8" y2="2.8" stroke="#dc2626" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="2.8" y1="-2.8" x2="-2.8" y2="2.8" stroke="#dc2626" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            ))}

          {/* Interactive Stops */}
          {SKETCH_STOPS.map((stop) => {
            const isSelected = stop.id === selected.id;
            const nodeColor =
              stop.kind === "landmark"
                ? "#475569"
                : stop.kind === "fork"
                  ? "#6d28d9"
                  : isWinter
                    ? "#dc2626"
                    : "#0f766e";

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
              <g
                key={stop.id}
                onClick={() => handleTapStop(stop)}
                style={{ cursor: "pointer", opacity: isDimmed ? 0.56 : 1 }}
                role="button"
                tabIndex={0}
                aria-label={`${stop.label} — ${stop.km}, ${stop.ele}`}
                filter={isSelected ? "url(#pin-drop)" : undefined}
              >
                <circle cx={stop.x} cy={stop.y} r="19" fill="transparent" />

                {isSelected && (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="14"
                    fill={nodeColor}
                    fillOpacity="0.16"
                    stroke={nodeColor}
                    strokeWidth="2.2"
                  />
                )}

                {stop.kind === "start" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <rect x="-8.5" y="-6.5" width="17" height="13" rx="3.5" fill="#0f172a" stroke="white" strokeWidth="2" />
                    <path d="M -4 4 L -4 -2 L 4 -2 L 4 4" fill="none" stroke="white" strokeWidth="1.6" />
                  </g>
                ) : stop.kind === "hut" || stop.kind === "end-nikka" || stop.kind === "end-salto" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <path
                      d="M -6.8 1 L 0 -6 L 6.8 1 L 5.8 1 L 5.8 6.5 L -5.8 6.5 L -5.8 1 Z"
                      fill={isSelected ? nodeColor : "white"}
                      stroke={nodeColor}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : stop.kind === "pass" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <path d="M -7.5 6 L 0 -6.5 L 7.5 6 Z" fill={isSelected ? "#0f172a" : "white"} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
                    <line x1="0" y1="-6.5" x2="0" y2="-13" stroke="#0f172a" strokeWidth="1.5" />
                    <path d="M 0 -13 L 6 -10.2 L 0 -7.5 Z" fill="#dc2626" />
                  </g>
                ) : stop.kind === "fork" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <polygon points="0,-9 9,0 0,9 -9,0" fill={isSelected ? nodeColor : "white"} stroke={nodeColor} strokeWidth="2.4" strokeLinejoin="round" />
                  </g>
                ) : (
                  <circle cx={stop.x} cy={stop.y} r="4.6" fill={isSelected ? nodeColor : "white"} stroke={nodeColor} strokeWidth="1.8" />
                )}

                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  fontSize={stop.kind === "landmark" ? "8" : "9.4"}
                  fontWeight={isSelected ? "900" : "800"}
                  fill="#0f172a"
                  paintOrder="stroke"
                  stroke="#ffffff"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                >
                  {stop.label}
                </text>
                {stop.kind !== "landmark" && (
                  <text
                    x={lx}
                    y={ly + 10}
                    textAnchor={anchor}
                    fontSize="7.3"
                    fontWeight="700"
                    fill={isSelected ? nodeColor : "#475569"}
                    paintOrder="stroke"
                    stroke="#ffffff"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  >
                    {stop.km} · {stop.ele}
                  </text>
                )}
              </g>
            );
          })}

          {/* Crisp Legend Pill */}
          <g transform="translate(16, 554)">
            <rect x="0" y="-9" width="336" height="19" rx="9.5" fill="white" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="0.9" />
            <line x1="12" y1="0.5" x2="28" y2="0.5" stroke={routeStroke} strokeWidth="2.8" strokeDasharray={isWinter ? "4 3" : undefined} strokeLinecap="round" />
            <text x="33" y="3.5" fontSize="7.3" fontWeight="700" fill="#1e293b">
              {isWinter ? "Winter ski trail (×)" : "Kungsleden trail"}
            </text>

            <line x1="142" y1="0.5" x2="158" y2="0.5" stroke={isWinter ? "#dc2626" : "#0369a1"} strokeWidth="2.4" strokeDasharray="3 3.5" strokeLinecap="round" />
            <text x="163" y="3.5" fontSize="7.3" fontWeight="700" fill={isWinter ? "#b91c1c" : "#0369a1"}>
              {isWinter ? "Lake ice track (no ferry)" : "Bus / M/S Langas"}
            </text>

            <circle cx="288" cy="0.5" r="3.5" fill="white" stroke="#6d28d9" strokeWidth="1.6" />
            <text x="296" y="3.5" fontSize="7.3" fontWeight="700" fill="#5b21b6">Fork</text>
          </g>
        </svg>

        {isWinter && (
          <div className="border-t border-red-200/80 bg-red-50 px-3.5 py-1.5 text-[10.8px] font-semibold text-red-800">
            Winter huts open late Feb – late Apr/early May. Crosses frozen lakes — check ice &amp; avalanche bulletin first.
          </div>
        )}
      </div>

      {/* Selected Stop Preview Card */}
      <div className="flex items-start gap-3 border-t border-[#cbd5e1] bg-white p-3.5 text-[#0f172a]">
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
            <p className="text-[14px] leading-tight font-extrabold text-[#0f172a]">
              {selected.label}
            </p>
            <span
              className="rounded-full px-2 py-0.5 text-[9.5px] font-bold"
              style={{
                background: isWinter ? "rgba(220,38,38,0.12)" : "rgba(15,118,110,0.12)",
                color: isWinter ? "#b91c1c" : "#0f766e",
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
