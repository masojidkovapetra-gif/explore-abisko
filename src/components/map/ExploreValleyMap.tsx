import { useState } from "react";
import type { MapLayerId, MapPin } from "@/lib/types";
import { EXPLORE_MAP_PINS } from "@/data/mapPins";

interface ExploreValleyMapProps {
  selectedPinId?: string;
  onSelectPin?: (pinId: string) => void;
  defaultLayer?: MapLayerId;
}

const LAYERS: { id: MapLayerId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "trails", label: "Hikes & Lakes" },
  { id: "stay", label: "Stay" },
  { id: "eat", label: "Eat" },
  { id: "transport", label: "Train" },
  { id: "aurora", label: "Aurora" },
];

function pinColor(layer: MapPin["layer"], isSelected: boolean): string {
  if (isSelected) return "var(--map-pin-active)";
  switch (layer) {
    case "trails":
      return "var(--accent-go)";
    case "eat":
      return "var(--accent-wait)";
    case "aurora":
      return "var(--accent-storm)";
    case "transport":
      return "var(--accent-stop)";
    default:
      return "var(--map-pin)";
  }
}

export function ExploreValleyMap({
  selectedPinId: controlledPinId,
  onSelectPin,
  defaultLayer = "all",
}: ExploreValleyMapProps) {
  const [activeLayer, setActiveLayer] = useState<MapLayerId>(defaultLayer);
  const [internalPinId, setInternalPinId] = useState<string>("map-stornabben");

  const activePinId = controlledPinId ?? internalPinId;

  const handlePick = (id: string) => {
    setInternalPinId(id);
    onSelectPin?.(id);
  };

  const visiblePins =
    activeLayer === "all"
      ? EXPLORE_MAP_PINS
      : EXPLORE_MAP_PINS.filter((p) => p.layer === activeLayer);

  const selectedPin =
    EXPLORE_MAP_PINS.find((p) => p.id === activePinId) ?? visiblePins[0];

  return (
    <section
      aria-label="Interactive offline map of Abisko valley"
      className="surface-card overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
            Explore Abisko Offline Map
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Stornabben, Njakajaure, train stops, stays &amp; grocery · Works offline
          </p>
        </div>
        <span className="mono-num shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
          N ↑
        </span>
      </div>

      {/* Layer pills */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2.5">
        {LAYERS.map((l) => {
          const active = activeLayer === l.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveLayer(l.id)}
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
              style={{
                background: active
                  ? "var(--accent-sky-soft)"
                  : "var(--bg-surface-elevated)",
                color: active ? "var(--accent-sky)" : "var(--text-secondary)",
                border: active
                  ? "1px solid var(--accent-sky)"
                  : "1px solid var(--border-subtle)",
              }}
            >
              {l.label}
            </button>
          );
        })}
      </div>

      <div className="relative px-2 pb-2">
        <svg
          viewBox="0 0 640 360"
          className="h-auto w-full rounded-2xl border border-[var(--border-subtle)]"
          role="img"
          aria-label="Offline vector map of Abisko Turiststation, Abisko Östra, Lake Torneträsk, Stornabben, Lake Njakajaure, E10 highway, railway, and Lapporten"
        >
          <defs>
            <linearGradient id="exploreLakeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--map-water-deep)" />
              <stop offset="100%" stopColor="var(--map-water)" />
            </linearGradient>
          </defs>

          {/* Land base */}
          <rect width="640" height="360" fill="var(--map-land)" />

          {/* Subtle elevation contours */}
          <path
            d="M 0 278 Q 120 256, 224 292 T 444 298 T 640 264"
            fill="none"
            stroke="var(--map-contour)"
            strokeWidth="1.2"
          />
          <path
            d="M 0 326 Q 170 306, 300 332 T 530 318 T 640 296"
            fill="none"
            stroke="var(--map-contour)"
            strokeWidth="1.2"
          />

          {/* Lake Torneträsk (North) with Stornabben promontory jutting out in NE */}
          <path
            d="M 0 0 L 640 0 L 640 120 C 612 126, 594 148, 566 138 C 546 131, 536 122, 502 124 C 455 127, 385 112, 315 104 C 245 96, 195 104, 145 116 C 95 128, 45 124, 0 112 Z"
            fill="url(#exploreLakeGrad)"
          />
          <path
            d="M 0 112 C 45 124, 95 128, 145 116 C 195 104, 245 96, 315 104 C 385 112, 455 127, 502 124 C 536 122, 546 131, 566 138 C 594 148, 612 126, 640 120"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />

          {/* Small Lake Njakajaure */}
          <ellipse
            cx="218"
            cy="304"
            rx="22"
            ry="10"
            fill="var(--map-water)"
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
          <text
            x="218"
            y="324"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontSize="8.5"
            fontFamily="var(--font-mono)"
          >
            Njakajaure
          </text>

          {/* Abiskojåkka River / Canyon */}
          <path
            d="M 102 360 C 98 310, 92 268, 96 225 C 100 185, 114 152, 134 118"
            fill="none"
            stroke="var(--map-water)"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M 102 360 C 98 310, 92 268, 96 225 C 100 185, 114 152, 134 118"
            fill="none"
            stroke="var(--accent-sky)"
            strokeOpacity="0.25"
            strokeWidth="2"
          />

          {/* Scenic walking path linking Östra & Turiststation along shore */}
          <path
            d="M 178 198 C 236 146, 310 126, 390 144 C 446 156, 488 156, 558 144"
            fill="none"
            stroke="var(--accent-go)"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />

          {/* Malmbanan Railway */}
          <path
            d="M 0 190 C 105 180, 225 188, 335 200 C 445 212, 540 220, 640 234"
            fill="none"
            stroke="var(--map-rail)"
            strokeWidth="2.4"
          />
          <path
            d="M 0 190 C 105 180, 225 188, 335 200 C 445 212, 540 220, 640 234"
            fill="none"
            stroke="var(--bg-canvas)"
            strokeWidth="1.1"
            strokeDasharray="5 6"
          />

          {/* E10 Highway */}
          <path
            d="M 0 176 C 110 166, 228 174, 340 186 C 450 198, 545 206, 640 220"
            fill="none"
            stroke="var(--map-road)"
            strokeWidth="3"
          />

          {/* Mt. Njullá silhouette (SW) */}
          <path
            d="M 0 360 L 0 248 L 46 216 L 86 248 L 82 360 Z"
            fill="var(--map-mountain)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />

          {/* Lapporten Silhouette (SE) */}
          <path
            d="M 488 358 L 534 300 Q 548 286, 560 304 Q 576 326, 594 302 Q 608 284, 624 302 L 640 326 L 640 358 Z"
            fill="var(--map-mountain)"
            stroke="var(--border-subtle)"
            strokeWidth="1.2"
          />

          {/* Labels */}
          <text
            x="320"
            y="48"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="0.18em"
          >
            LAKE TORNETRÄSK
          </text>
          <text
            x="320"
            y="64"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            2 KM WALK BETWEEN HUBS · OFF-HIGHWAY LAKE PATH
          </text>
          <text
            x="568"
            y="112"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="9.5"
            fontWeight="600"
          >
            Stornabben
          </text>
          <text
            x="40"
            y="344"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="9.5"
            fontWeight="600"
          >
            Mt. Njullá
          </text>
          <text
            x="574"
            y="345"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="10"
            fontWeight="600"
          >
            Lapporten (SE)
          </text>

          {/* E10 tag */}
          <g transform="translate(302, 166)">
            <rect
              x="0"
              y="0"
              width="32"
              height="16"
              rx="5"
              fill="var(--bg-surface-elevated)"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <text
              x="16"
              y="11.5"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              E10
            </text>
          </g>

          {/* Interactive Pins */}
          {EXPLORE_MAP_PINS.map((pin) => {
            const isVisible =
              activeLayer === "all" || pin.layer === activeLayer;
            const isSelected = selectedPin?.id === pin.id;
            const fill = pinColor(pin.layer, isSelected);

            return (
              <g
                key={pin.id}
                transform={`translate(${pin.x}, ${pin.y})`}
                onClick={() => handlePick(pin.id)}
                role="button"
                tabIndex={0}
                aria-label={`Select ${pin.label}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handlePick(pin.id);
                  }
                }}
                style={{
                  cursor: "pointer",
                  opacity: isVisible || isSelected ? 1 : 0.16,
                  transition: "opacity 160ms ease",
                }}
              >
                <circle r="20" fill="transparent" />
                {isSelected && (
                  <circle r="18" fill={fill} fillOpacity="0.22" />
                )}
                <circle
                  r={isSelected ? "12" : "9.5"}
                  fill={fill}
                  stroke="var(--bg-canvas)"
                  strokeWidth="2"
                />
                <text
                  x="0"
                  y="3.2"
                  textAnchor="middle"
                  fill="var(--map-pin-text)"
                  fontSize={isSelected ? "8.5" : "7.8"}
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  pointerEvents="none"
                >
                  {pin.shortNum}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected pin readout */}
      {selectedPin && (
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="mono-num inline-flex h-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                style={{
                  background: pinColor(selectedPin.layer, true),
                  color: "var(--map-pin-text)",
                }}
              >
                {selectedPin.shortNum}
              </span>
              <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                {selectedPin.label}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
              {selectedPin.subtitle}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
              {selectedPin.hub} · {selectedPin.walkNote}
            </p>
          </div>
          <a
            href={`https://maps.google.com/?q=${selectedPin.lat},${selectedPin.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mono-num shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            GPS ↗
          </a>
        </div>
      )}
    </section>
  );
}
