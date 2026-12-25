const BOOKMARKS_KEY = "explore-abisko-saved-v1";
const PACKING_KEY = "explore-abisko-packing-v1";

export function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveIds(ids: string[]): void {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadCheckedPacking(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(PACKING_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveCheckedPacking(map: Record<string, boolean>): void {
  try {
    localStorage.setItem(PACKING_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}
