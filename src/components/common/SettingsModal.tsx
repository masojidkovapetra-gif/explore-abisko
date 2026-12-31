import { useState } from "react";
import {
  Bell,
  Check,
  ExternalLink,
  Eye,
  Heart,
  Moon,
  Settings,
  Sun,
  SunMoon,
  X,
} from "lucide-react";
import type {
  AuroraAlertPrefs,
  AuroraAlertStrength,
  ThemePreference,
} from "@/lib/types";
import {
  loadAuroraAlertPrefs,
  saveAuroraAlertPrefs,
  syncAuroraAlertPrefsToServer,
} from "@/lib/pushAlerts";
import { LapportenIcon } from "@/components/icons/AbiskoIcons";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  themePref: ThemePreference;
  onSelectTheme: (pref: ThemePreference) => void;
  onOpenAuroraAlerts: () => void;
}

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  Icon: typeof Sun;
}[] = [
  { id: "auto", label: "Auto", Icon: SunMoon },
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
  { id: "red-night", label: "Red Night", Icon: Eye },
];

const STRENGTH_OPTIONS: {
  id: AuroraAlertStrength;
  label: string;
  hint: string;
}[] = [
  { id: "any", label: "Any glow", hint: "Diffuse or arcs" },
  { id: "good", label: "Good", hint: "Clear green bands" },
  { id: "strong", label: "Strong only", hint: "Bright & overhead" },
];

const QUIET_HOUR_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: "All night" },
  { value: 23, label: "Until 23:00" },
  { value: 0, label: "Until 00:00" },
  { value: 1, label: "Until 01:00" },
  { value: 2, label: "Until 02:00" },
];

const CLEAR_SKY_OPTIONS: { value: number; label: string }[] = [
  { value: 55, label: "55%+ clear" },
  { value: 70, label: "70%+ clear" },
  { value: 85, label: "85%+ clear" },
];

export function SettingsModal({
  open,
  onClose,
  themePref,
  onSelectTheme,
  onOpenAuroraAlerts,
}: SettingsModalProps) {
  const [prefs, setPrefs] = useState<AuroraAlertPrefs>(() =>
    loadAuroraAlertPrefs()
  );
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const updatePrefs = (patch: Partial<AuroraAlertPrefs>) => {
    const next: AuroraAlertPrefs = { ...prefs, ...patch };
    setPrefs(next);
    saveAuroraAlertPrefs(next);
    setSavedNotice(true);
    void syncAuroraAlertPrefsToServer(next);
    window.setTimeout(() => setSavedNotice(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/60 p-3 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="App Settings"
      onClick={onClose}
    >
      <div
        id="settings-modal"
        className="surface-card max-h-[88vh] w-full max-w-md overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                background: "var(--bg-surface-elevated)",
                color: "var(--season-primary)",
              }}
            >
              <Settings strokeWidth={2} className="h-4 w-4" />
            </span>
            <h2 className="font-display text-[17px] font-extrabold text-[var(--text-primary)]">
              Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X strokeWidth={2} className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-4">
          {/* 1. Appearance */}
          <section className="space-y-2.5" aria-label="Appearance settings">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                Appearance
              </h3>
              <span className="text-[10.5px] text-[var(--text-muted)]">
                Aurora stays dark
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1">
              {THEME_OPTIONS.map(({ id, label, Icon }) => {
                const active = themePref === id;
                return (
                  <button
                    key={id}
                    id={`settings-theme-${id}`}
                    type="button"
                    onClick={() => onSelectTheme(id)}
                    aria-pressed={active}
                    className="flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10.5px] font-bold transition-all active:scale-95"
                    style={{
                      background: active
                        ? "var(--season-primary)"
                        : "transparent",
                      color: active
                        ? "var(--season-ink)"
                        : "var(--text-secondary)",
                    }}
                  >
                    <Icon strokeWidth={2} className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Aurora Notification Preferences */}
          <section
            className="space-y-3 border-t border-[var(--border-subtle)] pt-4"
            aria-label="Aurora alert preferences"
          >
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                <Bell strokeWidth={2} className="h-3.5 w-3.5" />
                <span>Aurora Alerts</span>
              </h3>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-500">
                  <Check strokeWidth={2.5} className="h-3 w-3" />
                  Saved
                </span>
              )}
            </div>

            {/* Strength */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                How strong
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {STRENGTH_OPTIONS.map((opt) => {
                  const active = prefs.strength === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePrefs({ strength: opt.id })}
                      aria-pressed={active}
                      className="rounded-xl border px-2 py-2 text-center transition-all active:scale-95"
                      style={{
                        background: active
                          ? "var(--season-primary)"
                          : "var(--bg-surface-elevated)",
                        borderColor: active
                          ? "var(--season-primary)"
                          : "var(--border-subtle)",
                        color: active
                          ? "var(--season-ink)"
                          : "var(--text-primary)",
                      }}
                    >
                      <div className="text-[11px] font-bold">{opt.label}</div>
                      <div
                        className="mt-0.5 text-[9.5px]"
                        style={{
                          opacity: active ? 0.85 : 0.65,
                        }}
                      >
                        {opt.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quiet Hours */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Active hours (Abisko CET)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUIET_HOUR_OPTIONS.map((opt) => {
                  const active = prefs.quietAfterHour === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => updatePrefs({ quietAfterHour: opt.value })}
                      aria-pressed={active}
                      className="rounded-full border px-3 py-1.5 text-[11px] font-bold transition-all active:scale-95"
                      style={{
                        background: active
                          ? "var(--season-primary)"
                          : "var(--bg-surface-elevated)",
                        borderColor: active
                          ? "var(--season-primary)"
                          : "var(--border-subtle)",
                        color: active
                          ? "var(--season-ink)"
                          : "var(--text-secondary)",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Minimum Clear Sky */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Minimum clear sky
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {CLEAR_SKY_OPTIONS.map((opt) => {
                  const active = prefs.minClearSkyPct === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updatePrefs({ minClearSkyPct: opt.value })}
                      aria-pressed={active}
                      className="rounded-full border py-1.5 text-[11px] font-bold transition-all active:scale-95"
                      style={{
                        background: active
                          ? "var(--season-primary)"
                          : "var(--bg-surface-elevated)",
                        borderColor: active
                          ? "var(--season-primary)"
                          : "var(--border-subtle)",
                        color: active
                          ? "var(--season-ink)"
                          : "var(--text-secondary)",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuroraAlerts();
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-[0.985]"
            >
              <span className="inline-flex items-center gap-2">
                <Bell
                  strokeWidth={2}
                  className="h-3.5 w-3.5 text-[var(--season-primary)]"
                />
                <span>Manage lock-screen push alerts</span>
              </span>
              <span className="text-[var(--text-muted)]">→</span>
            </button>
          </section>

          {/* 3. About Petra */}
          <section
            className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4"
            aria-label="About Petra"
          >
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              <Heart strokeWidth={2} className="h-3.5 w-3.5 text-rose-400" />
              <span>About me</span>
            </h3>
            <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                <LapportenIcon
                  strokeWidth={2}
                  className="h-4 w-4 text-[var(--season-primary)]"
                />
                <span className="font-bold">Hi, I&apos;m Petra</span>
              </div>
              <p>
                Nature lover, hiker, and geographer — just passionate about
                being outside exploring, good coffee, and staying curious enough
                to try new things (like building this app&nbsp;:)).
              </p>
              <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10.5px] font-semibold text-[var(--text-primary)]">
                <span className="rounded-full bg-[var(--bg-surface-solid)] px-2.5 py-0.5">
                  Nature lover
                </span>
                <span className="rounded-full bg-[var(--bg-surface-solid)] px-2.5 py-0.5">
                  Hiker
                </span>
                <span className="rounded-full bg-[var(--bg-surface-solid)] px-2.5 py-0.5">
                  Geographer
                </span>
                <span className="rounded-full bg-[var(--bg-surface-solid)] px-2.5 py-0.5">
                  Good coffee
                </span>
              </div>
              <p className="border-t border-[var(--border-subtle)] pt-2 text-[10.5px] text-[var(--text-muted)]">
                Live sky data: MET Norway, NOAA SWPC &amp; Tromsø AI (UEC)
                Abisko all-sky camera.
              </p>
              <a
                href="https://github.com/masojidkovapetra-gif/explore-abisko"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--season-primary)] hover:underline"
              >
                <span>View project on GitHub</span>
                <ExternalLink strokeWidth={2} className="h-3 w-3" />
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
