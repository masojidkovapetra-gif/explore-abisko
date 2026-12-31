import {
  ArrowLeft,
  CloudSun,
  Eye,
  Leaf,
  Moon,
  Snowflake,
  Sun,
  SunMoon,
  WifiOff,
} from "lucide-react";
import type { MainTabId, SeasonId, ThemePreference } from "@/lib/types";
import { SEASONS, getSeasonProfile } from "@/lib/seasons";
import { EmergencyTopPill } from "@/components/common/EmergencyRescue";

interface TopBarProps {
  activeTab: MainTabId;
  onGoHome: () => void;
  themePref: ThemePreference;
  resolvedTheme: "nordic-day" | "arctic-night" | "red-night";
  onCycleTheme: () => void;
  localTimeStr: string;
  isOffline: boolean;
  savedCount: number;
  onOpenSaved: () => void;
  activeSeason: SeasonId;
  detectedSeason: SeasonId;
  onSelectSeason: (season: SeasonId) => void;
}

const SEASON_ICONS: Record<SeasonId, typeof Snowflake> = {
  winter: Snowflake,
  spring: CloudSun,
  summer: Sun,
  autumn: Leaf,
};

export function TopBar({
  activeTab,
  onGoHome,
  themePref,
  onCycleTheme,
  isOffline,
  savedCount,
  onOpenSaved,
  activeSeason,
  detectedSeason,
  onSelectSeason,
}: TopBarProps) {
  const isAurora = activeTab === "aurora";
  const themeTitle = isAurora
    ? themePref === "red-night"
      ? "Red Night Vision — tap for Dark Sky mode"
      : "Aurora Dark Sky mode — tap for Red Night Vision"
    : themePref === "auto"
      ? "Theme: Auto — tap for Dark"
      : themePref === "dark"
        ? "Theme: Dark — tap for Red Night Vision"
        : "Theme: Red Night Vision — tap for Auto";

  const isToday = activeTab === "today";
  const isMap = activeTab === "map";
  const isPreviewingOtherSeason = activeSeason !== detectedSeason;
  const activeSeasonProfile = getSeasonProfile(activeSeason);

  // Main Today Page: non-sticky full-width 4-season switcher at the very top
  if (isToday) {
    return (
      <header className="mx-auto max-w-lg px-4 pt-2.5 pb-1">
        <div className="glass-bar flex items-center gap-1 rounded-2xl p-1">
          <div
            className="grid flex-1 grid-cols-4 gap-0.5"
            role="radiogroup"
            aria-label="Season"
          >
            {SEASONS.map((s) => {
              const isActive = s.id === activeSeason;
              const isCurrentReal = s.id === detectedSeason;
              const Icon = SEASON_ICONS[s.id];
              return (
                <button
                  key={s.id}
                  id={`season-pill-${s.id}`}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => onSelectSeason(s.id)}
                  title={
                    isCurrentReal
                      ? `${s.name} (current Abisko season)`
                      : `Preview ${s.name}`
                  }
                  className="relative flex items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-all"
                  style={{
                    background: isActive
                      ? "var(--season-primary)"
                      : "transparent",
                    color: isActive
                      ? "var(--season-ink)"
                      : "var(--text-secondary)",
                  }}
                >
                  <Icon strokeWidth={1.85} className="h-3 w-3 shrink-0" />
                  <span>{s.shortName}</span>
                  {isCurrentReal && !isActive && (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--season-primary)]"
                      aria-label="Current season"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1 border-l border-[var(--border-subtle)] pl-1">
            <EmergencyTopPill />

            {isOffline && (
              <span
                title="Offline mode"
                className="flex h-7 w-7 items-center justify-center rounded-xl text-[var(--accent-wait)]"
              >
                <WifiOff strokeWidth={1.8} className="h-3.5 w-3.5" />
              </span>
            )}

            <button
              type="button"
              id="topbar-theme-toggle"
              onClick={onCycleTheme}
              title={themeTitle}
              aria-label={themeTitle}
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] transition-opacity hover:opacity-80"
            >
              {themePref === "red-night" ? (
                <Eye
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5 text-[var(--accent-go)]"
                />
              ) : themePref === "dark" ? (
                <Moon
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5 text-[var(--season-primary)]"
                />
              ) : (
                <SunMoon
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5 text-[var(--season-primary)]"
                />
              )}
            </button>
          </div>
        </div>
      </header>
    );
  }

  // Sub-pages (Aurora, Explore, Map, Nature): ultra-slim top row with Back to Today + discreet utilities
  return (
    <header
      className={
        isMap
          ? "mx-auto flex w-full items-center justify-between gap-2 px-3 py-1.5"
          : "mx-auto flex max-w-lg items-center justify-between gap-2 px-4 pt-2.5 pb-1"
      }
    >
      <button
        type="button"
        id="in-app-back-btn"
        onClick={onGoHome}
        className="surface-card inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-transform active:scale-95"
        aria-label="Back to Today"
      >
        <ArrowLeft
          strokeWidth={2}
          className="h-3.5 w-3.5 text-[var(--season-primary)]"
        />
        <span>Back to Today</span>
      </button>

      <div className="flex items-center gap-1.5">
        {isPreviewingOtherSeason && (
          <button
            type="button"
            onClick={() => onSelectSeason(detectedSeason)}
            title="Tap to return to current Abisko season"
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--season-primary)]"
          >
            {activeSeasonProfile.shortName} preview ×
          </button>
        )}

        {isOffline && (
          <span
            title="Offline mode"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-surface-solid)] text-[var(--accent-wait)]"
          >
            <WifiOff strokeWidth={1.8} className="h-3.5 w-3.5" />
          </span>
        )}

        {savedCount > 0 && (
          <button
            type="button"
            id="topbar-saved-btn"
            onClick={onOpenSaved}
            className="mono-num flex h-8 items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)]"
            title="Saved places"
          >
            <span>★</span>
            <span>{savedCount}</span>
          </button>
        )}

        <EmergencyTopPill />

        <button
          type="button"
          id="topbar-theme-toggle"
          onClick={onCycleTheme}
          title={themeTitle}
          aria-label={themeTitle}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-[var(--text-primary)] transition-opacity hover:opacity-80"
        >
          {themePref === "red-night" ? (
            <Eye
              strokeWidth={1.8}
              className="h-3.5 w-3.5 text-[var(--accent-go)]"
            />
          ) : isAurora || themePref === "dark" ? (
            <Moon
              strokeWidth={1.8}
              className="h-3.5 w-3.5 text-[var(--season-primary)]"
            />
          ) : (
            <SunMoon
              strokeWidth={1.8}
              className="h-3.5 w-3.5 text-[var(--season-primary)]"
            />
          )}
        </button>
      </div>
    </header>
  );
}
