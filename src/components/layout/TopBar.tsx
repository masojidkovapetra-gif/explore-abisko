import { Eye, Moon, SunMoon, WifiOff } from "lucide-react";
import type { ThemePreference } from "@/lib/types";

interface TopBarProps {
  themePref: ThemePreference;
  resolvedTheme: "nordic-day" | "arctic-night" | "red-night";
  onCycleTheme: () => void;
  localTimeStr: string;
  isOffline: boolean;
  savedCount: number;
  onOpenSaved: () => void;
}

export function TopBar({
  themePref,
  resolvedTheme,
  onCycleTheme,
  localTimeStr,
  isOffline,
  savedCount,
  onOpenSaved,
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
    <header className="sticky top-0 z-40 mx-auto max-w-lg px-4 pt-3 pb-2">
      <div className="glass-bar flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="./icons/icon-192.png"
            alt=""
            className="night-media-filter h-8 w-8 shrink-0 rounded-xl border border-[var(--border-subtle)] object-cover"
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
            <p className="mono-num truncate text-[11px] text-[var(--text-muted)]">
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
              className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            {themePref === "red-night" ? (
              <Eye className="h-3.5 w-3.5 text-[var(--accent-go)]" />
            ) : themePref === "dark" ? (
              <Moon className="h-3.5 w-3.5 text-[var(--accent-sky)]" />
            ) : (
              <SunMoon className="h-3.5 w-3.5 text-[var(--accent-sky)]" />
            )}
            <span>{themeLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
