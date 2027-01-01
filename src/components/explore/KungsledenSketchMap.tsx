import { useState } from "react";
import { ArrowDown, Compass } from "lucide-react";

type RouteOption = "nikkaluokta" | "saltoluokta";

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
  funFact: string;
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
    y: 64,
    km: "0 km",
    ele: "385 m",
    kind: "start",
    branch: "shared",
    image: "./images/place-kungsleden.jpg",
    funFact: "Step off the SJ train, walk 2 minutes, and pass under the famous wooden Kungsleden portal arch.",
    stageStep: "1",
    mapPinId: "map-kungsleden",
    labelSide: "left",
    dx: -16,
    dy: 0,
  },
  {
    id: "lapporten",
    label: "Lapporten",
    x: 278,
    y: 92,
    km: "East view",
    ele: "950 m gap",
    kind: "landmark",
    branch: "landmark",
    image: "./images/aurora-lapporten.jpg",
    funFact: "Abisko's iconic U-shaped glacial valley framed between two sweeping peaks.",
    labelSide: "bottom",
    dy: 18,
  },
  {
    id: "canyon-landmark",
    label: "Canyon & Quarry",
    x: 102,
    y: 106,
    km: "1–3 km",
    ele: "400 m",
    kind: "landmark",
    branch: "landmark",
    image: "./images/nature-canyon.jpg",
    funFact: "Turquoise rushing canyon at the start of Stage 1, followed by pale dolomite marble cliffs.",
    stageStep: "1",
    mapPinId: "map-canyon",
    labelSide: "left",
    dx: -12,
    dy: 2,
  },
  {
    id: "abiskojaure",
    label: "Abiskojaure",
    x: 146,
    y: 144,
    km: "15 km",
    ele: "488 m",
    kind: "hut",
    branch: "shared",
    image: "./images/place-abiskojaure.jpg",
    funFact: "Lakeside birch-forest cabins with wood-fired sauna & shop at the edge of Abisko National Park.",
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
    y: 206,
    km: "35 km",
    ele: "780 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-alesjaure.jpg",
    funFact: "Major alpine hub above treeline: 76 beds, panoramic sauna, shop & optional summer boat (-5.5 km).",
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
    y: 264,
    km: "48 km",
    ele: "1,000 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-tjaktja.jpg",
    funFact: "Highest STF cabin on Kungsleden. Pure self-catering — stock up at Alesjaure before climbing up.",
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
    y: 300,
    km: "52 km",
    ele: "1,150 m",
    kind: "pass",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    funFact: "Highest point of the route! Rocky ridge, shelter hut, and wide valley views south.",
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
    funFact: "Lively valley cabins with a well-stocked shop and wood-fired sauna beside a glacial river.",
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
    funFact: "The big fork: turn east for Kebnekaise & Nikkaluokta, or continue south to Saltoluokta.",
    stageStep: "5",
    mapPinId: "map-singi-cabin",
    labelSide: "left",
    dx: -18,
    dy: 0,
  },
  // Nikkaluokta Branch (East)
  {
    id: "kebnekaise",
    label: "Kebnekaise",
    x: 242,
    y: 376,
    km: "86 km",
    ele: "690 m",
    kind: "hut",
    branch: "nikkaluokta",
    image: "./images/hut-kebnekaise.jpg",
    funFact: "Full mountain station below Sweden's highest peak (~2,096 m): restaurant, sauna, shop & showers.",
    stageStep: "6",
    mapPinId: "map-kebnekaise-station",
    labelSide: "top",
    dy: -16,
  },
  {
    id: "nikkaluokta",
    label: "Nikkaluokta",
    x: 318,
    y: 398,
    km: "105 km",
    ele: "470 m",
    kind: "end-nikka",
    branch: "nikkaluokta",
    image: "./images/place-nikkaluokta.jpg",
    funFact: "Finish line! Café with reindeer burgers, boat shortcut on Láddjujávri (-5.5 km) & bus Line 92 to Kiruna.",
    stageStep: "7",
    mapPinId: "map-nikkaluokta",
    labelSide: "bottom",
    dy: 22,
  },
  // Saltoluokta Branch (South)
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
    funFact: "Quiet pure Kungsleden valley with scenic lakeside cabins & wood-fired sauna. No shop.",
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
    funFact: "Cross Lake Teusajaure by free STF rowboat (keep 1 boat on each shore) or motorboat. No shop.",
    stageStep: "7",
    mapPinId: "map-teusajaure-cabin",
    labelSide: "left",
    dx: -16,
    dy: 0,
  },
  {
    id: "saltoluokta",
    label: "Saltoluokta",
    x: 266,
    y: 526,
    km: "109 km",
    ele: "390 m",
    kind: "end-salto",
    branch: "saltoluokta",
    image: "./images/hut-saltoluokta.jpg",
    funFact: "Walk to Vakkotavare, bus to Kebnats, then sail M/S Langas across Lake Langas to STF Saltoluokta.",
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
  const selected = SKETCH_STOPS.find((s) => s.id === selectedId) ?? SKETCH_STOPS[0];

  const isNikka = activeRoute === "nikkaluokta";
  const accent = isNikka ? "#0d9488" : "#d97706";

  const handleTapStop = (stop: SketchStop) => {
    setSelectedId(stop.id);
    if (stop.branch === "nikkaluokta" && activeRoute !== "nikkaluokta") {
      onSelectRoute("nikkaluokta");
    } else if (stop.branch === "saltoluokta" && activeRoute !== "saltoluokta") {
      onSelectRoute("saltoluokta");
    }
  };

  return (
    <section className="overflow-hidden rounded-[24px] border border-[#cbd5e1] bg-[#edf3f5] shadow-sm">
      {/* Pro Cartographic Canvas (no header bar!) */}
      <div className="relative px-1 pt-2 pb-1">
        {/* Subtle floating hint */}
        <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-[#0f172a]/10 bg-white/85 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.02em] text-[#334155] shadow-xs backdrop-blur-xs">
          Tap any stop
        </span>

        <svg
          viewBox="0 0 368 568"
          className="mx-auto block w-full max-w-[460px] select-none"
          role="img"
          aria-label="Kungsleden trail map from Abisko to Nikkaluokta and Saltoluokta"
        >
          <defs>
            <linearGradient id="kmap-paper" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e8f1f4" />
              <stop offset="48%" stopColor="#f3f6f4" />
              <stop offset="100%" stopColor="#efeae0" />
            </linearGradient>
            <linearGradient id="kmap-water" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#a7d8ea" />
              <stop offset="100%" stopColor="#8ecae0" />
            </linearGradient>
            <filter id="kmap-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#0f172a" floodOpacity="0.16" />
            </filter>
          </defs>

          {/* Soft topographic background */}
          <rect x="0" y="0" width="368" height="568" rx="16" fill="url(#kmap-paper)" />

          {/* Clean delicate contour lines */}
          <g fill="none" stroke="#94a3b8" strokeOpacity="0.18" strokeWidth="1.1">
            <path d="M -8 128 C 68 104, 118 144, 192 126 S 300 108, 376 136" />
            <path d="M -8 188 C 64 166, 116 206, 198 182 S 306 168, 376 196" />
            <path d="M -8 248 C 72 224, 124 274, 212 246 S 314 226, 376 258" />
            <path d="M -8 318 C 62 294, 118 338, 214 310 S 312 290, 376 322" />
            <path d="M -8 424 C 66 398, 124 446, 224 422 S 318 408, 376 440" />
            <path d="M -8 488 C 70 462, 126 508, 216 486 S 318 468, 376 502" />
          </g>

          {/* Abisko National Park subtle boundary zone */}
          <path
            d="M 52 62 C 52 48, 206 48, 210 74 C 214 114, 196 158, 152 162 C 98 166, 52 134, 52 62 Z"
            fill="rgba(16, 185, 129, 0.08)"
            stroke="rgba(5, 150, 105, 0.28)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <text
            x="64"
            y="150"
            fontSize="7"
            fontWeight="700"
            fill="#047857"
            opacity="0.72"
            letterSpacing="0.4"
          >
            ABISKO NP
          </text>

          {/* Lake Torneträsk */}
          <path
            d="M 0 12 C 62 2, 128 24, 196 16 C 262 8, 316 22, 368 10 L 368 42 C 312 52, 248 38, 186 44 C 122 50, 56 36, 0 44 Z"
            fill="url(#kmap-water)"
            stroke="#5a9fb8"
            strokeWidth="1.2"
          />
          <path d="M 38 24 q 8 -3 16 0 t 16 0" fill="none" stroke="white" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M 244 26 q 8 -3 16 0 t 16 0" fill="none" stroke="white" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
          <text x="184" y="30" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0e4f68" fontStyle="italic" letterSpacing="0.3">
            Lake Torneträsk
          </text>

          {/* Subtle Malmbanan railway line (SJ) across top */}
          <path
            d="M 0 54 C 78 48, 148 56, 224 52 C 286 48, 330 56, 368 52"
            fill="none"
            stroke="#475569"
            strokeWidth="1.4"
            strokeDasharray="6 4"
            opacity="0.5"
          />

          {/* Lake Alesjaure */}
          <ellipse cx="188" cy="186" rx="21" ry="8" transform="rotate(-18 188 186)" fill="url(#kmap-water)" stroke="#5a9fb8" strokeWidth="1" />
          {/* Lake Láddjujávri */}
          <ellipse cx="286" cy="396" rx="19" ry="6.5" transform="rotate(14 286 396)" fill="url(#kmap-water)" stroke="#5a9fb8" strokeWidth="1" />
          {/* Lake Teusajaure */}
          <ellipse cx="176" cy="498" rx="24" ry="7.5" transform="rotate(7 176 498)" fill="url(#kmap-water)" stroke="#5a9fb8" strokeWidth="1" />
          {/* Lake Langas */}
          <ellipse cx="256" cy="524" rx="40" ry="10.5" transform="rotate(-10 256 524)" fill="url(#kmap-water)" stroke="#5a9fb8" strokeWidth="1.1" />

          {/* Minimalist Compass Rose (top right) */}
          <g transform="translate(332, 76)">
            <circle cx="0" cy="0" r="15" fill="white" fillOpacity="0.9" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M 0 -11 L 3.2 2 L 0 -0.5 L -3.2 2 Z" fill={accent} />
            <path d="M 0 11 L 2.5 2 L 0 0.5 L -2.5 2 Z" fill="#94a3b8" />
            <text x="0" y="-18" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1e293b">
              N
            </text>
          </g>

          {/* Clean Lapporten U-Valley Illustration */}
          <g transform="translate(248, 66)">
            <path d="M 0 24 L 12 4 L 22 17 Q 30 23, 38 17 L 48 4 L 60 24 Z" fill="#dbe6ea" stroke="#475569" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M 8 11 L 12 4 L 16 11 M 44 11 L 48 4 L 52 11" fill="white" opacity="0.85" />
          </g>

          {/* Clean Kebnekaise Massif Illustration */}
          <g transform="translate(216, 316)">
            <path d="M 0 32 L 18 2 L 32 20 L 44 9 L 60 32 Z" fill="#d5e1e6" stroke="#475569" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M 12 12 L 18 2 L 24 12 L 19 10 Z" fill="white" />
            <path d="M 40 16 L 44 9 L 48 16 Z" fill="white" opacity="0.85" />
            <text x="20" y="-4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#334155">
              Kebnekaise 2,096 m
            </text>
          </g>

          {/* Refined birch/pine clusters */}
          {[
            [118, 82], [186, 114], [194, 128], [108, 174],
            [298, 368], [336, 372], [106, 474], [204, 536],
          ].map(([tx, ty], i) => (
            <g key={i} transform={`translate(${tx}, ${ty})`} opacity="0.6">
              <path d="M 0 -9 L -4.5 0 L 4.5 0 Z" fill="#0f766e" />
              <line x1="0" y1="0" x2="0" y2="3" stroke="#78350f" strokeWidth="1.2" />
            </g>
          ))}

          {/* Tiny reindeer silhouette on tundra */}
          <g transform="translate(68, 224)" opacity="0.6">
            <ellipse cx="0" cy="0" rx="6" ry="3.2" fill="#78350f" />
            <line x1="-3.5" y1="2.5" x2="-4" y2="7" stroke="#78350f" strokeWidth="1.2" />
            <line x1="3.5" y1="2.5" x2="4" y2="7" stroke="#78350f" strokeWidth="1.2" />
            <line x1="5" y1="-1" x2="7.5" y2="-5.5" stroke="#78350f" strokeWidth="1.3" />
            <path d="M 7.5 -6 L 5.8 -10 M 7.5 -6 L 10 -9.5" stroke="#78350f" strokeWidth="1" strokeLinecap="round" />
          </g>

          {/* Tiny rowboat at Teusajaure */}
          <g transform="translate(186, 488)">
            <path d="M -8 0 Q 0 5, 8 0 Z" fill="#b45309" />
            <line x1="-2" y1="-1" x2="-6" y2="-6" stroke="#78350f" strokeWidth="1.1" />
          </g>

          {/* Tiny ferry M/S Langas */}
          <g transform="translate(230, 520)">
            <path d="M -9 2 L 9 2 L 6.5 5.5 L -6.5 5.5 Z" fill="#0369a1" />
            <rect x="-4.5" y="-2" width="9" height="4" rx="1" fill="white" stroke="#0369a1" strokeWidth="0.9" />
          </g>

          {/* Vakkotavare junction dot + bus/boat label */}
          <g transform="translate(188, 528)">
            <circle cx="0" cy="0" r="3.5" fill="#d97706" stroke="white" strokeWidth="1.5" />
            <text x="0" y="13" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#92400e">
              Vakkotavare
            </text>
          </g>

          {/* SHARED SPINE (Abisko -> Singi) with crisp casing */}
          <path
            d="M 158 64 C 142 94, 134 118, 146 144 C 158 170, 172 182, 164 206 C 154 234, 128 242, 136 264 C 144 284, 158 288, 164 300 C 170 314, 132 324, 138 344 C 144 364, 150 374, 158 392"
            fill="none"
            stroke="white"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 158 64 C 142 94, 134 118, 146 144 C 158 170, 172 182, 164 206 C 154 234, 128 242, 136 264 C 144 284, 158 288, 164 300 C 170 314, 132 324, 138 344 C 144 364, 150 374, 158 392"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M 158 64 C 142 94, 134 118, 146 144 C 158 170, 172 182, 164 206 C 154 234, 128 242, 136 264 C 144 284, 158 288, 164 300 C 170 314, 132 324, 138 344 C 144 364, 150 374, 158 392"
            fill="none"
            stroke="white"
            strokeWidth="1.2"
            strokeDasharray="3 6"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* NIKKALUOKTA BRANCH (East — Teal) */}
          <path
            d="M 158 392 C 192 384, 212 374, 242 376 C 272 378, 292 388, 318 398"
            fill="none"
            stroke="white"
            strokeWidth={isNikka ? 8 : 6}
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.65}
          />
          <path
            d="M 158 392 C 192 384, 212 374, 242 376 C 272 378, 292 388, 318 398"
            fill="none"
            stroke="#0d9488"
            strokeWidth={isNikka ? 4 : 2.6}
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.45}
          />

          {/* SALTOLUOKTA BRANCH (South — Warm Amber, solid hiking + dotted bus/boat) */}
          <path
            d="M 158 392 C 146 414, 128 426, 132 446 C 136 468, 142 478, 146 496 C 150 516, 166 526, 188 528"
            fill="none"
            stroke="white"
            strokeWidth={!isNikka ? 8 : 6}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.65}
          />
          <path
            d="M 158 392 C 146 414, 128 426, 132 446 C 136 468, 142 478, 146 496 C 150 516, 166 526, 188 528"
            fill="none"
            stroke="#d97706"
            strokeWidth={!isNikka ? 4 : 2.6}
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.45}
          />
          {/* Dotted bus + M/S Langas boat leg */}
          <path
            d="M 188 528 C 216 530, 242 528, 266 526"
            fill="none"
            stroke="#0369a1"
            strokeWidth={!isNikka ? 3 : 2}
            strokeDasharray="3 5"
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.5}
          />

          {/* Interactive Stops & Landmarks */}
          {SKETCH_STOPS.map((stop) => {
            const isSelected = stop.id === selected.id;
            const nodeColor =
              stop.branch === "nikkaluokta"
                ? "#0d9488"
                : stop.branch === "saltoluokta"
                  ? "#d97706"
                  : stop.kind === "landmark"
                    ? "#475569"
                    : stop.kind === "fork"
                      ? "#6d28d9"
                      : "#0f172a";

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
                style={{ cursor: "pointer", opacity: isDimmed ? 0.58 : 1 }}
                role="button"
                tabIndex={0}
                aria-label={`${stop.label} — ${stop.km}, ${stop.ele}`}
                filter={isSelected ? "url(#kmap-shadow)" : undefined}
              >
                {/* Generous touch target */}
                <circle cx={stop.x} cy={stop.y} r="19" fill="transparent" />

                {/* Crisp selection halo */}
                {isSelected && (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="14"
                    fill={nodeColor}
                    fillOpacity="0.14"
                    stroke={nodeColor}
                    strokeWidth="2.2"
                  />
                )}

                {/* Refined cohesive map symbols */}
                {stop.kind === "start" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <rect x="-8.5" y="-6.5" width="17" height="13" rx="3.5" fill={isSelected ? "#0f766e" : "#0f172a"} stroke="white" strokeWidth="2" />
                    <path d="M -4 4 L -4 -2 L 4 -2 L 4 4" fill="none" stroke="white" strokeWidth="1.6" />
                  </g>
                ) : stop.kind === "hut" || stop.kind === "end-nikka" || stop.kind === "end-salto" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <path
                      d="M -7 1 L 0 -6.5 L 7 1 L 6 1 L 6 6.5 L -6 6.5 L -6 1 Z"
                      fill={isSelected ? nodeColor : "white"}
                      stroke={nodeColor}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : stop.kind === "pass" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <path
                      d="M -8 6 L 0 -6.5 L 8 6 Z"
                      fill={isSelected ? "#0f172a" : "white"}
                      stroke="#0f172a"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <line x1="0" y1="-6.5" x2="0" y2="-13" stroke="#0f172a" strokeWidth="1.6" />
                    <path d="M 0 -13 L 6.5 -10.2 L 0 -7.5 Z" fill="#dc2626" />
                  </g>
                ) : stop.kind === "fork" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <polygon
                      points="0,-9.5 9.5,0 0,9.5 -9.5,0"
                      fill={isSelected ? nodeColor : "white"}
                      stroke={nodeColor}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="4.8"
                    fill={isSelected ? nodeColor : "white"}
                    stroke={nodeColor}
                    strokeWidth="2"
                  />
                )}

                {/* Crisp high-contrast label */}
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  fontSize={stop.kind === "landmark" ? "8" : "9.5"}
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
                    fontSize="7.4"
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

          {/* Crisp Cartographic Legend Bar */}
          <g transform="translate(14, 548)">
            <rect x="0" y="-8" width="340" height="19" rx="9.5" fill="white" fillOpacity="0.88" stroke="#cbd5e1" strokeWidth="0.8" />
            <line x1="12" y1="1.5" x2="28" y2="1.5" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
            <text x="33" y="4.5" fontSize="7.2" fontWeight="700" fill="#334155">Shared</text>

            <line x1="76" y1="1.5" x2="92" y2="1.5" stroke="#0d9488" strokeWidth="2.8" strokeLinecap="round" />
            <text x="97" y="4.5" fontSize="7.2" fontWeight="700" fill="#0f766e">Nikkaluokta</text>

            <line x1="158" y1="1.5" x2="174" y2="1.5" stroke="#d97706" strokeWidth="2.8" strokeLinecap="round" />
            <text x="179" y="4.5" fontSize="7.2" fontWeight="700" fill="#b45309">Saltoluokta</text>

            <line x1="242" y1="1.5" x2="258" y2="1.5" stroke="#0369a1" strokeWidth="2.4" strokeDasharray="3 3.5" strokeLinecap="round" />
            <text x="263" y="4.5" fontSize="7.2" fontWeight="700" fill="#0369a1">Bus / Boat</text>
          </g>
        </svg>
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
                background:
                  selected.branch === "saltoluokta"
                    ? "rgba(217,119,6,0.14)"
                    : "rgba(13,148,136,0.14)",
                color:
                  selected.branch === "saltoluokta" ? "#b45309" : "#0f766e",
              }}
            >
              {selected.km} · {selected.ele}
            </span>
          </div>
          <p className="text-[11.8px] leading-relaxed text-[#475569]">
            {selected.funFact}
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
