import type { AstronomyData, SeasonId } from "@/lib/types";

/**
 * Custom lightweight Nordic / Arctic vector artwork tailored to Abisko (68.35° N).
 * Pure SVG so it stays razor-sharp on retina phones and adds zero image weight.
 */

export function WeatherGraphicSvg({
  symbolCode,
  isDark,
  windSpeedMs,
}: {
  symbolCode?: string;
  isDark: boolean;
  windSpeedMs: number;
}) {
  const code = (symbolCode ?? "").toLowerCase();
  const isSnow = code.includes("snow") || code.includes("sleet");
  const isRain = code.includes("rain");
  const isWindy = windSpeedMs >= 8;
  const isClear = code.includes("clear") || code.includes("fair");

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 140"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="wx-peak-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.03)" />
        </linearGradient>
        <linearGradient id="wx-peak-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
        </linearGradient>
      </defs>

      {/* Sky element */}
      {isClear && !isDark ? (
        <g opacity="0.5">
          <circle cx="164" cy="28" r="24" fill="rgba(254, 240, 138, 0.35)" />
          <circle cx="164" cy="28" r="13" fill="rgba(254, 249, 195, 0.65)" />
        </g>
      ) : isClear && isDark ? (
        <g opacity="0.55">
          <circle cx="166" cy="26" r="11" fill="rgba(226, 232, 240, 0.55)" />
          <circle cx="140" cy="20" r="1.4" fill="white" />
          <circle cx="122" cy="36" r="1.1" fill="white" />
          <circle cx="182" cy="48" r="1.2" fill="white" />
        </g>
      ) : (
        <g opacity="0.28" fill="white">
          <ellipse cx="152" cy="30" rx="28" ry="11" />
          <ellipse cx="170" cy="34" rx="22" ry="9" />
          <ellipse cx="132" cy="36" rx="18" ry="7" />
        </g>
      )}

      {/* Precipitation / Wind accents */}
      {isSnow && (
        <g fill="rgba(255,255,255,0.72)">
          <circle cx="132" cy="54" r="2" />
          <circle cx="150" cy="64" r="1.6" />
          <circle cx="168" cy="52" r="2.2" />
          <circle cx="180" cy="70" r="1.5" />
          <circle cx="142" cy="80" r="1.8" />
          <circle cx="162" cy="78" r="1.4" />
        </g>
      )}
      {isRain && (
        <g stroke="rgba(224,242,254,0.6)" strokeWidth="1.6" strokeLinecap="round">
          <line x1="138" y1="50" x2="132" y2="66" />
          <line x1="154" y1="54" x2="148" y2="70" />
          <line x1="170" y1="50" x2="164" y2="66" />
          <line x1="182" y1="58" x2="176" y2="74" />
        </g>
      )}
      {isWindy && (
        <g
          fill="none"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M116 56 Q 144 48, 174 56 T 196 52" />
          <path d="M126 68 Q 154 62, 186 68" />
        </g>
      )}

      {/* Abisko mountain ridge silhouette */}
      <path
        d="M0 140 L0 112 L34 94 L66 108 L108 82 L148 102 L182 86 L200 96 L200 140 Z"
        fill="url(#wx-peak-back)"
      />
      <path
        d="M0 140 L0 124 L46 106 L86 122 L134 98 L174 114 L200 104 L200 140 Z"
        fill="url(#wx-peak-front)"
      />
    </svg>
  );
}

export function AuroraCurtainSvg({
  mode,
}: {
  mode: "active" | "wait" | "quiet" | "twilight" | "midnight-sun";
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 140"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="aur-ribbon-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(167, 243, 208, 0.05)" />
          <stop offset="45%" stopColor="rgba(52, 211, 153, 0.55)" />
          <stop offset="100%" stopColor="rgba(16, 185, 129, 0.04)" />
        </linearGradient>
        <linearGradient id="aur-ribbon-2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(45, 212, 191, 0.45)" />
          <stop offset="55%" stopColor="rgba(168, 85, 247, 0.34)" />
          <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
        </linearGradient>
        <radialGradient id="aur-sun-glow" cx="80%" cy="22%" r="48%">
          <stop offset="0%" stopColor="rgba(253, 224, 71, 0.58)" />
          <stop offset="55%" stopColor="rgba(251, 146, 60, 0.24)" />
          <stop offset="100%" stopColor="rgba(251, 146, 60, 0)" />
        </radialGradient>
      </defs>

      {mode === "active" && (
        <>
          <path
            d="M-8 66 C 32 14, 74 78, 124 22 C 152 -4, 178 24, 208 10 L 208 86 C 170 68, 142 94, 102 68 C 60 44, 24 88, -8 78 Z"
            fill="url(#aur-ribbon-1)"
            className="animate-aurora-slow"
          />
          <path
            d="M12 46 C 54 6, 104 64, 156 16 C 176 0, 192 14, 208 8 L 208 58 C 172 44, 134 72, 92 48 C 54 28, 30 62, 12 46 Z"
            fill="url(#aur-ribbon-2)"
          />
          <g fill="rgba(255,255,255,0.75)">
            <circle cx="28" cy="20" r="1.1" />
            <circle cx="88" cy="14" r="1.4" />
            <circle cx="144" cy="24" r="1" />
            <circle cx="176" cy="18" r="1.3" />
          </g>
        </>
      )}

      {mode === "wait" && (
        <>
          <path
            d="M0 58 C 44 26, 98 68, 150 28 C 172 14, 188 26, 206 18 L 206 72 C 166 56, 122 82, 74 58 C 40 42, 18 68, 0 64 Z"
            fill="rgba(52, 211, 153, 0.22)"
          />
          <g fill="rgba(255,255,255,0.55)">
            <circle cx="34" cy="22" r="1.1" />
            <circle cx="118" cy="18" r="1.3" />
            <circle cx="168" cy="30" r="1.1" />
            <circle cx="184" cy="14" r="1.4" />
          </g>
        </>
      )}

      {mode === "quiet" && (
        <g fill="rgba(226,232,240,0.6)">
          <circle cx="24" cy="26" r="1.1" />
          <circle cx="62" cy="18" r="1.3" />
          <circle cx="112" cy="30" r="1" />
          <circle cx="148" cy="16" r="1.5" />
          <circle cx="174" cy="34" r="1.2" />
          <circle cx="188" cy="20" r="1" />
        </g>
      )}

      {(mode === "twilight" || mode === "midnight-sun") && (
        <>
          <rect x="0" y="0" width="200" height="140" fill="url(#aur-sun-glow)" />
          <circle
            cx="162"
            cy={mode === "midnight-sun" ? "30" : "66"}
            r={mode === "midnight-sun" ? "16" : "20"}
            fill={
              mode === "midnight-sun"
                ? "rgba(254, 240, 138, 0.65)"
                : "rgba(251, 146, 60, 0.32)"
            }
          />
        </>
      )}

      {/* Iconic Lapporten (Čuonjávággi) U-shaped valley silhouette */}
      <path
        d="M0 140 L0 112 L30 100 L64 90 Q 82 88, 94 108 Q 108 124, 124 106 Q 138 88, 158 90 L 184 98 L 200 108 L 200 140 Z"
        fill="rgba(5, 10, 18, 0.44)"
      />
    </svg>
  );
}

export function SunArcGraphicSvg({
  astronomy,
  activeSeason,
  isPreviewingOtherSeason,
}: {
  astronomy: AstronomyData;
  activeSeason: SeasonId;
  isPreviewingOtherSeason: boolean;
}) {
  const isBright = isPreviewingOtherSeason
    ? activeSeason !== "winter"
    : !astronomy.isDarkEnough && !astronomy.isPolarNight;

  const isPolarNight = isPreviewingOtherSeason
    ? activeSeason === "winter"
    : astronomy.isPolarNight;

  // Map sun altitude (-18°..+30°) onto vertical position relative to horizon y=92
  const alt = isPreviewingOtherSeason
    ? activeSeason === "summer"
      ? 22
      : activeSeason === "winter"
        ? -8
        : 10
    : astronomy.sunAltitudeDeg;

  const clampedAlt = Math.max(-18, Math.min(28, alt));
  const orbY = 92 - clampedAlt * 2.1; // above horizon if positive, below if negative
  const orbX = isBright ? 148 : 154;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 140"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id="day-orb-glow" cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={
              isBright
                ? "rgba(254, 240, 138, 0.85)"
                : "rgba(244, 114, 182, 0.52)"
            }
          />
          <stop
            offset="100%"
            stopColor={
              isBright
                ? "rgba(251, 191, 36, 0)"
                : "rgba(129, 140, 248, 0)"
            }
          />
        </radialGradient>
      </defs>

      {/* Subtle stars when polar night / dark */}
      {!isBright && (
        <g fill="rgba(255,255,255,0.6)">
          <circle cx="122" cy="22" r="1.2" />
          <circle cx="146" cy="14" r="1.4" />
          <circle cx="176" cy="28" r="1.1" />
          <circle cx="164" cy="44" r="1" />
        </g>
      )}

      {/* Dashed sun-path arc */}
      <path
        d={
          isPolarNight
            ? "M 92 126 Q 146 84, 198 124"
            : "M 88 106 Q 146 22, 200 100"
        }
        fill="none"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.5"
        strokeDasharray="3.5 4"
      />

      {/* Horizon line */}
      <line
        x1="0"
        y1="96"
        x2="200"
        y2="96"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
      />

      {/* Sun / twilight glow orb */}
      <circle cx={orbX} cy={orbY} r="28" fill="url(#day-orb-glow)" />
      <circle
        cx={orbX}
        cy={orbY}
        r={isBright ? "7.5" : "5.5"}
        fill={isBright ? "#FEF9C3" : "#FBCFE8"}
        opacity="0.9"
      />

      {/* Distant tundra horizon ridge */}
      <path
        d="M0 140 L0 108 Q 52 94, 108 106 T 200 100 L 200 140 Z"
        fill="rgba(10, 12, 28, 0.34)"
      />
    </svg>
  );
}

export function TopoContoursSvg({
  opacity = 0.2,
}: {
  opacity?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 150"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity }}
    >
      <g fill="none" stroke="white" strokeWidth="1.2">
        <path d="M110 -10 C 138 18, 186 12, 232 46" />
        <path d="M92 -10 C 124 30, 178 24, 232 66" />
        <path d="M72 -10 C 110 44, 168 40, 232 88" />
        <path d="M52 -10 C 98 60, 158 58, 232 112" />
        <path d="M134 160 C 154 128, 192 122, 232 134" />
        <path d="M-12 124 C 34 104, 72 118, 104 160" />
      </g>
    </svg>
  );
}

export function LapportenPlannerGraphic() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 96"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Subtle topographic rings */}
      <g fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.1">
        <path d="M220 -12 C 254 14, 306 12, 372 36" />
        <path d="M196 -12 C 238 28, 298 26, 372 56" />
        <path d="M172 -12 C 222 42, 290 42, 372 78" />
      </g>
      {/* Lapporten mountain gate silhouette on the right */}
      <path
        d="M150 96 L 198 66 L 234 46 Q 254 44, 268 68 Q 282 84, 300 66 Q 316 44, 336 48 L 360 60 L 360 96 Z"
        fill="rgba(255,255,255,0.12)"
      />
      <path
        d="M0 96 L 0 84 Q 76 72, 158 84 T 360 76 L 360 96 Z"
        fill="rgba(0,0,0,0.14)"
      />
    </svg>
  );
}

/**
 * Custom Abisko Explore header backdrop: Fjällkartan contour lines,
 * Lapporten ridge, and a subtle Swedish mountain trail winter cross (Ledkryss).
 */
export function ExploreBannerGraphic() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 110"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <g fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth="1.15">
        <path d="M190 -10 C 228 20, 290 16, 372 44" />
        <path d="M162 -10 C 208 36, 282 32, 372 68" />
        <path d="M134 -10 C 190 52, 274 48, 372 90" />
      </g>
      {/* Distant Njullá & Lapporten mountain skyline */}
      <path
        d="M110 110 L 164 74 L 208 52 Q 228 48, 244 72 Q 260 90, 280 70 Q 298 48, 320 52 L 360 68 L 360 110 Z"
        fill="rgba(255,255,255,0.11)"
      />
      {/* Subtle Swedish mountain trail Ledkryss silhouette on right */}
      <g stroke="rgba(255,255,255,0.22)" strokeWidth="1.7" strokeLinecap="round">
        <line x1="322" y1="22" x2="322" y2="62" />
        <line x1="312" y1="27" x2="332" y2="41" />
        <line x1="332" y1="27" x2="312" y2="41" />
      </g>
      <path
        d="M0 110 L 0 92 Q 95 78, 188 92 T 360 84 L 360 110 Z"
        fill="rgba(0,0,0,0.15)"
      />
    </svg>
  );
}

/**
 * Custom Abisko Nature & Sápmi header backdrop: Lapporten skyline,
 * Arctic pine silhouettes, and calm Lake Torneträsk reflection lines.
 */
export function NatureBannerGraphic() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 110"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Subtle polar stars */}
      <g fill="rgba(255,255,255,0.42)">
        <circle cx="242" cy="20" r="1.2" />
        <circle cx="278" cy="14" r="1.5" />
        <circle cx="318" cy="24" r="1.1" />
        <circle cx="342" cy="16" r="1.3" />
      </g>
      {/* Lapporten valley ridge */}
      <path
        d="M126 92 L 178 60 L 216 42 Q 238 40, 252 64 Q 268 82, 286 62 Q 302 40, 326 44 L 360 58 L 360 92 Z"
        fill="rgba(255,255,255,0.11)"
      />
      {/* Minimalist Nordic spruce silhouettes along the lake edge */}
      <g fill="rgba(0,0,0,0.22)">
        <polygon points="296,94 303,72 310,94" />
        <polygon points="312,94 321,64 330,94" />
        <polygon points="330,94 338,74 346,94" />
      </g>
      {/* Lake Torneträsk foreground & gentle water ripples */}
      <rect x="0" y="90" width="360" height="20" fill="rgba(0,0,0,0.18)" />
      <g stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeLinecap="round">
        <line x1="210" y1="98" x2="262" y2="98" />
        <line x1="234" y1="104" x2="294" y2="104" />
      </g>
    </svg>
  );
}

