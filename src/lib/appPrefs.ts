export type TempUnit = "C" | "F";
export type WindUnit = "ms" | "kmh";
export type DefaultStartTab = "today" | "aurora" | "explore" | "map";

export interface AppPrefs {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  defaultTab: DefaultStartTab;
}

const APP_PREFS_STORAGE_KEY = "explore-abisko-app-prefs-v1";

export const DEFAULT_APP_PREFS: AppPrefs = {
  tempUnit: "C",
  windUnit: "ms",
  defaultTab: "today",
};

export function loadAppPrefs(): AppPrefs {
  if (typeof window === "undefined") return DEFAULT_APP_PREFS;
  try {
    const raw = localStorage.getItem(APP_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_PREFS;
    const parsed = JSON.parse(raw) as Partial<AppPrefs>;
    const tempUnit: TempUnit = parsed.tempUnit === "F" ? "F" : "C";
    const windUnit: WindUnit = parsed.windUnit === "kmh" ? "kmh" : "ms";
    const defaultTab: DefaultStartTab =
      parsed.defaultTab === "aurora" ||
      parsed.defaultTab === "explore" ||
      parsed.defaultTab === "map"
        ? parsed.defaultTab
        : "today";
    return { tempUnit, windUnit, defaultTab };
  } catch {
    return DEFAULT_APP_PREFS;
  }
}

export function saveAppPrefs(prefs: AppPrefs): void {
  try {
    localStorage.setItem(APP_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage restrictions
  }
}

export function formatTempValue(tempC: number, unit: TempUnit = "C"): string {
  const val = unit === "F" ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
  const sign = val > 0 ? "+" : "";
  return `${sign}${val}°${unit}`;
}

export function formatWindValue(windMs: number, unit: WindUnit = "ms"): string {
  if (unit === "kmh") {
    return `${Math.round(windMs * 3.6)} km/h`;
  }
  return `${windMs.toFixed(1)} m/s`;
}
