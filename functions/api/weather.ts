/// <reference types="@cloudflare/workers-types" />

const MET_URL =
  "https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=68.355&lon=18.784";
const MET_USER_AGENT =
  "ExploreAbiskoPWA/1.0 (https://explore-abisko.pages.dev; support@explore-abisko.app)";
const CACHE_TTL_SECONDS = 900; // 15 minutes

interface MetInstantDetails {
  air_temperature?: number;
  wind_speed?: number;
  wind_from_direction?: number;
  cloud_area_fraction?: number;
  cloud_area_fraction_low?: number;
  cloud_area_fraction_medium?: number;
  cloud_area_fraction_high?: number;
  relative_humidity?: number;
}

interface MetPeriodSummary {
  summary?: {
    symbol_code?: string;
  };
  details?: {
    precipitation_amount?: number;
  };
}

interface MetTimeseriesEntry {
  time: string;
  data?: {
    instant?: {
      details?: MetInstantDetails;
    };
    next_1_hours?: MetPeriodSummary;
    next_6_hours?: MetPeriodSummary;
  };
}

interface MetResponse {
  properties?: {
    meta?: { updated_at?: string };
    timeseries?: MetTimeseriesEntry[];
  };
}

interface HourlyPoint {
  timeLabel: string;
  low: number;
  mid: number;
  high: number;
  tempC: number;
}

interface DailyForecastPoint {
  dateKey: string;
  dayLabel: string;
  minTempC: number;
  maxTempC: number;
  avgCloudPct: number;
  maxWindMs: number;
  precipMm: number;
  symbolCode: string;
}

function clampPct(value: unknown, fallback = 0): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatCetHour(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function formatCetDateKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatDayLabel(iso: string, index: number): string {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Day 3";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
}

function findClosestIndex(series: MetTimeseriesEntry[]): number {
  const nowMs = Date.now();
  let bestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < Math.min(series.length, 12); i++) {
    const t = Date.parse(series[i].time);
    if (Number.isNaN(t)) continue;
    const diff = Math.abs(t - nowMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function summarizeHourly(points: HourlyPoint[]): string {
  if (points.length < 2) {
    return "Forecast trend unavailable — check local sky webcams.";
  }

  const blocking = (p: HourlyPoint) => Math.max(p.low, Math.round(p.mid * 0.85));
  const nowB = blocking(points[0]);
  const future = points.slice(1);
  const vals = future.map(blocking);
  const endTime = points[points.length - 1].timeLabel;

  if (nowB <= 35 && Math.max(...vals) <= 40) {
    return `Clear low/mid skies expected to hold through ${endTime} CET.`;
  }
  if (nowB <= 35 && Math.max(...vals) > 55) {
    const idx = vals.findIndex((v) => v > 55);
    return `Clear now, with lower clouds building around ${future[idx].timeLabel} CET.`;
  }
  if (nowB > 55 && Math.min(...vals) <= 35) {
    const idx = vals.findIndex((v) => v <= 35);
    return `Low clouds breaking up — clearer window around ${future[idx].timeLabel} CET.`;
  }
  if (nowB > 55) {
    return `Low cloud deck persisting through ${endTime} CET — watch Abisko webcam for Blue Hole gaps.`;
  }
  return `Patchy valley clouds expected through ${endTime} CET.`;
}

function buildDailyForecast(series: MetTimeseriesEntry[], startIdx: number): DailyForecastPoint[] {
  const groups = new Map<string, MetTimeseriesEntry[]>();
  for (let i = startIdx; i < Math.min(series.length, startIdx + 76); i++) {
    const entry = series[i];
    const key = formatCetDateKey(entry.time);
    const arr = groups.get(key) ?? [];
    arr.push(entry);
    groups.set(key, arr);
    if (groups.size > 4) break;
  }

  const keys = Array.from(groups.keys()).slice(0, 3);
  return keys.map((key, idx) => {
    const entries = groups.get(key) ?? [];
    const temps = entries
      .map((e) => e.data?.instant?.details?.air_temperature)
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    const winds = entries
      .map((e) => e.data?.instant?.details?.wind_speed)
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    const clouds = entries
      .map((e) => e.data?.instant?.details?.cloud_area_fraction)
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    const precips = entries
      .map(
        (e) =>
          e.data?.next_1_hours?.details?.precipitation_amount ??
          e.data?.next_6_hours?.details?.precipitation_amount ??
          0
      )
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));

    const midday = entries[Math.floor(entries.length / 2)] ?? entries[0];
    const symbolCode =
      midday?.data?.next_6_hours?.summary?.symbol_code ??
      midday?.data?.next_1_hours?.summary?.symbol_code ??
      "partlycloudy_day";

    return {
      dateKey: key,
      dayLabel: formatDayLabel(entries[0]?.time ?? key, idx),
      minTempC: temps.length > 0 ? Math.round(Math.min(...temps)) : -11,
      maxTempC: temps.length > 0 ? Math.round(Math.max(...temps)) : -5,
      avgCloudPct:
        clouds.length > 0
          ? Math.round(clouds.reduce((a, b) => a + b, 0) / clouds.length)
          : 40,
      maxWindMs:
        winds.length > 0 ? Number(Math.max(...winds).toFixed(1)) : 4.0,
      precipMm: Number(precips.reduce((a, b) => a + b, 0).toFixed(1)),
      symbolCode,
    };
  });
}

function fallbackPayload() {
  return {
    temperatureC: -10,
    windSpeedMs: 3.4,
    windDirectionDeg: 255,
    clouds: { low: 22, mid: 28, high: 40, total: 45 },
    symbolCode: "partlycloudy_night",
    precipitationMm: 0,
    nextHoursCloudSummary:
      "Live MET Norway feed temporarily unreachable — showing safe fallback estimate.",
    dailyForecast: [
      {
        dateKey: "today",
        dayLabel: "Today",
        minTempC: -13,
        maxTempC: -7,
        avgCloudPct: 38,
        maxWindMs: 4.2,
        precipMm: 0.2,
        symbolCode: "partlycloudy_day",
      },
      {
        dateKey: "tomorrow",
        dayLabel: "Tomorrow",
        minTempC: -15,
        maxTempC: -9,
        avgCloudPct: 24,
        maxWindMs: 3.1,
        precipMm: 0,
        symbolCode: "fair_day",
      },
      {
        dateKey: "day3",
        dayLabel: "Day 3",
        minTempC: -11,
        maxTempC: -5,
        avgCloudPct: 58,
        maxWindMs: 5.4,
        precipMm: 1.4,
        symbolCode: "lightsnow",
      },
    ],
    updatedAt: new Date().toISOString(),
    source: "fallback",
  };
}

export const onRequestGet: PagesFunction = async (context) => {
  const cache = caches.default;
  const cacheKey = new Request(
    new URL("/api/weather", context.request.url).toString(),
    { method: "GET" }
  );

  const cached = await cache.match(cacheKey);
  if (cached) {
    const hitHeaders = new Headers(cached.headers);
    hitHeaders.set("X-Cache", "HIT");
    return new Response(cached.body, {
      status: cached.status,
      headers: hitHeaders,
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const upstream = await fetch(MET_URL, {
      headers: {
        "User-Agent": MET_USER_AGENT,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      throw new Error(`MET Norway HTTP ${upstream.status}`);
    }

    const data = (await upstream.json()) as MetResponse;
    const series = data.properties?.timeseries ?? [];
    if (series.length === 0) throw new Error("Empty timeseries");

    const currentIdx = findClosestIndex(series);
    const currentEntry = series[currentIdx];
    const details = currentEntry?.data?.instant?.details;
    if (!details) {
      throw new Error("MET Norway missing instant details");
    }

    const hourlyForecast: HourlyPoint[] = series
      .slice(currentIdx, currentIdx + 6)
      .map((entry) => {
        const d = entry.data?.instant?.details;
        return {
          timeLabel: formatCetHour(entry.time),
          low: clampPct(d?.cloud_area_fraction_low, 0),
          mid: clampPct(d?.cloud_area_fraction_medium, 0),
          high: clampPct(d?.cloud_area_fraction_high, 0),
          tempC:
            typeof d?.air_temperature === "number"
              ? Math.round(d.air_temperature)
              : -8,
        };
      });

    const low = clampPct(details.cloud_area_fraction_low, 0);
    const mid = clampPct(details.cloud_area_fraction_medium, 0);
    const high = clampPct(details.cloud_area_fraction_high, 0);
    const total = clampPct(details.cloud_area_fraction, Math.max(low, mid, high));
    const symbolCode =
      currentEntry?.data?.next_1_hours?.summary?.symbol_code ??
      currentEntry?.data?.next_6_hours?.summary?.symbol_code ??
      "partlycloudy_day";
    const precipitationMm = Number(
      (
        currentEntry?.data?.next_1_hours?.details?.precipitation_amount ??
        currentEntry?.data?.next_6_hours?.details?.precipitation_amount ??
        0
      ).toFixed(1)
    );

    const snapshot = {
      temperatureC:
        typeof details.air_temperature === "number"
          ? Math.round(details.air_temperature)
          : -8,
      windSpeedMs:
        typeof details.wind_speed === "number"
          ? Number(details.wind_speed.toFixed(1))
          : 3.0,
      windDirectionDeg:
        typeof details.wind_from_direction === "number"
          ? Math.round(details.wind_from_direction)
          : 250,
      clouds: { low, mid, high, total },
      symbolCode,
      precipitationMm,
      nextHoursCloudSummary: summarizeHourly(hourlyForecast),
      hourlyForecast,
      dailyForecast: buildDailyForecast(series, currentIdx),
      updatedAt: data.properties?.meta?.updated_at ?? new Date().toISOString(),
      source: "live",
    };

    const response = new Response(JSON.stringify(snapshot), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": `public, max-age=${CACHE_TTL_SECONDS}, s-maxage=${CACHE_TTL_SECONDS}, stale-while-revalidate=300`,
        "X-Cache": "MISS",
      },
    });

    context.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch {
    return new Response(JSON.stringify(fallbackPayload()), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Cache": "FALLBACK",
      },
    });
  }
};
