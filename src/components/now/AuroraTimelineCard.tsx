import { useState } from "react";
import { Clock, Cloud, MoonStar, Sparkles, Sun } from "lucide-react";
import type {
  AuroraHourLevel,
  AuroraTonightPlan,
} from "@/lib/auroraTimeline";

interface AuroraTimelineCardProps {
  plan: AuroraTonightPlan;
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

export function AuroraTimelineCard({ plan }: AuroraTimelineCardProps) {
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

  return (
    <section
      id="aurora-tonight-timeline"
      aria-label="When to see aurora tonight hour by hour"
      className="surface-card space-y-4 p-4 sm:p-5"
    >
      {/* Clear 1-Second Answer Header */}
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: toneSoft, color: toneAccent }}
        >
          {plan.bestTone === "go" ? (
            <Sparkles strokeWidth={2} className="h-5 w-5" />
          ) : (
            <Clock strokeWidth={2} className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            When to See Aurora Tonight
          </p>
          <h2
            className="mt-0.5 text-[17px] leading-snug font-bold tracking-tight"
            style={{ color: toneAccent }}
          >
            {plan.bestWindowTitle}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {plan.bestWindowSub}
          </p>
        </div>
      </div>

      {/* 12-Hour Interactive Bar Chart (Tap Any Hour) */}
      <div>
        <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold text-[var(--text-muted)]">
          <span>NEXT 12 HOURS · TAP ANY HOUR</span>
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
                className="flex min-w-[48px] shrink-0 flex-col items-center rounded-2xl border px-1.5 py-2 transition-all active:scale-95"
                style={{
                  background: isSelected
                    ? st.bg
                    : slot.isPeakWindow
                      ? "rgba(52, 211, 153, 0.05)"
                      : "var(--bg-surface-subtle)",
                  borderColor: isSelected
                    ? st.bar
                    : slot.isPeakWindow
                      ? "rgba(52, 211, 153, 0.25)"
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

                {/* Vertical Chance Bar */}
                <div className="my-2 flex h-14 w-3 items-end overflow-hidden rounded-full bg-black/25">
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

      {/* Selected Hour Plain-English Breakdown */}
      {activeSlot && activeStyle && (
        <div
          className="rounded-2xl border px-3.5 py-2.5 text-xs"
          style={{
            background: "var(--bg-surface-subtle)",
            borderColor: "var(--border-subtle)",
          }}
        >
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

      {/* Simple Color Key */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#4ADE80]" />
          Good / Strong
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" />
          Possible
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#64748B]" />
          Quiet
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#D97777]" />
          Cloudy
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#D4A359]" />
          Too bright
        </span>
      </div>
    </section>
  );
}
