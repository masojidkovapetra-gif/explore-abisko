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
            className="animate-aurora-fast"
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

/**
 * Swedish Lapland Heritage Graphic for Clothes & Gear card:
 * Fjällkartan contours + STF mountain cabin + Swedish winter Ledkryss cross + grazing reindeer silhouette.
 */
export function LaplandHeritageGraphicSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 140"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Subtle Fjällkartan contour lines */}
      <g fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.1">
        <path d="M108 -8 C 138 18, 178 14, 214 42" />
        <path d="M88 -8 C 122 30, 168 28, 214 62" />
      </g>

      {/* Distant Lapporten ridge */}
      <path
        d="M0 140 L 0 114 L 48 100 L 98 92 Q 116 90, 128 106 Q 140 120, 154 104 Q 168 90, 186 94 L 200 102 L 200 140 Z"
        fill="rgba(255,255,255,0.11)"
      />

      {/* Swedish winter Ledkryss trail marker on right ridge */}
      <g
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <line x1="176" y1="58" x2="176" y2="94" />
        <line x1="168" y1="63" x2="184" y2="75" />
        <line x1="184" y1="63" x2="168" y2="75" />
      </g>

      {/* Minimalist grazing reindeer silhouette on tundra */}
      <g
        fill="none"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Body & legs */}
        <path d="M134 96 h15 l3 -5" />
        <path d="M136 96 l-1.5 9" />
        <path d="M141 96 l1 9" />
        <path d="M147 96 l-1 9" />
        <path d="M150 96 l2 9" />
        {/* Antlers */}
        <path d="M152 91 c 0 -5, -3 -8, -6 -10" />
        <path d="M149 85 l -3 -1" />
        <path d="M152 91 l 3 -2" />
      </g>

      {/* Foreground snowdrift */}
      <path
        d="M0 140 L 0 120 Q 64 106, 134 118 T 200 110 L 200 140 Z"
        fill="rgba(0,0,0,0.22)"
      />
    </svg>
  );
}

/**
 * Subtle woven Sámi Duodji / Swedish Lapland accent band (crimson, gold, birch green, fjord blue).
 * Automatically adapts cleanly in Red Night Vision mode via .sami-duodji-band.
 */
export function SamiDuodjiRibbon({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`sami-duodji-band flex h-[3px] w-full overflow-hidden opacity-85 ${className}`}
    >
      <span className="h-full flex-[3] bg-[#1D4ED8]" />
      <span className="h-full flex-[1.2] bg-[#EAB308]" />
      <span className="h-full flex-[1.2] bg-[#15803D]" />
      <span className="h-full flex-[3] bg-[#C23B22]" />
    </div>
  );
}

/**
 * Atmospheric Lapporten & Aurora Curtain Banner Graphic for Aurora sub-pages (Spots, Photo, Sky).
 */
export function AuroraSubpageBannerGraphic() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 110"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="sub-aur-wave" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(52, 211, 153, 0.36)" />
          <stop offset="55%" stopColor="rgba(45, 212, 191, 0.22)" />
          <stop offset="100%" stopColor="rgba(129, 140, 248, 0.08)" />
        </linearGradient>
      </defs>
      {/* Flowing aurora wave */}
      <path
        d="M80 54 C 138 10, 205 64, 272 18 C 308 -4, 336 18, 368 8 L 368 62 C 325 46, 278 78, 220 52 C 165 28, 122 68, 80 54 Z"
        fill="url(#sub-aur-wave)"
      />
      {/* Stars */}
      <g fill="rgba(255,255,255,0.65)">
        <circle cx="212" cy="18" r="1.2" />
        <circle cx="258" cy="14" r="1.4" />
        <circle cx="312" cy="24" r="1.1" />
        <circle cx="342" cy="16" r="1.4" />
      </g>
      {/* Lapporten U-valley horizon */}
      <path
        d="M116 110 L 172 74 L 214 54 Q 236 50, 250 72 Q 266 90, 286 70 Q 304 50, 328 56 L 360 70 L 360 110 Z"
        fill="rgba(5, 10, 18, 0.48)"
      />
      <path
        d="M172 74 L 214 54 Q 236 50, 250 72 Q 266 90, 286 70 Q 304 50, 328 56 L 360 70"
        fill="none"
        stroke="rgba(110, 231, 183, 0.32)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Malmbanan Arctic Railway & Lapporten Banner Graphic for the A-to-B Travel Planner.
 */
export function MalmbananBannerGraphic() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 110"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Lapporten mountain skyline */}
      <path
        d="M128 92 L 182 58 L 220 42 Q 240 40, 254 62 Q 268 80, 286 60 Q 302 40, 324 44 L 360 58 L 360 92 Z"
        fill="rgba(255,255,255,0.12)"
      />
      {/* Railway embankment & Arctic sleeper train silhouette along Torneträsk */}
      <line
        x1="150"
        y1="88"
        x2="360"
        y2="88"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="1.5"
      />
      <g fill="rgba(255,255,255,0.22)">
        <rect x="238" y="79" width="28" height="7" rx="2" />
        <rect x="270" y="79" width="28" height="7" rx="2" />
        <path d="M302 79 h22 c4 0 7 3 8 7 h-30 z" />
      </g>
      <rect x="0" y="90" width="360" height="20" fill="rgba(0,0,0,0.16)" />
    </svg>
  );
}

/**
 * Illustrated Glacial U-Valley Cross-Section of Lapporten (Čuonjávággi) for Nature -> Geology.
 */
export function LapportenCrossSectionSvg() {
  return (
    <svg
      viewBox="0 0 360 128"
      className="h-auto w-full"
      role="img"
      aria-label="Diagram of Lapporten glacial U-valley between Tjuonatjåkka (1,554 m) and Nissuntjårro (1,738 m)"
    >
      <defs>
        <linearGradient id="lap-diag-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E2C4A" />
          <stop offset="100%" stopColor="#1E5B88" />
        </linearGradient>
        <linearGradient id="lap-diag-ice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(186, 230, 253, 0.36)" />
          <stop offset="100%" stopColor="rgba(56, 189, 248, 0.1)" />
        </linearGradient>
      </defs>

      <rect width="360" height="128" rx="16" fill="url(#lap-diag-sky)" />

      {/* Ancient Ice-Age glacier fill indicator inside the U-trough */}
      <path
        d="M114 48 Q 146 96, 184 96 Q 220 96, 250 38 Z"
        fill="url(#lap-diag-ice)"
        stroke="rgba(186, 230, 253, 0.45)"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Lapporten mountain profile: Left = Tjuonatjåkka (1,554 m), Center = Čuonjávággi (1,000 m), Right = Nissuntjårro (1,738 m) */}
      <path
        d="M0 128 L 0 98 L 48 76 L 94 44 Q 108 36, 120 56 Q 148 98, 184 98 Q 218 98, 244 46 Q 256 26, 274 36 L 322 68 L 360 88 L 360 128 Z"
        fill="#0B1929"
      />
      <path
        d="M48 76 L 94 44 Q 108 36, 120 56 Q 148 98, 184 98 Q 218 98, 244 46 Q 256 26, 274 36 L 322 68"
        fill="none"
        stroke="rgba(224, 242, 254, 0.55)"
        strokeWidth="1.6"
      />

      {/* Labels */}
      <g
        fill="#F8FAFC"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="9.5"
        fontWeight="700"
      >
        <text x="86" y="28" textAnchor="middle">
          Tjuonatjåkka
        </text>
        <text x="86" y="39" textAnchor="middle" fill="#7DD3FC" fontSize="8.5">
          1,554 m
        </text>

        <text x="184" y="72" textAnchor="middle" fill="#BAE6FD" fontSize="8.5">
          Ice-carved U-trough
        </text>
        <text x="184" y="114" textAnchor="middle" fill="#E2E8F0">
          Čuonjávággi (~1,000 m saddle)
        </text>

        <text x="266" y="18" textAnchor="middle">
          Nissuntjårro
        </text>
        <text x="266" y="29" textAnchor="middle" fill="#7DD3FC" fontSize="8.5">
          1,738 m
        </text>
      </g>
    </svg>
  );
}

/**
 * Illustrated Glacial Basin Bathymetry Cross-Section of Lake Torneträsk (Duortnosjávri)
 * for Nature -> Waters, matching LapportenCrossSectionSvg.
 */
export function TornetraskDepthSvg({
  season = "winter",
}: {
  season?: "winter" | "spring" | "summer" | "autumn";
}) {
  const isFrozen = season === "winter" || season === "spring";
  const isAutumn = season === "autumn";

  return (
    <svg
      viewBox="0 0 360 144"
      className="h-auto w-full"
      role="img"
      aria-label="Cross-section of Lake Torneträsk glacial basin: 341 m surface elevation, 51 m average depth, 168 m max depth, 70 km length"
    >
      <defs>
        <linearGradient id="trn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isAutumn ? "#101E38" : "#0E2C4A"} />
          <stop offset="100%" stopColor={isAutumn ? "#1E436A" : "#1E5B88"} />
        </linearGradient>
        <linearGradient id="trn-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#0369A1" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#082F49" />
        </linearGradient>
        <linearGradient id="trn-ice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="trn-aurora" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0" />
          <stop offset="50%" stopColor="#5EEAD4" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="360" height="144" rx="16" fill="url(#trn-sky)" />

      {isAutumn && (
        <path
          d="M52 24 C 122 8, 226 30, 308 14"
          fill="none"
          stroke="url(#trn-aurora)"
          strokeWidth="12"
          strokeLinecap="round"
        />
      )}

      <path
        d="M0 44 L 0 28 L 28 18 L 62 36 L 86 44 Z"
        fill="#0B1D31"
        opacity="0.72"
      />
      <path
        d="M276 44 L 304 32 L 334 22 L 360 30 L 360 44 Z"
        fill="#0B1D31"
        opacity="0.72"
      />

      <path
        d="M36 44 L 324 44 L 308 66 Q 268 78, 226 98 Q 186 122, 152 120 Q 116 116, 86 84 Q 60 62, 36 44 Z"
        fill="url(#trn-water)"
      />

      <path
        d="M0 144 L 0 42 L 36 44 Q 60 62, 86 84 Q 116 116, 152 120 Q 186 122, 226 98 Q 268 78, 308 66 L 324 44 L 360 42 L 360 144 Z"
        fill="#0B1929"
      />
      <path
        d="M36 44 Q 60 62, 86 84 Q 116 116, 152 120 Q 186 122, 226 98 Q 268 78, 308 66 L 324 44"
        fill="none"
        stroke="rgba(125, 211, 252, 0.42)"
        strokeWidth="1.4"
      />

      {isFrozen ? (
        <rect
          x="36"
          y="41.5"
          width="288"
          height="5.5"
          rx="2.5"
          fill="url(#trn-ice)"
        />
      ) : (
        <path
          d="M36 44 Q 72 41, 108 44 T 180 44 T 252 44 T 324 44"
          fill="none"
          stroke={isAutumn ? "#99F6E4" : "#BAE6FD"}
          strokeWidth="2"
        />
      )}

      <line
        x1="64"
        y1="67"
        x2="306"
        y2="67"
        stroke="rgba(224, 242, 254, 0.55)"
        strokeWidth="1"
        strokeDasharray="4 3"
      />

      <line
        x1="168"
        y1="47"
        x2="168"
        y2="119"
        stroke="#7DD3FC"
        strokeWidth="1.2"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="168" cy="119" r="3" fill="#38BDF8" />

      <g
        fill="#F8FAFC"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="8.5"
        fontWeight="700"
      >
        <text x="180" y="34" textAnchor="middle" fill="#E0F2FE" fontSize="9">
          {isFrozen
            ? season === "spring"
              ? "341 m a.s.l. · Softening ice lid"
              : "341 m a.s.l. · Solid ice lid (Feb–Apr)"
            : isAutumn
              ? "341 m a.s.l. · Open aurora mirror"
              : "341 m a.s.l. · Open glacial water"}
        </text>

        <text x="20" y="58" textAnchor="start" fill="#7DD3FC" fontSize="7.8">
          ← Abisko
        </text>
        <text x="342" y="58" textAnchor="end" fill="#7DD3FC" fontSize="7.8">
          Torneälven →
        </text>

        <text x="256" y="63" textAnchor="middle" fill="#BAE6FD" fontSize="8">
          51 m avg depth
        </text>

        <text x="168" y="135" textAnchor="middle" fill="#7DD3FC" fontSize="9">
          Max depth: 168 m · 2nd deepest in Sweden
        </text>

        <text
          x="118"
          y="88"
          textAnchor="middle"
          fill="#E0F2FE"
          fontSize="8"
          opacity="0.9"
        >
          17.1 km³
        </text>
      </g>
    </svg>
  );
}

/**
 * Illustrated Valley Profile & Protected Zones of Abisko National Park
 * for Nature -> National Park, matching LapportenCrossSectionSvg & TornetraskDepthSvg.
 */
export function AbiskoParkZonesSvg({
  season = "winter",
}: {
  season?: "winter" | "spring" | "summer" | "autumn";
}) {
  const isSnow = season === "winter" || season === "spring";
  const isAutumn = season === "autumn";

  const forestColor = isSnow
    ? "#334155"
    : isAutumn
      ? "#B45309"
      : "#166534";
  const slopeHighlight = isSnow
    ? "rgba(224, 242, 254, 0.65)"
    : isAutumn
      ? "rgba(253, 186, 116, 0.55)"
      : "rgba(134, 239, 172, 0.55)";

  return (
    <svg
      viewBox="0 0 360 144"
      className="h-auto w-full"
      role="img"
      aria-label="Cross-section of Abisko National Park from Lake Torneträsk (341 m) and the Bird Delta across naturum/Canyon and mountain birch forest up to Mt. Njullá (1,169 m)"
    >
      <defs>
        <linearGradient id="pk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E2C4A" />
          <stop offset="100%" stopColor="#1E5B88" />
        </linearGradient>
        <linearGradient id="pk-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#082F49" />
        </linearGradient>
      </defs>

      <rect width="360" height="144" rx="16" fill="url(#pk-sky)" />

      {/* Lake Torneträsk on left edge */}
      <rect x="0" y="102" width="76" height="42" fill="url(#pk-water)" />
      {isSnow && (
        <rect x="0" y="100" width="76" height="4" fill="#E0F2FE" />
      )}

      {/* Ground profile: Delta -> Canyon dip -> Birch valley -> Mt. Njullá -> Alpine ridge */}
      <path
        d="M66 104 L 112 100 L 128 112 L 140 96 L 210 88 L 268 42 Q 282 32, 294 42 L 336 74 L 360 82 L 360 144 L 66 144 Z"
        fill="#0B1929"
      />

      {/* Forest belt hint along valley floor */}
      <path
        d="M142 96 L 210 88 L 228 74 L 228 100 L 142 104 Z"
        fill={forestColor}
        opacity="0.52"
      />

      {/* Highlight ridge line */}
      <path
        d="M66 104 L 112 100 L 128 112 L 140 96 L 210 88 L 268 42 Q 282 32, 294 42 L 336 74 L 360 82"
        fill="none"
        stroke={slopeHighlight}
        strokeWidth="1.7"
      />

      {/* Subtle markers for key park zones */}
      <circle cx="88" cy="100" r="3" fill="#FBBF24" />
      <circle cx="152" cy="94" r="3" fill="#5EEAD4" />
      <circle cx="282" cy="36" r="3.2" fill="#7DD3FC" />

      {/* Dashed park elevation reference guides */}
      <line
        x1="88"
        y1="82"
        x2="88"
        y2="97"
        stroke="rgba(251, 191, 36, 0.55)"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <line
        x1="152"
        y1="68"
        x2="152"
        y2="91"
        stroke="rgba(94, 234, 212, 0.55)"
        strokeWidth="1"
        strokeDasharray="2 2"
      />

      {/* Labels */}
      <g
        fill="#F8FAFC"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="8.2"
        fontWeight="700"
      >
        <text x="12" y="92" fill="#BAE6FD" fontSize="7.6">
          Torneträsk
        </text>
        <text x="12" y="120" fill="#E0F2FE" fontSize="7.6">
          341 m
        </text>

        <text x="88" y="68" textAnchor="middle" fill="#FDE68A" fontSize="7.8">
          Bird Delta
        </text>
        <text x="88" y="78" textAnchor="middle" fill="#FCD34D" fontSize="6.9">
          Closed May–Jul
        </text>

        <text x="156" y="54" textAnchor="middle" fill="#CCFBF1" fontSize="8">
          naturum &amp; STF
        </text>
        <text x="156" y="64" textAnchor="middle" fill="#99F6E4" fontSize="7">
          Canyon · Mile 0
        </text>

        <text x="206" y="114" textAnchor="middle" fill="#CBD5E1" fontSize="7.5">
          Birch forest · Kungsleden
        </text>

        <text x="282" y="18" textAnchor="middle" fontSize="9">
          Mt. Njullá
        </text>
        <text x="282" y="28" textAnchor="middle" fill="#7DD3FC" fontSize="8">
          1,169 m · Alpine flora
        </text>

        <text x="180" y="135" textAnchor="middle" fill="#7DD3FC" fontSize="8.6">
          77 km² · Founded 1909 · Gabna Sámi homeland
        </text>
      </g>
    </svg>
  );
}

/**
 * Illustrated Timeline of Abisko (Sámi homeland, 1902 railway & STF, 1903 ANS, 1909 National Park, Today)
 * for Nature -> History, matching LapportenCrossSectionSvg, TornetraskDepthSvg & AbiskoParkZonesSvg.
 */
export function AbiskoTimelineSvg() {
  const milestones = [
    { x: 36, year: "Sápmi", label: "Homeland", sub: "Millennia", color: "#FBBF24" },
    { x: 108, year: "1902", label: "Rail & STF", sub: "Malmbanan", color: "#7DD3FC" },
    { x: 180, year: "1903", label: "ANS Lab", sub: "Climate data", color: "#5EEAD4" },
    { x: 252, year: "1909", label: "Nat. Park", sub: "1st in Europe", color: "#86EFAC" },
    { x: 324, year: "Today", label: "~150 locals", sub: "68.35° N", color: "#F8FAFC" },
  ];

  return (
    <svg
      viewBox="0 0 360 128"
      className="h-auto w-full"
      role="img"
      aria-label="Timeline of Abisko: Sámi homeland, 1902 Malmbanan railway and STF Turiststation, 1903 Abisko Scientific Research Station, 1909 National Park founded, and today's village of ~150 residents"
    >
      <defs>
        <linearGradient id="hist-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E2C4A" />
          <stop offset="100%" stopColor="#1B4D74" />
        </linearGradient>
        <linearGradient id="hist-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.85" />
          <stop offset="35%" stopColor="#7DD3FC" stopOpacity="0.9" />
          <stop offset="70%" stopColor="#86EFAC" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <rect width="360" height="128" rx="16" fill="url(#hist-sky)" />

      {/* Subtle Lapporten backdrop silhouette */}
      <path
        d="M0 128 L0 98 L 62 76 L 118 46 Q 134 38, 148 54 Q 178 86, 206 54 Q 222 36, 238 48 L 302 80 L 360 98 L 360 128 Z"
        fill="#0B1929"
        opacity="0.52"
      />

      {/* Horizontal timeline track */}
      <line
        x1="36"
        y1="64"
        x2="324"
        y2="64"
        stroke="url(#hist-line)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Milestone nodes and labels */}
      <g fontFamily="ui-sans-serif, system-ui, sans-serif">
        {milestones.map((m) => (
          <g key={m.year}>
            <circle
              cx={m.x}
              cy="64"
              r="7.5"
              fill="#0B1929"
              stroke={m.color}
              strokeWidth="2.2"
            />
            <circle cx={m.x} cy="64" r="3" fill={m.color} />

            <text
              x={m.x}
              y="44"
              textAnchor="middle"
              fill={m.color}
              fontSize="10.2"
              fontWeight="800"
            >
              {m.year}
            </text>
            <text
              x={m.x}
              y="88"
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="8.8"
              fontWeight="700"
            >
              {m.label}
            </text>
            <text
              x={m.x}
              y="101"
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="7.4"
              fontWeight="600"
            >
              {m.sub}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}


