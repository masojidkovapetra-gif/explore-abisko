import {
  CloudSun,
  Eye,
  Leaf,
  Moon,
  Snowflake,
  Sun,
  SunMoon,
  WifiOff,
} from "lucide-react";
import type { SeasonId, ThemePreference } from "@/lib/types";
import { SEASONS } from "@/lib/seasons";

interface TopBarProps {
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
  themePref,
  onCycleTheme,
  isOffline,
  savedCount,
  onOpenSaved,
  activeSeason,
  detectedSeason,
  onSelectSeason,
}: TopBarProps) {
  const themeTitle =
    themePref === "auto"
      ? "Theme: Auto — tap for Dark"
      : themePref === "dark"
        ? "Theme: Dark — tap for Red Night Vision"
        : "Theme: Red Night Vision — tap for Auto";

  return (
    <header className="sticky top-0 z-40 mx-auto max-w-lg px-4 pt-2.5 pb-1.5">
      <div className="glass-bar flex items-center gap-1.5 rounded-2xl p-1.5">
        {/* Clean 4-Season Switcher Only */}
        <div
          className="grid flex-1 grid-cols-4 gap-1"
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
                className="relative flex items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-[11.5px] font-semibold transition-all"
                style={{
                  background: isActive
                    ? "var(--season-primary)"
                    : "transparent",
                  color: isActive
                    ? "var(--season-ink)"
                    : "var(--text-secondary)",
                }}
              >
                <Icon strokeWidth={1.8} className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{s.shortName}</span>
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

        {/* Discreet utility icons (offline / saved / night-vision toggle) */}
        <div className="flex shrink-0 items-center gap-1 border-l border-[var(--border-subtle)] pl-1.5">
          {isOffline && (
            <span
              title="Offline mode"
              className="flex h-7 w-7 items-center justify-center rounded-xl text-[var(--accent-wait)]"
            >
              <WifiOff strokeWidth={1.8} className="h-3.5 w-3.5" />
            </span>
          )}

          {savedCount > 0 && (
            <button
              type="button"
              id="topbar-saved-btn"
              onClick={onOpenSaved}
              className="mono-num flex h-7 items-center gap-0.5 rounded-xl bg-[var(--bg-surface-elevated)] px-2 text-[11px] font-semibold text-[var(--text-primary)]"
              title="Saved places"
            >
              <span>★</span>
              <span>{savedCount}</span>
            </button>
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
