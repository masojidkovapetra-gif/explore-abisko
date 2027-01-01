import { useState } from "react";
import { ArrowDown, Compass, Sparkles } from "lucide-react";

type RouteOption = "nikkaluokta" | "saltoluokta";

interface SketchStop {
  id: string;
  label: string;
  sub: string;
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
  labelSide?: "left" | "right" | "top" | "bottom";
}

const SKETCH_STOPS: SketchStop[] = [
  {
    id: "abisko",
    label: "Abisko",
    sub: "Portal arch & train",
    x: 158,
    y: 52,
    km: "0 km",
    ele: "385 m",
    kind: "start",
    branch: "shared",
    image: "./images/place-kungsleden.jpg",
    funFact: "Step off the SJ night train, walk 2 minutes, and pass under the famous wooden Kungsleden arch!",
    stageStep: "1",
    mapPinId: "map-kungsleden",
    labelSide: "left",
  },
  {
    id: "lapporten",
    label: "Lapporten",
    sub: "Iconic U-valley",
    x: 268,
    y: 78,
    km: "View east",
    ele: "950 m gap",
    kind: "landmark",
    branch: "landmark",
    image: "./images/aurora-lapporten.jpg",
    funFact: "The dramatic U-shaped glacial valley framed between two peaks — Abisko's most famous silhouette.",
    labelSide: "bottom",
  },
  {
    id: "canyon-landmark",
    label: "Canyon & Quarry",
    sub: "Abiskojåkka gorge",
    x: 92,
    y: 94,
    km: "~1–3 km",
    ele: "400 m",
    kind: "landmark",
    branch: "landmark",
    image: "./images/nature-canyon.jpg",
    funFact: "Turquoise rushing canyon right at the start of Stage 1, followed by pale dolomite cliffs at the old Marble Quarry.",
    stageStep: "1",
    mapPinId: "map-canyon",
    labelSide: "left",
  },
  {
    id: "abiskojaure",
    label: "Abiskojaure",
    sub: "Sauna · Shop",
    x: 136,
    y: 126,
    km: "15 km",
    ele: "488 m",
    kind: "hut",
    branch: "shared",
    image: "./images/place-abiskojaure.jpg",
    funFact: "Cozy birch-forest cabins right by the lake. Wood-fired sauna, shop & the southern edge of Abisko National Park.",
    stageStep: "1",
    mapPinId: "map-abiskojaure-cabin",
    labelSide: "right",
  },
  {
    id: "alesjaure",
    label: "Alesjaure",
    sub: "76 beds · Boat",
    x: 164,
    y: 192,
    km: "35 km",
    ele: "780 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-alesjaure.jpg",
    funFact: "Big ridge hub above the treeline! Panoramic sauna, provisions shop, and optional summer boat that trims ~5.5 km.",
    stageStep: "2",
    mapPinId: "map-alesjaure-cabin",
    labelSide: "right",
  },
  {
    id: "tjaktja",
    label: "Tjäktja",
    sub: "No shop · High hut",
    x: 130,
    y: 248,
    km: "48 km",
    ele: "1,000 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-tjaktja.jpg",
    funFact: "The highest STF cabin on Kungsleden! Pure self-catering — grab snacks & dinner in Alesjaure before climbing up.",
    stageStep: "3",
    mapPinId: "map-tjaktja-cabin",
    labelSide: "left",
  },
  {
    id: "pass",
    label: "Tjäktjapasset",
    sub: "Highest pass!",
    x: 158,
    y: 278,
    km: "52 km",
    ele: "1,150 m",
    kind: "pass",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    funFact: "Highest point of the whole Abisko–Nikkaluokta/Salto hike! Snap a summit selfie & enjoy the tiny emergency shelter hut.",
    stageStep: "4",
    mapPinId: "map-salka-cabin",
    labelSide: "right",
  },
  {
    id: "salka",
    label: "Sälka",
    sub: "Shop · Sauna",
    x: 138,
    y: 318,
    km: "60 km",
    ele: "835 m",
    kind: "hut",
    branch: "shared",
    image: "./images/hut-salka.jpg",
    funFact: "Classic hiker hangout in lush Tjäktjavagge! Famous wood-fired sauna with a cold glacial river plunge right outside.",
    stageStep: "4",
    mapPinId: "map-salka-cabin",
    labelSide: "left",
  },
  {
    id: "singi",
    label: "Singi (Fork!)",
    sub: "Pick your route",
    x: 162,
    y: 364,
    km: "72 km",
    ele: "720 m",
    kind: "fork",
    branch: "shared",
    image: "./images/hut-singi.jpg",
    funFact: "The big decision point! Turn LEFT (east) for Kebnekaise & Nikkaluokta, or head STRAIGHT (south) on pure Kungsleden to Salto.",
    stageStep: "5",
    mapPinId: "map-singi-cabin",
    labelSide: "left",
  },
  // Nikkaluokta Branch (East)
  {
    id: "kebnekaise",
    label: "Kebnekaise",
    sub: "Lodge · Food · Shop",
    x: 242,
    y: 344,
    km: "86 km",
    ele: "690 m",
    kind: "hut",
    branch: "nikkaluokta",
    image: "./images/hut-kebnekaise.jpg",
    funFact: "Full-service mountain station right below Sweden's highest mountain (~2,096 m). Restaurant, hot showers, bar & sauna!",
    stageStep: "6",
    mapPinId: "map-kebnekaise-station",
    labelSide: "top",
  },
  {
    id: "nikkaluokta",
    label: "Nikkaluokta",
    sub: "Burgers · Bus to Kiruna",
    x: 316,
    y: 368,
    km: "105 km",
    ele: "470 m",
    kind: "end-nikka",
    branch: "nikkaluokta",
    image: "./images/place-nikkaluokta.jpg",
    funFact: "Finish line! Celebrate with famous reindeer burgers at the café, optional boat on Láddjujávri (-5.5 km), then bus Line 92 to Kiruna.",
    stageStep: "7",
    mapPinId: "map-nikkaluokta",
    labelSide: "bottom",
  },
  // Saltoluokta Branch (South)
  {
    id: "kaitumjaure",
    label: "Kaitumjaure",
    sub: "Quiet · Sauna · No shop",
    x: 132,
    y: 410,
    km: "84 km",
    ele: "580 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-kaitumjaure.jpg",
    funFact: "Way fewer crowds south of Singi! Cozy hillside huts with dreamy valley views and a peaceful wood-fired sauna.",
    stageStep: "6",
    mapPinId: "map-kaitumjaure-cabin",
    labelSide: "left",
  },
  {
    id: "teusajaure",
    label: "Teusajaure",
    sub: "Rowboat crossing!",
    x: 148,
    y: 452,
    km: "93 km",
    ele: "495 m",
    kind: "hut",
    branch: "saltoluokta",
    image: "./images/hut-teusajaure.jpg",
    funFact: "Fun adventure: row yourself across the glassy lake in a free STF rowboat (leave 1 boat on each shore!) or hop the motorboat.",
    stageStep: "7",
    mapPinId: "map-teusajaure-cabin",
    labelSide: "left",
  },
  {
    id: "saltoluokta",
    label: "Saltoluokta",
    sub: "Bus + M/S Langas boat",
    x: 244,
    y: 486,
    km: "109 km",
    ele: "390 m",
    kind: "end-salto",
    branch: "saltoluokta",
    image: "./images/hut-saltoluokta.jpg",
    funFact: "Walk to Vakkotavare, hop the bus to Kebnats, then sail across Lake Langas on M/S Langas to this historic timber mountain station!",
    stageStep: "8",
    mapPinId: "map-saltoluokta-station",
    labelSide: "right",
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
    <section className="surface-card overflow-hidden rounded-[24px] border border-[var(--border-subtle)] shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <Sparkles strokeWidth={2.2} className="h-3.5 w-3.5" style={{ color: accent }} />
          <h2 className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[var(--text-primary)]">
            Illustrated Trail Map
          </h2>
        </div>
        <span className="rounded-full bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
          Tap any hut or landmark
        </span>
      </div>

      {/* Hand-drawn style Nordic SVG map */}
      <div
        className="relative px-2 py-2"
        style={{
          background:
            "radial-gradient(circle at 20% 10%, rgba(186,230,253,0.22), transparent 55%), radial-gradient(circle at 80% 70%, rgba(167,243,208,0.18), transparent 55%), linear-gradient(180deg, rgba(247,243,235,0.55) 0%, rgba(238,244,242,0.55) 100%)",
        }}
      >
        <svg
          viewBox="0 0 360 520"
          className="mx-auto block w-full max-w-[440px] select-none"
          role="img"
          aria-label="Hand-drawn interactive map of Kungsleden from Abisko to Nikkaluokta and Saltoluokta"
        >
          {/* Decorative soft contour squiggles */}
          <path
            d="M -10 155 Q 60 132, 108 168 T 220 150 T 370 175"
            fill="none"
            stroke="rgba(100,116,139,0.12)"
            strokeWidth="1.4"
            strokeDasharray="5 5"
          />
          <path
            d="M -10 290 Q 75 268, 120 305 T 250 282 T 370 300"
            fill="none"
            stroke="rgba(100,116,139,0.12)"
            strokeWidth="1.4"
            strokeDasharray="5 5"
          />
          <path
            d="M -10 430 Q 65 405, 130 435 T 265 415 T 370 432"
            fill="none"
            stroke="rgba(100,116,139,0.12)"
            strokeWidth="1.4"
            strokeDasharray="5 5"
          />

          {/* Lake Torneträsk (top) */}
          <path
            d="M -6 14 C 55 4, 122 24, 184 18 C 245 12, 310 26, 366 12 L 366 44 C 308 54, 240 42, 178 46 C 115 50, 50 38, -6 46 Z"
            fill="rgba(56, 189, 248, 0.24)"
            stroke="rgba(14, 116, 144, 0.35)"
            strokeWidth="1.2"
          />
          <text x="58" y="31" fontSize="8.5" fontWeight="700" fill="rgba(14, 116, 144, 0.72)" fontStyle="italic">
            Lake Torneträsk ~
          </text>

          {/* Lake Alesjaure */}
          <ellipse cx="186" cy="176" rx="22" ry="9" transform="rotate(-22 186 176)" fill="rgba(56,189,248,0.28)" stroke="rgba(14,116,144,0.35)" strokeWidth="1" />
          {/* Lake Láddjujávri (near Nikkaluokta) */}
          <ellipse cx="284" cy="364" rx="18" ry="6.5" transform="rotate(14 284 364)" fill="rgba(56,189,248,0.3)" stroke="rgba(14,116,144,0.38)" strokeWidth="1" />
          {/* Lake Teusajaure */}
          <ellipse cx="176" cy="454" rx="24" ry="7.5" transform="rotate(8 176 454)" fill="rgba(56,189,248,0.32)" stroke="rgba(14,116,144,0.38)" strokeWidth="1" />
          {/* Lake Langas (Saltoluokta) */}
          <ellipse cx="268" cy="472" rx="34" ry="9" transform="rotate(-12 268 472)" fill="rgba(56,189,248,0.28)" stroke="rgba(14,116,144,0.38)" strokeWidth="1" />

          {/* Tiny compass rose (top right) */}
          <g transform="translate(324, 62)" opacity="0.65">
            <circle cx="0" cy="0" r="14" fill="var(--bg-surface-solid)" stroke="var(--border-strong)" strokeWidth="1" />
            <path d="M 0 -10 L 3 2 L 0 0 L -3 2 Z" fill={accent} />
            <path d="M 0 10 L 2.5 2 L 0 0 L -2.5 2 Z" fill="var(--text-muted)" opacity="0.5" />
            <text x="0" y="-17" textAnchor="middle" fontSize="8" fontWeight="800" fill="var(--text-primary)">N</text>
          </g>

          {/* Hand-drawn Lapporten U-valley doodle */}
          <g transform="translate(248, 56)" opacity="0.72">
            <path d="M 0 24 L 10 6 L 20 18 Q 28 24, 36 18 L 46 6 L 56 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 6 14 L 10 6 L 14 14 M 42 14 L 46 6 L 50 14" fill="none" stroke="white" strokeWidth="1" opacity="0.8" />
          </g>

          {/* Tiny pine/birch tree doodles */}
          {[
            [116, 72], [104, 79], [164, 110], [186, 130], [106, 148],
            [298, 344], [332, 348], [108, 434], [210, 496],
          ].map(([tx, ty], i) => (
            <g key={i} transform={`translate(${tx}, ${ty})`} opacity="0.5">
              <path d="M 0 -8 L -4.5 0 L 4.5 0 Z" fill="#0f766e" />
              <line x1="0" y1="0" x2="0" y2="3" stroke="#78350f" strokeWidth="1.2" />
            </g>
          ))}

          {/* Cute mountain peaks around Kebnekaise & Tjäktja */}
          <g transform="translate(226, 304)" opacity="0.78">
            <path d="M 0 28 L 16 2 L 28 18 L 38 7 L 52 28 Z" fill="rgba(100,116,139,0.22)" stroke="var(--text-secondary)" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 11 10 L 16 2 L 21 10 Z" fill="white" opacity="0.9" />
            <text x="16" y="-2" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="var(--text-secondary)">Kebnekaise 2,096 m</text>
          </g>

          {/* Tiny reindeer doodle on the tundra */}
          <g transform="translate(68, 206)" opacity="0.55">
            <ellipse cx="0" cy="0" rx="6" ry="3.2" fill="#92400e" />
            <line x1="-3.5" y1="2.5" x2="-4" y2="7" stroke="#92400e" strokeWidth="1.1" />
            <line x1="3.5" y1="2.5" x2="4" y2="7" stroke="#92400e" strokeWidth="1.1" />
            <line x1="5" y1="-1" x2="7.5" y2="-5.5" stroke="#92400e" strokeWidth="1.3" />
            <path d="M 7.5 -6 L 6 -10 M 7.5 -6 L 10 -9.5" stroke="#92400e" strokeWidth="0.9" strokeLinecap="round" />
          </g>

          {/* Tiny rowboat doodle near Teusajaure */}
          <g transform="translate(184, 443)" opacity="0.8">
            <path d="M -8 0 Q 0 5, 8 0 Z" fill="#b45309" />
            <line x1="-2" y1="-1" x2="-6" y2="-6" stroke="#78350f" strokeWidth="1.1" />
          </g>

          {/* Tiny ferry doodle on Lake Langas */}
          <g transform="translate(278, 468)" opacity="0.82">
            <path d="M -10 2 L 10 2 L 7 6 L -7 6 Z" fill="#0369a1" />
            <rect x="-5" y="-2" width="10" height="4" rx="1" fill="white" stroke="#0369a1" strokeWidth="0.8" />
          </g>

          {/* SHARED ROUTE SPINE (Abisko -> Singi) */}
          <path
            d="M 158 52 C 138 78, 126 98, 136 126 C 148 156, 172 168, 164 192 C 154 220, 122 228, 130 248 C 136 264, 152 268, 158 278 C 164 288, 132 298, 138 318 C 144 338, 152 346, 162 364"
            fill="none"
            stroke="white"
            strokeWidth="7.5"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M 158 52 C 138 78, 126 98, 136 126 C 148 156, 172 168, 164 192 C 154 220, 122 228, 130 248 C 136 264, 152 268, 158 278 C 164 288, 132 298, 138 318 C 144 338, 152 346, 162 364"
            fill="none"
            stroke="#334155"
            strokeWidth="3.6"
            strokeDasharray="7 5"
            strokeLinecap="round"
          />

          {/* NIKKALUOKTA BRANCH (East — Teal) */}
          <path
            d="M 162 364 C 194 356, 212 342, 242 344 C 272 346, 290 356, 316 368"
            fill="none"
            stroke="white"
            strokeWidth="7"
            strokeLinecap="round"
            opacity={isNikka ? 0.85 : 0.4}
          />
          <path
            d="M 162 364 C 194 356, 212 342, 242 344 C 272 346, 290 356, 316 368"
            fill="none"
            stroke="#0d9488"
            strokeWidth={isNikka ? 4 : 2.5}
            strokeDasharray="7 5"
            strokeLinecap="round"
            opacity={isNikka ? 1 : 0.42}
          />

          {/* SALTOLUOKTA BRANCH (South — Warm Amber) */}
          <path
            d="M 162 364 C 150 382, 128 392, 132 410 C 136 428, 144 436, 148 452 C 152 468, 198 488, 244 486"
            fill="none"
            stroke="white"
            strokeWidth="7"
            strokeLinecap="round"
            opacity={!isNikka ? 0.85 : 0.4}
          />
          <path
            d="M 162 364 C 150 382, 128 392, 132 410 C 136 428, 144 436, 148 452 C 152 468, 198 488, 244 486"
            fill="none"
            stroke="#d97706"
            strokeWidth={!isNikka ? 4 : 2.5}
            strokeDasharray="7 5"
            strokeLinecap="round"
            opacity={!isNikka ? 1 : 0.42}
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
                    ? "#64748b"
                    : stop.kind === "fork"
                      ? "#7c3aed"
                      : "#1e293b";

            const isDimmed =
              (stop.branch === "nikkaluokta" && !isNikka && !isSelected) ||
              (stop.branch === "saltoluokta" && isNikka && !isSelected);

            const lx =
              stop.labelSide === "left"
                ? stop.x - 14
                : stop.labelSide === "right"
                  ? stop.x + 14
                  : stop.x;
            const ly =
              stop.labelSide === "top"
                ? stop.y - 16
                : stop.labelSide === "bottom"
                  ? stop.y + 20
                  : stop.y - 1;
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
                style={{ cursor: "pointer", opacity: isDimmed ? 0.55 : 1 }}
                role="button"
                tabIndex={0}
                aria-label={`${stop.label} — ${stop.km}, ${stop.ele}`}
              >
                {/* Invisible generous tap target */}
                <circle cx={stop.x} cy={stop.y} r="18" fill="transparent" />

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="13.5"
                    fill="none"
                    stroke={nodeColor}
                    strokeWidth="2.4"
                    opacity="0.7"
                  />
                )}

                {/* Custom cute shape per stop kind */}
                {stop.kind === "hut" || stop.kind === "end-nikka" || stop.kind === "end-salto" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <path
                      d="M -7 1 L 0 -6 L 7 1 L 6 1 L 6 7 L -6 7 L -6 1 Z"
                      fill={isSelected ? nodeColor : "white"}
                      stroke={nodeColor}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : stop.kind === "pass" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <path
                      d="M -8 6 L 0 -7 L 8 6 Z"
                      fill={isSelected ? nodeColor : "white"}
                      stroke={nodeColor}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <line x1="0" y1="-7" x2="0" y2="-13" stroke={nodeColor} strokeWidth="1.6" />
                    <path d="M 0 -13 L 6 -10.5 L 0 -8 Z" fill="#ef4444" />
                  </g>
                ) : stop.kind === "start" ? (
                  <g transform={`translate(${stop.x}, ${stop.y})`}>
                    <rect x="-8" y="-6" width="16" height="12" rx="3" fill={isSelected ? "#0f766e" : "#1e293b"} stroke="white" strokeWidth="1.8" />
                    <path d="M -4 4 L -4 -2 L 4 -2 L 4 4" fill="none" stroke="white" strokeWidth="1.6" />
                  </g>
                ) : stop.kind === "fork" ? (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="8"
                    fill={isSelected ? nodeColor : "white"}
                    stroke={nodeColor}
                    strokeWidth="2.8"
                  />
                ) : (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="5.5"
                    fill={isSelected ? nodeColor : "rgba(255,255,255,0.9)"}
                    stroke={nodeColor}
                    strokeWidth="1.8"
                  />
                )}

                {/* Crisp hand-drawn-style label */}
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  fontSize={stop.kind === "landmark" ? "8" : "9.2"}
                  fontWeight={isSelected ? "900" : "800"}
                  fill="var(--text-primary)"
                  paintOrder="stroke"
                  stroke="rgba(255,255,255,0.88)"
                  strokeWidth="3"
                  strokeLinejoin="round"
                >
                  {stop.label}
                </text>
                {stop.kind !== "landmark" && (
                  <text
                    x={lx}
                    y={ly + 9.5}
                    textAnchor={anchor}
                    fontSize="7.4"
                    fontWeight="700"
                    fill={isSelected ? nodeColor : "var(--text-muted)"}
                    paintOrder="stroke"
                    stroke="rgba(255,255,255,0.86)"
                    strokeWidth="2.5"
                  >
                    {stop.km} · {stop.ele}
                  </text>
                )}
              </g>
            );
          })}

          {/* Legend strip (bottom left) */}
          <g transform="translate(14, 496)">
            <line x1="0" y1="0" x2="14" y2="0" stroke="#0d9488" strokeWidth="3" strokeDasharray="4 3" />
            <text x="18" y="3" fontSize="7.4" fontWeight="700" fill="#0d9488">Nikkaluokta</text>
            <line x1="72" y1="0" x2="86" y2="0" stroke="#d97706" strokeWidth="3" strokeDasharray="4 3" />
            <text x="90" y="3" fontSize="7.4" fontWeight="700" fill="#d97706">Saltoluokta</text>
          </g>
        </svg>
      </div>

      {/* Selected Stop Preview Card */}
      <div className="flex items-start gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-3.5">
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
            <p className="text-[14px] leading-tight font-extrabold text-[var(--text-primary)]">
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
          <p className="text-[11.8px] leading-relaxed text-[var(--text-secondary)]">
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
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--text-primary)] transition-transform active:scale-95"
              >
                <Compass strokeWidth={2} className="h-3 w-3" />
                <span>Real Map</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
