import * as SunCalc from "suncalc";
import { ABISKO_COORDS, formatAbiskoTime } from "./astronomy";
import type {
  AstronomyData,
  AuroraSnapshot,
  VerdictResult,
  WeatherSnapshot,
} from "./types";

export type AuroraHourLevel =
  | "bright"
  | "cloudy"
  | "low"
  | "possible"
  | "good"
  | "high";

export interface AuroraHourSlot {
  key: string;
  timeLabel: string; // e.g. "21:00"
  shortHour: string; // e.g. "Now" or "21h"
  level: AuroraHourLevel;
  levelLabel: string;
  chancePct: number; // 0-95
  openSkyPct: number;
  kp: number;
  tempC: number;
  isDark: boolean;
  isNow: boolean;
  isPeakWindow: boolean;
  detailLine: string;
}

export interface AuroraTonightPlan {
  bestWindowTitle: string;
  bestWindowSub: string;
  bestWindowBadge: string;
  bestTone: "go" | "wait" | "poor";
  slots: AuroraHourSlot[];
  bestSlotIndex: number;
}

function getAbiskoHourNumber(date: Date): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Stockholm",
      hour: "2-digit",
      hour12: false,
    }).format(date)
  );
}

function lookupForecastKp(
  targetMs: number,
  aurora: AuroraSnapshot
): number {
  const list = aurora.kpForecast;
  if (!list || list.length === 0) return aurora.kp;

  let best = list[0];
  let bestDiff = Math.abs(list[0].timeMs - targetMs);
  for (let i = 1; i < list.length; i++) {
    const diff = Math.abs(list[i].timeMs - targetMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = list[i];
    }
  }
  return best.kp;
}

function parseSlotDate(isoTime: string | undefined, idx: number, now: Date): Date {
  if (isoTime) {
    // Open-Meteo returns local Europe/Stockholm timestamps without Z; MET returns UTC Z
    const d = new Date(isoTime);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const fallback = new Date(now.getTime() + idx * 3600_000);
  fallback.setMinutes(0, 0, 0);
  return fallback;
}

export function buildAuroraTonightPlan(
  weather: WeatherSnapshot,
  aurora: AuroraSnapshot,
  astronomy: AstronomyData,
  verdict: VerdictResult,
  isLive = true
): AuroraTonightPlan {
  const now = new Date();
  const rawHours = weather.hourlyForecast ?? [];
  const slotCount = Math.max(12, Math.min(12, rawHours.length || 12));

  const slots: AuroraHourSlot[] = [];

  for (let idx = 0; idx < slotCount; idx++) {
    const pt = rawHours[idx];
    const slotDate =
      idx === 0
        ? now
        : parseSlotDate(pt?.isoTime, idx, now);

    const timeLabel = pt?.timeLabel || formatAbiskoTime(slotDate);
    const shortHour = idx === 0 ? "Now" : `${timeLabel.slice(0, 2)}h`;

    const sunAlt = isLive
      ? SunCalc.getPosition(slotDate, ABISKO_COORDS.lat, ABISKO_COORDS.lon).altitude
      : -18;
    const isDark = !isLive || sunAlt <= -10;

    const low = pt ? pt.low : weather.clouds.low;
    const mid = pt ? pt.mid : weather.clouds.mid;
    const tempC = pt ? pt.tempC : weather.temperatureC;
    const blocking = Math.min(100, low + Math.round(mid * 0.65));
    const openSkyPct = Math.max(0, 100 - blocking);

    const slotKp =
      idx === 0 || !isLive
        ? aurora.kp
        : lookupForecastKp(slotDate.getTime(), aurora);

    const hourNum = getAbiskoHourNumber(slotDate);
    // Abisko sits directly under the auroral oval; 21:00–02:00 CET is magnetic midnight peak
    const isPeakHour = hourNum >= 21 || hourNum <= 2;

    let level: AuroraHourLevel;
    let levelLabel: string;
    let chancePct: number;
    let detailLine: string;

    if (!isDark) {
      level = "bright";
      levelLabel = sunAlt <= -6 ? "Twilight" : "Daylight";
      chancePct = 0;
      detailLine =
        sunAlt <= -6
          ? `Evening twilight — sky still too light for aurora (${openSkyPct}% clear)`
          : `Daylight — sky too bright to see Northern Lights`;
    } else if (blocking > 65) {
      level = "cloudy";
      levelLabel = "Cloudy";
      chancePct = Math.max(5, Math.round(openSkyPct * 0.4));
      detailLine = `Low/mid clouds blocking the sky (${blocking}% cloud cover, Kp ${slotKp.toFixed(1)})`;
    } else if (idx === 0 && isLive) {
      // Keep "Now" 100% consistent with our live 3-gate verdict!
      if (verdict.skyVisual === "storm") {
        level = "high";
        levelLabel = "Strong";
        chancePct = 92;
        detailLine = `Strong aurora active right now! ${openSkyPct}% clear sky · Kp ${slotKp.toFixed(1)}`;
      } else if (verdict.tone === "go") {
        level = "good";
        levelLabel = "Good";
        chancePct = 76;
        detailLine = `Active aurora & ${openSkyPct}% clear sky right now · Kp ${slotKp.toFixed(1)}`;
      } else if (verdict.skyVisual === "aurora") {
        level = "possible";
        levelLabel = "In gaps";
        chancePct = 52;
        detailLine = `Active solar wind — look for clear gaps (${openSkyPct}% open) · Kp ${slotKp.toFixed(1)}`;
      } else {
        level = "low";
        levelLabel = "Quiet";
        chancePct = openSkyPct >= 65 ? 24 : 16;
        detailLine = `Dark & ${openSkyPct}% clear, but solar wind is quiet right now (Kp ${slotKp.toFixed(1)})`;
      }
    } else {
      // Future dark hours: combine MET Norway sky clarity + NOAA predicted Kp + magnetic midnight peak
      const clearSky = openSkyPct >= 60;
      const effectiveKp = slotKp + (isPeakHour ? 0.5 : 0);

      if (clearSky && effectiveKp >= 4.5) {
        level = "high";
        levelLabel = "Strong";
        chancePct = 88;
        detailLine = `Strong aurora chance! Dark, ${openSkyPct}% clear sky · forecast Kp ${slotKp.toFixed(1)}`;
      } else if (clearSky && effectiveKp >= 3.2) {
        level = "good";
        levelLabel = "Good";
        chancePct = 72;
        detailLine = `Good chance of bright arcs — ${openSkyPct}% clear sky · forecast Kp ${slotKp.toFixed(1)}`;
      } else if (effectiveKp >= 2.2 || (clearSky && isPeakHour && slotKp >= 1.3)) {
        level = "possible";
        levelLabel = "Possible";
        chancePct = clearSky ? (isPeakHour ? 52 : 44) : 34;
        detailLine = clearSky
          ? `Dark & ${openSkyPct}% clear (${isPeakHour ? "prime aurora hours" : "open sky"}) · forecast Kp ${slotKp.toFixed(1)}`
          : `Patchy clouds (${openSkyPct}% open) — possible in gaps · forecast Kp ${slotKp.toFixed(1)}`;
      } else {
        level = "low";
        levelLabel = "Quiet";
        chancePct = clearSky ? 26 : 18;
        detailLine = clearSky
          ? `Dark & ${openSkyPct}% clear, quiet forecast (Kp ${slotKp.toFixed(1)}) — faint arcs still possible in Abisko`
          : `Patchy sky (${openSkyPct}% open) & quiet solar forecast (Kp ${slotKp.toFixed(1)})`;
      }
    }

    slots.push({
      key: `${timeLabel}-${idx}`,
      timeLabel,
      shortHour,
      level,
      levelLabel,
      chancePct,
      openSkyPct,
      kp: slotKp,
      tempC,
      isDark,
      isNow: idx === 0,
      isPeakWindow: false,
      detailLine,
    });
  }

  // Find the single best contiguous viewing window among dark & non-cloudy hours
  const darkSlots = slots.filter((s) => s.isDark);
  const viableSlots = slots
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.isDark && s.level !== "cloudy");

  let bestSlotIndex = 0;
  let bestChance = -1;
  slots.forEach((s, i) => {
    if (s.chancePct > bestChance) {
      bestChance = s.chancePct;
      bestSlotIndex = i;
    }
  });

  // Identify the strongest contiguous window around the best hour(s)
  const goodOrBetter = viableSlots.filter(
    ({ s }) => s.level === "high" || s.level === "good"
  );
  const possibleOrBetter = viableSlots.filter(
    ({ s }) => s.level === "high" || s.level === "good" || s.level === "possible"
  );

  const pickBestContiguous = (
    candidates: { s: AuroraHourSlot; i: number }[]
  ): number[] => {
    if (candidates.length === 0) return [];
    let bestRun: number[] = [];
    let currentRun: number[] = [candidates[0].i];

    for (let k = 1; k < candidates.length; k++) {
      if (candidates[k].i === candidates[k - 1].i + 1) {
        currentRun.push(candidates[k].i);
      } else {
        if (currentRun.length > bestRun.length) bestRun = currentRun;
        currentRun = [candidates[k].i];
      }
    }
    if (currentRun.length > bestRun.length) bestRun = currentRun;
    return bestRun;
  };

  const targetRun =
    goodOrBetter.length > 0
      ? pickBestContiguous(goodOrBetter)
      : possibleOrBetter.length > 0
        ? pickBestContiguous(possibleOrBetter)
        : pickBestContiguous(viableSlots);

  targetRun.forEach((idx) => {
    slots[idx].isPeakWindow = true;
  });

  const formatRange = (indices: number[], compact = false): string => {
    if (indices.length === 0) return "";
    const first = slots[indices[0]];
    const lastIdx = indices[indices.length - 1];
    const startLabel = first.isNow ? "Now" : first.timeLabel;
    // End time = last slot's hour + 1h
    const endHourNum = (Number(slots[lastIdx].timeLabel.slice(0, 2)) + 1) % 24;
    const endLabel = `${String(endHourNum).padStart(2, "0")}:00`;
    return compact ? `${startLabel}–${endLabel}` : `${startLabel} – ${endLabel}`;
  };

  // Craft instant, unmistakable plain-English "When will I see it?" answer
  let bestWindowTitle: string;
  let bestWindowSub: string;
  let bestWindowBadge: string;
  let bestTone: "go" | "wait" | "poor";

  if (!astronomy.hasDarkNightTonight && isLive) {
    bestWindowTitle = "Too bright all night";
    bestWindowSub = "Dark aurora skies return in late August.";
    bestWindowBadge = "Returns late Aug";
    bestTone = "poor";
  } else if (darkSlots.length === 0) {
    bestWindowTitle = astronomy.darkStartsAt
      ? `Full dark starts at ${astronomy.darkStartsAt}`
      : "Wait for full darkness tonight";
    bestWindowSub = "Check back after dark for tonight's clear-sky window.";
    bestWindowBadge = astronomy.darkStartsAt
      ? `Dark ${astronomy.darkStartsAt}`
      : "After dark";
    bestTone = "wait";
  } else if (viableSlots.length === 0) {
    bestWindowTitle = "Cloudy through tonight";
    bestWindowSub =
      "Heavy low clouds are forecast over Abisko for the next 12 hours — watch Live Sky Cams for sudden Blue Hole breaks.";
    bestWindowBadge = "Cloudy tonight";
    bestTone = "poor";
  } else if (goodOrBetter.length > 0) {
    const range = formatRange(targetRun);
    const compactRange = formatRange(targetRun, true);
    const startsNow = targetRun[0] === 0;
    const peakClear = Math.max(...targetRun.map((i) => slots[i].openSkyPct));
    const peakKp = Math.max(...targetRun.map((i) => slots[i].kp));
    bestWindowTitle = startsNow
      ? `Go out now! Best ${range}`
      : `Best time tonight: ${range}`;
    bestWindowSub = `Clear dark sky (up to ${peakClear}% open) with strong aurora activity (Kp ${peakKp.toFixed(1)}).`;
    bestWindowBadge = startsNow ? "Go out now!" : `Best ${compactRange}`;
    bestTone = "go";
  } else if (possibleOrBetter.length > 0) {
    const range = formatRange(targetRun);
    const compactRange = formatRange(targetRun, true);
    const firstIdx = targetRun[0];
    const peakClear = Math.max(...targetRun.map((i) => slots[i].openSkyPct));
    const peakKp = Math.max(...targetRun.map((i) => slots[i].kp));
    const currentlyCloudy = slots[0].level === "cloudy";
    bestWindowTitle = currentlyCloudy
      ? `Clouds clear later · Try ${range}`
      : `Best window tonight: ${range}`;
    bestWindowSub =
      firstIdx === 0
        ? `Dark & ${peakClear}% clear sky (Kp ${peakKp.toFixed(1)}) — moderate chance, watch north over Lake Torneträsk.`
        : `Dark sky & up to ${peakClear}% clear over Abisko (forecast Kp ${peakKp.toFixed(1)}). Turn on Strong Alerts so we wake you if activity spikes!`;
    bestWindowBadge = `Best ${compactRange}`;
    bestTone = "wait";
  } else {
    const range = formatRange(targetRun);
    const compactRange = formatRange(targetRun, true);
    const peakClear = Math.max(...targetRun.map((i) => slots[i].openSkyPct));
    bestWindowTitle = `Clear sky ${range} · Quiet solar`;
    bestWindowSub = `Sky is dark and up to ${peakClear}% clear, but solar activity is forecasted quiet tonight — turn on Strong Alerts below in case a sudden substorm hits.`;
    bestWindowBadge = `Clear ${compactRange}`;
    bestTone = "wait";
  }

  return {
    bestWindowTitle,
    bestWindowSub,
    bestWindowBadge,
    bestTone,
    slots,
    bestSlotIndex,
  };
}
