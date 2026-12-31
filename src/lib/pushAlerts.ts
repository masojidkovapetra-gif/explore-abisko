export const PUSH_API_BASE =
  "https://explore-abisko-push-290973936470.europe-west2.run.app";

const ALERT_PREFS_STORAGE_KEY = "explore-abisko-alert-prefs-v1";

import type { AuroraAlertPrefs } from "./types";

export const DEFAULT_AURORA_ALERT_PREFS: AuroraAlertPrefs = {
  strength: "strong",
  quietAfterHour: null,
  minClearSkyPct: 55,
};

export function loadAuroraAlertPrefs(): AuroraAlertPrefs {
  if (typeof window === "undefined") return DEFAULT_AURORA_ALERT_PREFS;
  try {
    const raw = localStorage.getItem(ALERT_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_AURORA_ALERT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AuroraAlertPrefs>;
    const strength =
      parsed.strength === "any" ||
      parsed.strength === "good" ||
      parsed.strength === "strong"
        ? parsed.strength
        : "strong";
    const quietAfterHour =
      parsed.quietAfterHour === null ||
      (typeof parsed.quietAfterHour === "number" &&
        [23, 0, 1, 2].includes(parsed.quietAfterHour))
        ? parsed.quietAfterHour
        : null;
    const minClearSkyPct =
      typeof parsed.minClearSkyPct === "number" &&
      [55, 70, 85].includes(parsed.minClearSkyPct)
        ? parsed.minClearSkyPct
        : 55;
    return { strength, quietAfterHour, minClearSkyPct };
  } catch {
    return DEFAULT_AURORA_ALERT_PREFS;
  }
}

export function saveAuroraAlertPrefs(prefs: AuroraAlertPrefs): void {
  try {
    localStorage.setItem(ALERT_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export async function syncAuroraAlertPrefsToServer(
  prefs: AuroraAlertPrefs
): Promise<boolean> {
  const sub = await getActivePushSubscription();
  if (!sub) return false;
  try {
    const res = await fetch(`${PUSH_API_BASE}/api/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON(), prefs }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export type PushSupportState =
  | "supported"
  | "ios-needs-install"
  | "unsupported"
  | "denied";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replaceAll("-", "+").replaceAll("_", "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches === true ||
    nav.standalone === true
  );
}

export function getPushSupportState(): PushSupportState {
  if (typeof window === "undefined") return "unsupported";
  if (isIosDevice() && !isStandalonePwa()) {
    return "ios-needs-install";
  }
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    return "unsupported";
  }
  if (Notification.permission === "denied") {
    return "denied";
  }
  return "supported";
}

export async function getActivePushSubscription(): Promise<PushSubscription | null> {
  if (
    typeof navigator === "undefined" ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function subscribeStrongAuroraAlerts(): Promise<PushSubscription> {
  const support = getPushSupportState();
  if (support === "ios-needs-install") {
    throw new Error(
      "On iPhone, tap Share → Add to Home Screen first to enable lock-screen alerts."
    );
  }
  if (support === "unsupported") {
    throw new Error("Push notifications are not supported on this browser.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error(
      "Notification permission was blocked. Allow notifications in your browser settings to enable alerts."
    );
  }

  const keyRes = await fetch(`${PUSH_API_BASE}/api/push/vapid-public-key`);
  if (!keyRes.ok) {
    throw new Error("Could not connect to the Aurora alert server. Try again in a moment.");
  }
  const { publicKey } = (await keyRes.json()) as { publicKey: string };
  if (!publicKey) {
    throw new Error("Alert server returned an invalid push key.");
  }

  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const prefs = loadAuroraAlertPrefs();
  const saveRes = await fetch(`${PUSH_API_BASE}/api/push/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON(), prefs }),
  });

  if (!saveRes.ok) {
    throw new Error("Could not save your alert subscription. Please try again.");
  }

  return sub;
}

export async function unsubscribeStrongAuroraAlerts(): Promise<void> {
  const sub = await getActivePushSubscription();
  if (!sub) return;

  try {
    await fetch(`${PUSH_API_BASE}/api/push/unsubscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: sub.endpoint }),
    });
  } catch {
    // Still unsubscribe locally even if network is offline
  }

  await sub.unsubscribe();
}

export async function sendTestStrongAuroraAlert(): Promise<void> {
  const sub = await getActivePushSubscription();
  if (!sub) {
    throw new Error("Turn on Strong Aurora Alerts first.");
  }

  const res = await fetch(`${PUSH_API_BASE}/api/push/test`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON() }),
  });

  if (!res.ok) {
    throw new Error("Could not send test notification right now.");
  }
}
