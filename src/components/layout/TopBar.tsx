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
  resolvedTheme,
  onCycleTheme,
  localTimeStr,
  isOffline,
  savedCount,
  onOpenSaved,
  activeSeason,
  detectedSeason,
  onSelectSeason,
}: TopBarProps) {
  const themeLabel =
    themePref === "red-night"
      ? "Red"
      : themePref === "dark"
        ? "Dark"
        : resolvedTheme === "arctic-night"
          ? "Night"
          : "Auto";

  const themeTitle =
    themePref === "auto"
      ? "Theme: Auto (Daylight tabs + Dark Aurora) — tap for Arctic Dark"
      : themePref === "dark"
        ? "Theme: Arctic Dark everywhere — tap for Red Night Vision"
        : "Theme: Red Night Vision — tap for Auto";

  return (
    <header className="sticky top-0 z-40 mx-auto max-w-lg px-4 pt-2.5 pb-1.5">
      <div className="glass-bar rounded-2xl px-3 py-2">
        {/* Top brand & utility row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="./icons/icon-192.png"
              alt=""
              className="night-media-filter h-7 w-7 shrink-0 rounded-lg border border-[var(--border-subtle)] object-cover"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-bold tracking-tight text-[var(--text-primary)]">
                  Explore Abisko
                </span>
                {isOffline && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      background: "var(--accent-wait-soft)",
                      color: "var(--accent-wait)",
                    }}
                  >
                    <WifiOff className="h-2.5 w-2.5" />
                    Offline
                  </span>
                )}
              </div>
              <p className="mono-num truncate text-[10.5px] text-[var(--text-muted)]">
                68.35° N · {localTimeStr} CET
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {savedCount > 0 && (
              <button
                type="button"
                id="topbar-saved-btn"
                onClick={onOpenSaved}
                className="mono-num inline-flex items-center gap-1 rounded-xl bg-[var(--bg-surface-elevated)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition-opacity hover:opacity-85"
                title="View your saved hikes & places"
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
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition-opacity hover:opacity-85"
            >
              {themePref === "red-night" ? (
                <Eye
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5 text-[var(--accent-go)]"
                />
              ) : themePref === "dark" ? (
                <Moon
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5 text-[var(--season-primary)]"
                />
              ) : (
                <SunMoon
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5 text-[var(--season-primary)]"
                />
              )}
              <span>{themeLabel}</span>
            </button>
          </div>
        </div>

        {/* Compact Top 4-Season Switcher (auto-set to real season on open) */}
        <div
          className="mt-2 grid grid-cols-4 gap-1 border-t border-[var(--border-subtle)] pt-2"
          role="radiogroup"
          aria-label="Season theme"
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
                className="relative flex items-center justify-center gap-1 rounded-xl px-1.5 py-1 text-[11px] font-semibold transition-all"
                style={{
                  background: isActive
                    ? "var(--season-primary)"
                    : "transparent",
                  color: isActive
                    ? "var(--season-ink)"
                    : "var(--text-secondary)",
                }}
              >
                <Icon strokeWidth={1.75} className="h-3 w-3 shrink-0" />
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
      </div>
    </header>
  );
}
