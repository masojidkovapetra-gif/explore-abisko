import http from "node:http";
import crypto from "node:crypto";
import { Firestore, Timestamp } from "@google-cloud/firestore";
import webpush from "web-push";
import * as SunCalc from "suncalc";

const PORT = Number(process.env.PORT || 8080);
const DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || "explore-abisko-db";
const VAPID_SUBJECT =
  process.env.VAPID_SUBJECT || "mailto:masojidkovapetra@gmail.com";

const ABISKO_LAT = 68.355;
const ABISKO_LON = 18.784;
const ALERT_COOLDOWN_MS = 40 * 60 * 1000; // 40 min anti-spam cooldown for continuous same-state aurora
const ESCALATION_COOLDOWN_MS = 15 * 60 * 1000; // Allow fast follow-up when aurora escalates (building->live or arc->discrete)
const CHECK_MIN_INTERVAL_MS = 2 * 60 * 1000; // Rate-limit live upstream polls to once per 2 min
const MAX_BODY_BYTES = 16 * 1024;

const ALLOWED_ORIGINS = new Set([
  "https://masojidkovapetra-gif.github.io",
  "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:4173",
]);

const db = new Firestore({ databaseId: DATABASE_ID });

let cachedVapid = null;

async function getOrCreateVapidKeys() {
  if (cachedVapid) return cachedVapid;

  const ref = db.collection("_config").doc("vapid");
  const snap = await ref.get();
  if (snap.exists) {
    const data = snap.data();
    if (data?.publicKey && data?.privateKey) {
      cachedVapid = {
        publicKey: data.publicKey,
        privateKey: data.privateKey,
        subject: data.subject || VAPID_SUBJECT,
      };
      webpush.setVapidDetails(
        cachedVapid.subject,
        cachedVapid.publicKey,
        cachedVapid.privateKey
      );
      return cachedVapid;
    }
  }

  const generated = webpush.generateVAPIDKeys();
  const record = {
    publicKey: generated.publicKey,
    privateKey: generated.privateKey,
    subject: VAPID_SUBJECT,
    createdAt: Timestamp.now(),
  };

  try {
    await ref.create(record);
    cachedVapid = {
      publicKey: record.publicKey,
      privateKey: record.privateKey,
      subject: record.subject,
    };
  } catch {
    // Another cold start may have created the doc simultaneously; re-read it.
    const existing = await ref.get();
    const data = existing.data();
    cachedVapid = {
      publicKey: data.publicKey,
      privateKey: data.privateKey,
      subject: data.subject || VAPID_SUBJECT,
    };
  }

  webpush.setVapidDetails(
    cachedVapid.subject,
    cachedVapid.publicKey,
    cachedVapid.privateKey
  );
  return cachedVapid;
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && (ALLOWED_ORIGINS.has(origin) || origin.endsWith(".run.app") || origin.endsWith(".cloud.run"))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(req, res, statusCode, payload) {
  setCorsHeaders(req, res);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error("BODY_TOO_LARGE"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8").trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });
    req.on("error", reject);
  });
}

function hashEndpoint(endpoint) {
  return crypto.createHash("sha256").update(endpoint).digest("hex").slice(0, 40);
}

function validateSubscription(sub) {
  if (!sub || typeof sub !== "object") return null;
  const endpoint = typeof sub.endpoint === "string" ? sub.endpoint.trim() : "";
  const p256dh =
    sub.keys && typeof sub.keys.p256dh === "string" ? sub.keys.p256dh.trim() : "";
  const auth =
    sub.keys && typeof sub.keys.auth === "string" ? sub.keys.auth.trim() : "";

  if (
    !endpoint.startsWith("https://") ||
    endpoint.length > 2048 ||
    p256dh.length < 20 ||
    p256dh.length > 256 ||
    auth.length < 10 ||
    auth.length > 128
  ) {
    return null;
  }

  return {
    endpoint,
    keys: { p256dh, auth },
  };
}

async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function parseNoaaRows(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  if (Array.isArray(raw[0])) {
    const headers = raw[0].map((h) => String(h).trim().toLowerCase());
    return raw.slice(1).map((row) => {
      const obj = {};
      if (Array.isArray(row)) {
        headers.forEach((h, i) => {
          obj[h] = row[i];
        });
      }
      return obj;
    });
  }
  return raw;
}

function numOrNull(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

async function fetchAbiskoConditions() {
  const now = new Date();
  // suncalc v2 returns altitude directly in degrees (-90 to +90)
  const sunPos = SunCalc.getPosition(now, ABISKO_LAT, ABISKO_LON);
  const sunAltitudeDeg = Number(sunPos.altitude.toFixed(1));
  const isDark = sunAltitudeDeg <= -10;

  let low = 100;
  let mid = 100;
  let high = 0;
  let total = 100;

  try {
    const metData = await fetchJsonWithTimeout(
      `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${ABISKO_LAT}&lon=${ABISKO_LON}`,
      {
        "User-Agent":
          "ExploreAbiskoPush/1.0 github.com/masojidkovapetra-gif/explore-abisko",
      }
    );
    const series = metData?.properties?.timeseries ?? [];
    const nowMs = Date.now();
    let best = series[0];
    let bestDiff = Infinity;
    for (let i = 0; i < Math.min(series.length, 12); i++) {
      const t = Date.parse(series[i].time);
      if (!Number.isNaN(t) && Math.abs(t - nowMs) < bestDiff) {
        bestDiff = Math.abs(t - nowMs);
        best = series[i];
      }
    }
    const instant = best?.data?.instant?.details;
    low = Math.round(numOrNull(instant?.cloud_area_fraction_low) ?? 100);
    mid = Math.round(numOrNull(instant?.cloud_area_fraction_medium) ?? 100);
    high = Math.round(numOrNull(instant?.cloud_area_fraction_high) ?? 0);
    total = Math.round(numOrNull(instant?.cloud_area_fraction) ?? 100);
  } catch {
    const om = await fetchJsonWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${ABISKO_LAT}&longitude=${ABISKO_LON}&models=metno_seamless&current=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high`
    );
    low = Math.round(numOrNull(om?.current?.cloud_cover_low) ?? 100);
    mid = Math.round(numOrNull(om?.current?.cloud_cover_mid) ?? 100);
    high = Math.round(numOrNull(om?.current?.cloud_cover_high) ?? 0);
    total = Math.round(numOrNull(om?.current?.cloud_cover) ?? 100);
  }

  const blockingCloud = Math.min(100, low + Math.round(mid * 0.65));
  const openSkyPct = Math.max(0, 100 - blockingCloud);

  const [magSummary, speedSummary, kp1mRaw, kp3hRaw, abiskoAiRaw] = await Promise.all([
    fetchJsonWithTimeout(
      "https://services.swpc.noaa.gov/products/summary/solar-wind-mag-field.json"
    ).catch(() => null),
    fetchJsonWithTimeout(
      "https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json"
    ).catch(() => null),
    fetchJsonWithTimeout(
      "https://services.swpc.noaa.gov/json/planetary_k_index_1m.json"
    ).catch(() => null),
    fetchJsonWithTimeout(
      "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json"
    ).catch(() => null),
    fetchJsonWithTimeout(
      "https://tromsoe-ai.cei.uec.ac.jp/~nanjo/public/aurora_alert/Data_abisko.json"
    ).catch(() => null),
  ]);

  const magRows = parseNoaaRows(Array.isArray(magSummary) ? magSummary : magSummary ? [magSummary] : []);
  const magObj = magRows[magRows.length - 1] ?? null;

  const speedRows = parseNoaaRows(Array.isArray(speedSummary) ? speedSummary : speedSummary ? [speedSummary] : []);
  const speedObj = speedRows[speedRows.length - 1] ?? null;

  const rawBz = numOrNull(magObj?.bz_gsm ?? magObj?.Bz ?? magObj?.bz);
  const rawBt = numOrNull(magObj?.bt ?? magObj?.Bt);
  const rawSpeed = numOrNull(
    speedObj?.proton_speed ?? speedObj?.WindSpeed ?? speedObj?.speed
  );

  const bz = rawBz !== null ? Number(rawBz.toFixed(1)) : null;
  const bt = rawBt !== null ? Number(rawBt.toFixed(1)) : null;
  const speed = rawSpeed !== null && rawSpeed > 100 ? Math.round(rawSpeed) : null;

  let kp = null;
  const kp1mRows = parseNoaaRows(kp1mRaw);
  for (let i = kp1mRows.length - 1; i >= 0; i--) {
    const candidateKp = numOrNull(kp1mRows[i].estimated_kp ?? kp1mRows[i].kp_index);
    if (candidateKp !== null) {
      kp = Number(candidateKp.toFixed(1));
      break;
    }
  }
  if (kp === null) {
    const kp3hRows = parseNoaaRows(kp3hRaw);
    for (let i = kp3hRows.length - 1; i >= 0; i--) {
      const candidateKp = numOrNull(kp3hRows[i].kp ?? kp3hRows[i].Kp);
      if (candidateKp !== null) {
        kp = Number(candidateKp.toFixed(1));
        break;
      }
    }
  }

  // Parse real-time Abisko all-sky AI camera classification (Tromsø AI / UEC)
  let abiskoAi = null;
  if (abiskoAiRaw && typeof abiskoAiRaw === "object" && abiskoAiRaw.Aurora) {
    const timeStr = typeof abiskoAiRaw.Time === "string" ? abiskoAiRaw.Time.trim() : "";
    const normalizedIso = timeStr
      ? `${timeStr.replace(" ", "T")}${timeStr.endsWith("Z") ? "" : "Z"}`
      : "";
    const capturedMs = normalizedIso ? Date.parse(normalizedIso) : NaN;
    const ageMinutes = Number.isFinite(capturedMs)
      ? Math.max(0, Math.round((Date.now() - capturedMs) / 60_000))
      : 999;

    const a = abiskoAiRaw.Aurora;
    const arc = Math.round(numOrNull(a["Arc"]) ?? 0);
    const discrete = Math.round(numOrNull(a["Discrete"]) ?? 0);
    const diffuse = Math.round(numOrNull(a["Diffuse"]) ?? 0);
    const auroraCloudy = Math.round(numOrNull(a["Aurora but cloudy"]) ?? 0);
    const auroraBright = Math.round(numOrNull(a["Aurora but bright"]) ?? 0);
    const clear = Math.round(numOrNull(a["Clear"]) ?? 0);
    const cloudy = Math.round(numOrNull(a["Cloudy"]) ?? 0);
    const duskDawn = Math.round(numOrNull(a["Dusk/Dawn"]) ?? 0);
    const visibleAuroraPct = Math.min(100, arc + discrete + diffuse);
    const strongArcDiscretePct = Math.min(100, arc + discrete);

    abiskoAi = {
      capturedAtUtc: Number.isFinite(capturedMs) ? new Date(capturedMs).toISOString() : null,
      ageMinutes,
      isFresh: ageMinutes <= 40,
      arc,
      discrete,
      diffuse,
      auroraCloudy,
      auroraBright,
      clear,
      cloudy,
      duskDawn,
      visibleAuroraPct,
      strongArcDiscretePct,
    };
  }

  // ABISKO (68.35° N) — EARLY-WARNING + LIVE CAMERA AURORA ALERTS:
  // Waiting ONLY for Tromsø AI camera JSON introduces a 25–60 min delay (too late for substorm peaks!).
  // 1. Sky truly dark (sun <= -10 deg) and camera not reporting Dusk/Dawn/bright sky
  // 2. Solar wind L1 early warning (arrives 25–50 min BEFORE hitting Abisko!):
  //    - Bz <= -5.0 nT, OR (speed >= 500 km/s AND Bz <= -2.5 nT), OR (Kp >= 3.5 AND Bz <= -1.5 nT), OR Kp >= 4.5
  // 3. Fresh Abisko AI camera confirmation (ONLY when <= 25 min old so stale images never fire late alerts!)
  // 4. Respect Abisko's Blue Hole microclimate: only block solar early-warnings when solidly overcast (>= 85%).
  const cameraFresh = Boolean(abiskoAi?.isFresh);
  const cameraTooBright = cameraFresh && (abiskoAi.duskDawn >= 40 || abiskoAi.auroraBright >= 40);
  const cameraTooCloudy = cameraFresh && abiskoAi.cloudy >= 70;
  const cameraConfirmedStrong =
    cameraFresh &&
    !cameraTooBright &&
    (abiskoAi.strongArcDiscretePct >= 50 || abiskoAi.visibleAuroraPct >= 70);

  const skiesClearEnough = cameraConfirmedStrong || (blockingCloud < 85 && !cameraTooCloudy);
  const strongSolar =
    (bz !== null && bz <= -5.0) ||
    (bz !== null && bz <= -2.5 && (speed ?? 0) >= 500) ||
    ((kp ?? 0) >= 3.5 && bz !== null && bz <= -1.5) ||
    (kp ?? 0) >= 4.5;

  const isStrongAuroraNow =
    isDark &&
    !cameraTooBright &&
    skiesClearEnough &&
    (cameraConfirmedStrong || strongSolar);

  let reason = "Conditions checked";
  if (!isDark || cameraTooBright) {
    reason = cameraTooBright
      ? `Abisko camera reports twilight/bright sky (Dusk/Dawn ${abiskoAi.duskDawn}%)`
      : `Sky too bright (sun at ${sunAltitudeDeg}°)`;
  } else if (!skiesClearEnough) {
    reason = cameraTooCloudy
      ? `Abisko camera reports solid clouds (${abiskoAi.cloudy}%)`
      : `Solidly overcast (${blockingCloud}% blocking low/mid clouds)`;
  } else if (cameraConfirmedStrong) {
    reason = `AURORA ACTIVE ON ABISKO CAMERA! (Arc ${abiskoAi.arc}%, Discrete ${abiskoAi.discrete}%, Kp ${kp ?? "?"})`;
  } else if (strongSolar) {
    reason = `AURORA BUILDING — SOLAR WIND ARRIVING! (Bz ${bz ?? "?"} nT, Kp ${kp ?? "?"}, wind ${speed ?? "?"} km/s)`;
  } else {
    reason = `Activity quiet right now (Bz ${bz ?? "?"} nT, Kp ${kp ?? "?"}, wind ${speed ?? "?"} km/s)`;
  }

  return {
    checkedAt: now.toISOString(),
    isDark,
    sunAltitudeDeg,
    clouds: { low, mid, high, total, blockingCloud, openSkyPct },
    aurora: { bz, bt, speed, kp },
    abiskoAi,
    skiesClearEnough,
    strongSolar,
    cameraConfirmedStrong,
    isStrongAuroraNow,
    reason,
  };
}

async function sendNotificationToSub(sub, payloadObj) {
  await getOrCreateVapidKeys();
  return webpush.sendNotification(sub, JSON.stringify(payloadObj), {
    TTL: 3600,
    urgency: "high",
  });
}

const QUIET_RESET_MS = 20 * 60 * 1000; // Require 20 min confirmed quiet sky before resetting cooldown

async function runAuroraCheck() {
  const stateRef = db.collection("_state").doc("aurora_check");
  const startNowMs = Date.now();

  // Atomically claim this check slot so concurrent requests never run duplicate upstream checks or double-send
  const claim = await db.runTransaction(async (tx) => {
    const snap = await tx.get(stateRef);
    const data = snap.exists ? snap.data() : {};
    const lastCheckedMs = data?.lastCheckedAt?.toMillis?.() ?? 0;
    const lastAlertMs = data?.lastAlertSentAt?.toMillis?.() ?? 0;

    if (startNowMs - lastCheckedMs < CHECK_MIN_INTERVAL_MS && data?.lastStatus) {
      return {
        throttled: true,
        lastStatus: data.lastStatus,
        cooldownRemainingMin: Math.max(
          0,
          Math.round((ALERT_COOLDOWN_MS - (startNowMs - lastAlertMs)) / 60000)
        ),
      };
    }

    tx.set(
      stateRef,
      { lastCheckedAt: Timestamp.fromMillis(startNowMs) },
      { merge: true }
    );
    return { throttled: false };
  });

  if (claim.throttled) {
    return {
      throttled: true,
      sentCount: 0,
      status: claim.lastStatus,
      cooldownRemainingMin: claim.cooldownRemainingMin,
    };
  }

  const conditions = await fetchAbiskoConditions();
  const afterFetchMs = Date.now();

  // Determine alert tier for smart escalation:
  // "discrete" (bright moving curtains) > "active" (camera arc/visible) > "building" (solar wind arriving)
  const alertKind = conditions.cameraConfirmedStrong
    ? conditions.abiskoAi?.discrete >= 40
      ? "discrete"
      : "active"
    : "building";

  // Atomically decide whether to send this alert and lock cooldown before fanning out pushes
  const decision = await db.runTransaction(async (tx) => {
    const snap = await tx.get(stateRef);
    const data = snap.exists ? snap.data() : {};
    const lastAlertMs = data?.lastAlertSentAt?.toMillis?.() ?? 0;
    const lastAlertKind = data?.lastAlertKind ?? null;
    const quietSinceMs = data?.quietSinceAt?.toMillis?.() ?? null;
    const timeSinceAlertMs = afterFetchMs - lastAlertMs;

    if (!conditions.isStrongAuroraNow) {
      tx.set(
        stateRef,
        {
          lastCheckedAt: Timestamp.fromMillis(afterFetchMs),
          lastStatus: conditions,
          quietSinceAt:
            quietSinceMs !== null
              ? Timestamp.fromMillis(quietSinceMs)
              : Timestamp.fromMillis(afterFetchMs),
        },
        { merge: true }
      );
      return { shouldSend: false, cooldownActive: timeSinceAlertMs < ALERT_COOLDOWN_MS };
    }

    // Require a confirmed quiet gap of >= 20 min before resetting cooldown (ignores 1-check API blips)
    const confirmedQuietGap =
      quietSinceMs !== null && afterFetchMs - quietSinceMs >= QUIET_RESET_MS;
    const isEscalation =
      timeSinceAlertMs >= ESCALATION_COOLDOWN_MS &&
      ((lastAlertKind === "building" && (alertKind === "active" || alertKind === "discrete")) ||
        (lastAlertKind === "active" && alertKind === "discrete"));

    const cooldownActive =
      timeSinceAlertMs < ALERT_COOLDOWN_MS && !confirmedQuietGap && !isEscalation;

    if (cooldownActive) {
      tx.set(
        stateRef,
        {
          lastCheckedAt: Timestamp.fromMillis(afterFetchMs),
          lastStatus: conditions,
          quietSinceAt: null,
        },
        { merge: true }
      );
      return { shouldSend: false, cooldownActive: true };
    }

    tx.set(
      stateRef,
      {
        lastCheckedAt: Timestamp.fromMillis(afterFetchMs),
        lastAlertSentAt: Timestamp.fromMillis(afterFetchMs),
        lastAlertKind: alertKind,
        lastStatus: conditions,
        quietSinceAt: null,
      },
      { merge: true }
    );
    return { shouldSend: true, cooldownActive: false };
  });

  let sentCount = 0;
  let removedCount = 0;
  const alertTriggered = decision.shouldSend;

  if (alertTriggered) {
    const subsSnap = await db.collection("push_subscriptions").get();
    const bzText =
      conditions.aurora.bz !== null ? `${conditions.aurora.bz} nT` : "";
    const kpText =
      conditions.aurora.kp !== null ? `Kp ${conditions.aurora.kp}` : "";
    const metricBits = [kpText, bzText ? `Bz ${bzText}` : ""]
      .filter(Boolean)
      .join(" · ");

    const speedText =
      conditions.aurora.speed !== null ? `${conditions.aurora.speed} km/s` : "";
    const detailBits = [kpText, bzText ? `Bz ${bzText}` : "", speedText]
      .filter(Boolean)
      .join(" · ");

    const payload = {
      title:
        alertKind === "discrete"
          ? "BIG Aurora Over Abisko!"
          : alertKind === "active"
            ? "Aurora Active Over Abisko!"
            : "Aurora Building Over Abisko!",
      body: conditions.cameraConfirmedStrong
        ? `Confirmed on the Abisko camera (Arc ${conditions.abiskoAi.arc}%, Discrete ${conditions.abiskoAi.discrete}%${metricBits ? ` · ${metricBits}` : ""}). Step outside and look up!`
        : `Solar wind arriving now${detailBits ? ` (${detailBits})` : ""} — check the north sky in ~20–40 min!`,
      tag: "explore-abisko-strong-aurora",
      url: "./?tab=aurora",
    };

    const deletions = [];
    for (const doc of subsSnap.docs) {
      const subData = doc.data();
      const sub = validateSubscription(subData);
      if (!sub) {
        deletions.push(doc.ref.delete());
        removedCount++;
        continue;
      }
      try {
        await sendNotificationToSub(sub, payload);
        sentCount++;
      } catch (err) {
        const statusCode = err?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          deletions.push(doc.ref.delete());
          removedCount++;
        }
      }
    }
    if (deletions.length > 0) {
      await Promise.allSettled(deletions);
    }
  }

  return {
    throttled: false,
    alertTriggered,
    cooldownActive: decision.cooldownActive,
    sentCount,
    removedCount,
    status: conditions,
  };
}

const server = http.createServer(async (req, res) => {
  try {
    setCorsHeaders(req, res);
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const path = url.pathname;

    if (path === "/" || path === "/health") {
      return sendJson(req, res, 200, {
        ok: true,
        service: "explore-abisko-aurora-push",
        database: DATABASE_ID,
      });
    }

    if (path === "/api/push/vapid-public-key" && req.method === "GET") {
      const vapid = await getOrCreateVapidKeys();
      return sendJson(req, res, 200, { publicKey: vapid.publicKey });
    }

    if (path === "/api/push/subscribe" && req.method === "POST") {
      const body = await readJsonBody(req);
      const sub = validateSubscription(body.subscription ?? body);
      if (!sub) {
        return sendJson(req, res, 400, { error: "Invalid push subscription" });
      }

      const rawPrefs = body.prefs && typeof body.prefs === "object" ? body.prefs : {};
      const strength = ["any", "good", "strong"].includes(rawPrefs.strength)
        ? rawPrefs.strength
        : "strong";
      const quietAfterHour =
        rawPrefs.quietAfterHour === null ||
        [23, 0, 1, 2].includes(rawPrefs.quietAfterHour)
          ? rawPrefs.quietAfterHour
          : null;
      const minClearSkyPct = [55, 70, 85].includes(rawPrefs.minClearSkyPct)
        ? rawPrefs.minClearSkyPct
        : 55;
      const prefs = { strength, quietAfterHour, minClearSkyPct };

      const subId = hashEndpoint(sub.endpoint);
      await db
        .collection("push_subscriptions")
        .doc(subId)
        .set(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
            mode: strength,
            prefs,
            updatedAt: Timestamp.now(),
            createdAt: Timestamp.now(),
          },
          { merge: true }
        );

      return sendJson(req, res, 200, { ok: true, id: subId, mode: strength, prefs });
    }

    if (path === "/api/push/unsubscribe" && req.method === "POST") {
      const body = await readJsonBody(req);
      const endpoint =
        typeof body.endpoint === "string" ? body.endpoint.trim() : "";
      if (!endpoint.startsWith("https://")) {
        return sendJson(req, res, 400, { error: "Invalid endpoint" });
      }
      const subId = hashEndpoint(endpoint);
      await db.collection("push_subscriptions").doc(subId).delete();
      return sendJson(req, res, 200, { ok: true });
    }

    if (path === "/api/push/test" && req.method === "POST") {
      const body = await readJsonBody(req);
      const sub = validateSubscription(body.subscription ?? body);
      if (!sub) {
        return sendJson(req, res, 400, { error: "Invalid push subscription" });
      }
      await sendNotificationToSub(sub, {
        title: "Strong Aurora Alerts Active",
        body: "Test successful! We'll only buzz you when strong, bright aurora appears over a clear dark sky in Abisko.",
        tag: "explore-abisko-test",
        url: "./?tab=aurora",
      });
      return sendJson(req, res, 200, { ok: true });
    }

    if (path === "/api/push/status" && req.method === "GET") {
      const [stateSnap, subsCountSnap] = await Promise.all([
        db.collection("_state").doc("aurora_check").get(),
        db.collection("push_subscriptions").count().get(),
      ]);
      const stateData = stateSnap.exists ? stateSnap.data() : {};
      return sendJson(req, res, 200, {
        ok: true,
        subscribers: subsCountSnap.data().count,
        lastCheckedAt: stateData?.lastCheckedAt?.toDate?.()?.toISOString?.() ?? null,
        lastAlertSentAt:
          stateData?.lastAlertSentAt?.toDate?.()?.toISOString?.() ?? null,
        lastStatus: stateData?.lastStatus ?? null,
      });
    }

    if (
      path === "/api/push/check" &&
      (req.method === "POST" || req.method === "GET")
    ) {
      const result = await runAuroraCheck();
      return sendJson(req, res, 200, { ok: true, ...result });
    }

    return sendJson(req, res, 404, { error: "Not found" });
  } catch (err) {
    console.error("[aurora-push] error:", err);
    return sendJson(req, res, 500, {
      error: "Internal error",
      message: err?.message || "Unexpected failure",
    });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(
    `[explore-abisko-aurora-push] listening on :${PORT} (db=${DATABASE_ID})`
  );
});
