import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Cloud,
  CloudOff,
  Compass,
  Minus,
  MoonStar,
  RefreshCw,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
  X,
} from "lucide-react";
import type {
  AuroraHourLevel,
  AuroraTonightPlan,
} from "@/lib/auroraTimeline";
import type {
  SkyVisualMode,
  VerdictResult,
  WeatherSnapshot,
} from "@/lib/types";
import { AuroraCurtainIcon } from "@/components/icons/AbiskoIcons";

interface AuroraTimelineCardProps {
  plan: AuroraTonightPlan;
  verdict: VerdictResult;
  weather: WeatherSnapshot;
  onOpenSpots: () => void;
  isRefreshing?: boolean;
  onRefreshLive?: () => void;
}

function LivingLapportenSky({
  mode,
  weather,
  isRefreshing,
  onRefreshLive,
}: {
  mode: SkyVisualMode;
  weather: WeatherSnapshot;
  isRefreshing?: boolean;
  onRefreshLive?: () => void;
}) {
  const isDaylight = mode === "daylight";
  const isCloudy = mode === "cloudy";
  const isStarsOnly = mode === "stars";
  const isStorm = mode === "storm";
  const showAurora = mode === "aurora" || mode === "storm";

  const skyTop = isDaylight
    ? "#16447A"
    : isCloudy
      ? "#0E1624"
      : isStorm
        ? "#03161E"
        : "#040C17";
  const skyMid = isDaylight
    ? "#2E74B8"
    : isCloudy
      ? "#192639"
      : isStorm
        ? "#072F32"
        : "#0A1B2E";
  const skyBottom = isDaylight ? "#70AFDC" : "#0B1622";
  const ridgeColor = isDaylight ? "#19314B" : "#08101A";
  const ridgeRim = isDaylight
    ? "#DBEAFE"
    : showAurora
      ? "#6EE7B7"
      : "#94A3B8";

  return (
    <div className="night-media-filter relative h-40 w-full overflow-hidden border-b border-white/8">
      <svg
        aria-hidden="true"
        viewBox="0 0 600 190"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="aurHeroSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="68%" stopColor={skyMid} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>

          <linearGradient id="aurCurtainMain" x1="0" y1="1" x2="0" y2="0">
            <stop
              offset="0%"
              stopColor={isStorm ? "#F0ABFC" : "#34D399"}
              stopOpacity={isStorm ? "0.86" : "0.78"}
            />
            <stop offset="35%" stopColor="#34D399" stopOpacity="0.92" />
            <stop offset="72%" stopColor="#14B8A6" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="aurCurtainAlt" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.54" />
            <stop offset="55%" stopColor="#818CF8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>

          <filter id="aurSoftBlur" x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur stdDeviation="7.5" />
          </filter>
        </defs>

        <rect width="600" height="190" fill="url(#aurHeroSky)" />

        {isDaylight && (
          <ellipse
            cx="300"
            cy="132"
            rx="195"
            ry="54"
            fill="#FEF3C7"
            fillOpacity="0.38"
          />
        )}

        {!isDaylight && !isCloudy && (
          <g fill="#F8FAFC">
            {[
              [48, 28, 1.3, 0.75],
              [112, 18, 1.5, 0.88],
              [184, 34, 1.1, 0.62],
              [256, 20, 1.6, 0.82],
              [344, 26, 1.2, 0.78],
              [422, 16, 1.6, 0.88],
              [492, 32, 1.2, 0.68],
              [552, 22, 1.4, 0.8],
              [302, 48, 1.1, 0.58],
              [150, 58, 1.0, 0.55],
              [456, 54, 1.1, 0.62],
            ].map(([cx, cy, r, op], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fillOpacity={op} />
            ))}
          </g>
        )}

        {isStarsOnly && (
          <circle cx="486" cy="44" r="10" fill="#E2E8F0" fillOpacity="0.26" />
        )}

        {showAurora && (
          <g
            filter="url(#aurSoftBlur)"
            className={isStorm ? "animate-aurora-fast" : "animate-aurora-slow"}
            opacity={isStorm ? 0.98 : 0.85}
          >
            <path
              d="M -30 120 C 85 74, 175 130, 295 72 C 405 18, 495 88, 630 50 L 630 0 C 500 32, 405 -12, 295 28 C 175 68, 85 26, -30 68 Z"
              fill="url(#aurCurtainMain)"
            />
            <path
              d="M 20 108 C 155 64, 255 114, 390 54 C 480 18, 545 64, 620 40 L 620 14 C 545 36, 480 -4, 390 30 C 255 82, 155 40, 20 78 Z"
              fill="url(#aurCurtainAlt)"
            />
          </g>
        )}

        {isCloudy && (
          <g className="animate-cloud-drift" fill="#94A3B8">
            <ellipse cx="110" cy="64" rx="125" ry="34" fillOpacity="0.28" />
            <ellipse cx="290" cy="52" rx="155" ry="38" fillOpacity="0.32" />
            <ellipse cx="495" cy="66" rx="135" ry="36" fillOpacity="0.28" />
            <ellipse cx="205" cy="96" rx="145" ry="30" fillOpacity="0.22" />
            <ellipse cx="430" cy="98" rx="150" ry="28" fillOpacity="0.24" />
          </g>
        )}

        {/* Iconic Lapporten (Čuonjávággi) Mountain Horizon */}
        <path
          d="M 0 156 L 96 138 L 184 118 Q 214 110, 240 130 Q 278 154, 322 126 Q 354 104, 392 120 L 496 140 L 600 150 L 600 190 L 0 190 Z"
          fill={ridgeColor}
        />
        <path
          d="M 96 138 L 184 118 Q 214 110, 240 130 Q 278 154, 322 126 Q 354 104, 392 120 L 496 140"
          fill="none"
          stroke={ridgeRim}
          strokeOpacity={showAurora ? "0.4" : "0.24"}
          strokeWidth="1.5"
        />

        {/* Lake Torneträsk Reflection */}
        <rect
          x="0"
          y="164"
          width="600"
          height="26"
          fill={isDaylight ? "#17304D" : "#06101B"}
        />
        {showAurora && (
          <ellipse
            cx="300"
            cy="176"
            rx="170"
            ry="7"
            fill="#34D399"
            fillOpacity="0.28"
          />
        )}
      </svg>

      {/* Top overlay: Lapporten Coordinate Tag + Live Temp/Wind Pill + Discreet Sync */}
      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-1.5">
        <span className="mono-num inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/90 ring-1 ring-white/15 backdrop-blur-md">
          <AuroraCurtainIcon strokeWidth={2} className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
          <span>Abisko · 68.35°N</span>
        </span>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="mono-num flex items-center gap-1.5 whitespace-nowrap rounded-full bg-black/52 px-2.5 py-1 text-[10.5px] font-semibold text-white/92 ring-1 ring-white/15 backdrop-blur-md">
            <span className="inline-flex items-center gap-0.5">
              <Thermometer className="h-3 w-3 shrink-0 text-sky-300" />
              {weather.temperatureC > 0
                ? `+${weather.temperatureC}`
                : weather.temperatureC}
              °C
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Wind className="h-3 w-3 shrink-0 text-sky-200" />
              {weather.windSpeedMs.toFixed(1)}m/s
            </span>
          </div>

          {onRefreshLive && (
            <button
              id="live-refresh-btn"
              type="button"
              onClick={onRefreshLive}
              disabled={isRefreshing}
              aria-label="Sync live aurora and weather forecast"
              title="Sync live forecast"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/52 text-white/85 ring-1 ring-white/15 backdrop-blur-md transition-transform hover:text-white active:scale-95 disabled:opacity-60"
            >
              <RefreshCw
                strokeWidth={2}
                className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Smooth transition into obsidian card body */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, var(--bg-surface-solid) 100%)",
        }}
      />
    </div>
  );
}

function levelStyle(level: AuroraHourLevel): {
  bar: string;
  text: string;
  bg: string;
  heightPct: number;
} {
  switch (level) {
    case "high":
      return {
        bar: "#4ADE80",
        text: "#4ADE80",
        bg: "rgba(74, 222, 128, 0.16)",
        heightPct: 96,
      };
    case "good":
      return {
        bar: "#34D399",
        text: "#34D399",
        bg: "rgba(52, 211, 153, 0.14)",
        heightPct: 78,
      };
    case "possible":
      return {
        bar: "#2DD4BF",
        text: "#5EEAD4",
        bg: "rgba(45, 212, 191, 0.13)",
        heightPct: 56,
      };
    case "low":
      return {
        bar: "#64748B",
        text: "#94A3B8",
        bg: "rgba(148, 163, 184, 0.12)",
        heightPct: 30,
      };
    case "cloudy":
      return {
        bar: "#D97777",
        text: "#F87171",
        bg: "rgba(217, 119, 119, 0.12)",
        heightPct: 18,
      };
    case "bright":
      return {
        bar: "#D4A359",
        text: "#FBBF24",
        bg: "rgba(212, 163, 89, 0.12)",
        heightPct: 12,
      };
  }
}

function SlotGlyph({ level }: { level: AuroraHourLevel }) {
  if (level === "high" || level === "good" || level === "possible") {
    return <Sparkles strokeWidth={2} className="h-3 w-3" />;
  }
  if (level === "cloudy") {
    return <Cloud strokeWidth={2} className="h-3 w-3" />;
  }
  if (level === "bright") {
    return <Sun strokeWidth={2} className="h-3 w-3" />;
  }
  return <MoonStar strokeWidth={2} className="h-3 w-3" />;
}

export function AuroraTimelineCard({
  plan,
  verdict,
  weather,
  onOpenSpots,
  isRefreshing,
  onRefreshLive,
}: AuroraTimelineCardProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(plan.bestSlotIndex);

  const safeIdx =
    selectedIdx >= 0 && selectedIdx < plan.slots.length
      ? selectedIdx
      : plan.bestSlotIndex;
  const activeSlot = plan.slots[safeIdx] ?? plan.slots[0];
  const activeStyle = activeSlot ? levelStyle(activeSlot.level) : null;

  const toneAccent =
    plan.bestTone === "go"
      ? "var(--accent-go)"
      : plan.bestTone === "wait"
        ? "var(--accent-wait)"
        : "var(--accent-stop)";

  const toneSoft =
    plan.bestTone === "go"
      ? "var(--accent-go-soft)"
      : plan.bestTone === "wait"
        ? "var(--accent-wait-soft)"
        : "var(--accent-stop-soft)";

  const StatusIcon =
    verdict.tone === "go"
      ? Sparkles
      : verdict.tone === "wait"
        ? Clock
        : CloudOff;

  return (
    <section
      id="aurora-tonight-timeline"
      aria-label="Aurora tonight forecast and hourly timeline"
      className="surface-card overflow-hidden"
    >
      {/* 1. Atmospheric Live Lapporten Sky Visual */}
      <LivingLapportenSky
        mode={verdict.skyVisual}
        weather={weather}
        isRefreshing={isRefreshing}
        onRefreshLive={onRefreshLive}
      />

      <div className="relative -mt-5 space-y-4 px-4 pb-5 sm:px-5">
        {/* 2. Clear 1-Second Verdict + Best Window Headline */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] py-1 pr-3 pl-1.5">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full"
              style={{ background: toneSoft, color: toneAccent }}
            >
              <StatusIcon className="h-3.5 w-3.5" />
            </span>
            <span
              className="text-[11px] font-bold uppercase tracking-[0.11em]"
              style={{ color: toneAccent }}
            >
              {verdict.statusLabel}
            </span>
          </div>

          <h1 className="font-display mt-3 text-[24px] leading-[1.14] font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            {plan.bestWindowTitle}
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
            {plan.bestWindowSub}
          </p>
        </div>

        {/* 3. Glanceable 3-Check Gate Strip (Darkness · Sky · Activity) */}
        <div className="grid grid-cols-3 gap-2">
          {verdict.checks.map((check) => {
            const color =
              check.status === "pass"
                ? "var(--accent-go)"
                : check.status === "warn"
                  ? "var(--accent-wait)"
                  : "var(--accent-stop)";
            const bg =
              check.status === "pass"
                ? "var(--accent-go-soft)"
                : check.status === "warn"
                  ? "var(--accent-wait-soft)"
                  : "var(--accent-stop-soft)";
            const CheckIcon =
              check.status === "pass"
                ? Check
                : check.status === "warn"
                  ? Minus
                  : X;
            return (
              <div
                key={check.label}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-2.5 text-center"
              >
                <div className="flex items-center justify-center gap-1">
                  <span
                    className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full"
                    style={{ background: bg, color }}
                  >
                    <CheckIcon className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {check.label}
                  </span>
                </div>
                <div
                  className="mt-1.5 text-[11px] leading-tight font-bold"
                  style={{ color }}
                >
                  {check.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* 4. Interactive 12-Hour Aurora Bar Chart */}
        <div>
          <div className="mb-2 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-[0.09em] text-[var(--text-muted)]">
            <span>Next 12 hours · tap an hour</span>
            <span className="mono-num">CET</span>
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {plan.slots.map((slot, idx) => {
              const st = levelStyle(slot.level);
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className="flex min-w-[54px] shrink-0 flex-col items-center rounded-2xl border px-1.5 py-2 transition-all active:scale-95"
                  style={{
                    background: isSelected
                      ? st.bg
                      : slot.isPeakWindow
                        ? "rgba(52, 211, 153, 0.06)"
                        : "var(--bg-surface-subtle)",
                    borderColor: isSelected
                      ? st.bar
                      : slot.isPeakWindow
                        ? "rgba(52, 211, 153, 0.28)"
                        : "var(--border-subtle)",
                  }}
                >
                  <span
                    className="mono-num text-[10.5px] font-bold"
                    style={{
                      color: isSelected
                        ? "var(--text-primary)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {slot.shortHour}
                  </span>

                  <div className="my-2 flex h-12 w-3 items-end overflow-hidden rounded-full bg-black/28">
                    <div
                      className="w-full rounded-full transition-all duration-300"
                      style={{
                        height: `${st.heightPct}%`,
                        background: st.bar,
                      }}
                    />
                  </div>

                  <span style={{ color: st.text }}>
                    <SlotGlyph level={slot.level} />
                  </span>

                  <span
                    className="mt-1 text-[9.5px] font-bold"
                    style={{ color: st.text }}
                  >
                    {slot.levelLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Hour Plain-English Readout */}
        {activeSlot && activeStyle && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="mono-num font-bold text-[var(--text-primary)]">
                {activeSlot.isNow ? "Right now" : `${activeSlot.timeLabel} CET`}
                {" · "}
                <span style={{ color: activeStyle.text }}>
                  {activeSlot.levelLabel}
                  {activeSlot.isDark && activeSlot.chancePct > 0
                    ? ` (~${activeSlot.chancePct}%)`
                    : ""}
                </span>
              </span>
              <span className="mono-num text-[11px] font-semibold text-[var(--text-muted)]">
                Clear {activeSlot.openSkyPct}% · Kp {activeSlot.kp.toFixed(1)} ·{" "}
                {activeSlot.tempC > 0
                  ? `+${activeSlot.tempC}°`
                  : `${activeSlot.tempC}°`}
              </span>
            </div>
            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
              {activeSlot.detailLine}
            </p>
          </div>
        )}

        {/* 5. Single Clear Action Row -> Best Viewing Spots */}
        <button
          id="verdict-view-spots-btn"
          type="button"
          onClick={onOpenSpots}
          className="flex w-full items-center justify-between rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-[0.985]"
          style={{ background: toneSoft }}
        >
          <span className="inline-flex items-center gap-2">
            <Compass className="h-4 w-4" style={{ color: toneAccent }} />
            <span>Where to watch tonight — 8 Abisko spots</span>
          </span>
          <ArrowUpRight className="h-4 w-4" style={{ color: toneAccent }} />
        </button>
      </div>
    </section>
  );
}
