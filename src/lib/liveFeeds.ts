import type {
  AbiskoCameraAiSnapshot,
  AuroraSnapshot,
  DailyForecastPoint,
  HourlyCloudPoint,
  WeatherSnapshot,
} from "./types";

const MET_DIRECT_URL =
  "https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=68.355&lon=18.784";
const OPEN_METEO_METNO_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=68.355&longitude=18.784&models=metno_seamless&current=temperature_2m,wind_speed_10m,wind_direction_10m,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,precipitation&hourly=temperature_2m,cloud_cover_low,cloud_cover_mid,cloud_cover_high&daily=temperature_2m_min,temperature_2m_max,wind_speed_10m_max,precipitation_sum,cloud_cover_mean&forecast_days=3&forecast_hours=12&wind_speed_unit=ms&timezone=Europe%2FStockholm";

const NOAA_MAG_SUMMARY_URL =
  "https://services.swpc.noaa.gov/products/summary/solar-wind-mag-field.json";
const NOAA_SPEED_SUMMARY_URL =
  "https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json";
const NOAA_KP_URL =
  "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json";
const NOAA_KP_1M_URL =
  "https://services.swpc.noaa.gov/json/planetary_k_index_1m.json";
const NOAA_KP_FORECAST_URL =
  "https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json";

export const ABISKO_AI_DATA_URL =
  "https://tromsoe-ai.cei.uec.ac.jp/~nanjo/public/aurora_alert/Data_abisko.json";
export const ABISKO_AI_IMAGE_URL =
  "https://tromsoe-ai.cei.uec.ac.jp/~nanjo/public/aurora_alert/latest_abisko.jpg";

function isStaticGithubPagesHost(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.hostname.endsWith("github.io");
}

function clampPct(value: unknown, fallback = 0): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatCetHour(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(11, 16) || "";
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

function parseNumeric(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function parseSwpcTimeMs(raw: unknown): number {
  if (typeof raw !== "string" || raw.trim() === "") return 0;
  const iso = raw.includes("T") ? raw : raw.replace(" ", "T");
  const normalized = iso.endsWith("Z") ? iso : `${iso}Z`;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? 0 : ms;
}

interface MetEntry {
  time: string;
  data?: {
    instant?: {
      details?: {
        air_temperature?: number;
        wind_speed?: number;
        wind_from_direction?: number;
        cloud_area_fraction?: number;
        cloud_area_fraction_low?: number;
        cloud_area_fraction_medium?: number;
        cloud_area_fraction_high?: number;
      };
    };
    next_1_hours?: {
      summary?: { symbol_code?: string };
      details?: { precipitation_amount?: number };
    };
    next_6_hours?: {
      summary?: { symbol_code?: string };
      details?: { precipitation_amount?: number };
    };
  };
}

function findClosestTimeseriesIndex(series: MetEntry[]): number {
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

function summarizeHourlyPoints(points: HourlyCloudPoint[]): string {
  if (points.length < 2) return "Check local Abisko webcams for sky breaks.";
  const blocking = (p: HourlyCloudPoint) =>
    Math.max(p.low, Math.round(p.mid * 0.85));
  const nowB = blocking(points[0]);
  const future = points.slice(1);
  const vals = future.map(blocking);
  const end = points[points.length - 1].timeLabel;

  if (nowB <= 35 && Math.max(...vals) <= 40) {
    return `Clear low/mid skies expected to hold through ${end} CET.`;
  }
  if (nowB <= 35 && Math.max(...vals) > 55) {
    const idx = vals.findIndex((v) => v > 55);
    return `Clear now, with lower clouds building around ${future[idx].timeLabel} CET.`;
  }
  if (nowB > 55 && Math.min(...vals) <= 35) {
    const idx = vals.findIndex((v) => v <= 35);
    return `Clouds breaking up — clearer sky around ${future[idx].timeLabel} CET.`;
  }
  if (nowB > 55) {
    return `Low clouds staying through ${end} CET — watch webcams for Blue Hole gaps.`;
  }
  return `Patchy valley clouds expected through ${end} CET.`;
}

function buildDailyForecast(series: MetEntry[], startIdx: number): DailyForecastPoint[] {
  const groups = new Map<string, MetEntry[]>();
  for (let i = startIdx; i < Math.min(series.length, startIdx + 76); i++) {
    const entry = series[i];
    const key = formatCetDateKey(entry.time);
    const arr = groups.get(key) ?? [];
    arr.push(entry);
    groups.set(key, arr);
    if (groups.size > 4) break;
  }

  return Array.from(groups.keys())
    .slice(0, 3)
    .map((key, idx) => {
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
        minTempC: temps.length > 0 ? Math.round(Math.min(...temps)) : -10,
        maxTempC: temps.length > 0 ? Math.round(Math.max(...temps)) : -4,
        avgCloudPct:
          clouds.length > 0
            ? Math.round(clouds.reduce((a, b) => a + b, 0) / clouds.length)
            : 40,
        maxWindMs:
          winds.length > 0 ? Number(Math.max(...winds).toFixed(1)) : 3.8,
        precipMm: Number(precips.reduce((a, b) => a + b, 0).toFixed(1)),
        symbolCode,
      };
    });
}

function classifyActivity(
  kp: number,
  bz: number,
  speed: number
): AuroraSnapshot["activityLabel"] {
  if (kp >= 6 || bz <= -12) return "Strong Storm";
  if (kp >= 5 || bz <= -8) return "Minor Storm";
  if (kp >= 3.3 || bz <= -3.5 || speed >= 520) return "Active";
  if (kp >= 2 || bz <= -1.5 || speed >= 420) return "Unsettled";
  return "Quiet";
}

function unwrapFirstObject(payload: unknown): Record<string, unknown> | null {
  if (Array.isArray(payload) && payload.length > 0) {
    const first = payload[0];
    const last = payload[payload.length - 1];
    // Handle NOAA 2D table format: [["time_tag", "Kp", ...], ["2026-...", "3.33", ...]]
    if (Array.isArray(first) && Array.isArray(last) && payload.length >= 2) {
      const obj: Record<string, unknown> = {};
      first.forEach((header, idx) => {
        if (typeof header === "string") {
          obj[header] = last[idx];
        }
      });
      return obj;
    }
    return typeof last === "object" && last !== null && !Array.isArray(last)
      ? (last as Record<string, unknown>)
      : null;
  }
  if (typeof payload === "object" && payload !== null) {
    return payload as Record<string, unknown>;
  }
  return null;
}

async function fetchJson(url: string, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchMetNorwayDirect(): Promise<WeatherSnapshot | null> {
  try {
    const payload = (await fetchJson(MET_DIRECT_URL)) as {
      properties?: { meta?: { updated_at?: string }; timeseries?: MetEntry[] };
    };
    const series = payload.properties?.timeseries ?? [];
    if (series.length === 0) return null;

    const currentIdx = findClosestTimeseriesIndex(series);
    const current = series[currentIdx];
    const details = current?.data?.instant?.details;
    if (!details) return null;

    const hourlyForecast: HourlyCloudPoint[] = series
      .slice(currentIdx, currentIdx + 12)
      .map((entry) => {
        const d = entry.data?.instant?.details;
        return {
          timeLabel: formatCetHour(entry.time),
          isoTime: entry.time,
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

    return {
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
      symbolCode:
        current?.data?.next_1_hours?.summary?.symbol_code ??
        current?.data?.next_6_hours?.summary?.symbol_code ??
        "partlycloudy_day",
      precipitationMm: Number(
        (
          current?.data?.next_1_hours?.details?.precipitation_amount ??
          current?.data?.next_6_hours?.details?.precipitation_amount ??
          0
        ).toFixed(1)
      ),
      nextHoursCloudSummary: summarizeHourlyPoints(hourlyForecast.slice(0, 6)),
      hourlyForecast,
      dailyForecast: buildDailyForecast(series, currentIdx),
      updatedAt: payload.properties?.meta?.updated_at ?? new Date().toISOString(),
      source: "live",
    };
  } catch {
    return null;
  }
}

async function fetchOpenMeteoMetno(): Promise<WeatherSnapshot | null> {
  try {
    const payload = (await fetchJson(OPEN_METEO_METNO_URL)) as {
      current?: {
        time?: string;
        temperature_2m?: number;
        wind_speed_10m?: number;
        wind_direction_10m?: number;
        cloud_cover?: number;
        cloud_cover_low?: number;
        cloud_cover_mid?: number;
        cloud_cover_high?: number;
        precipitation?: number;
      };
      hourly?: {
        time?: string[];
        temperature_2m?: number[];
        cloud_cover_low?: number[];
        cloud_cover_mid?: number[];
        cloud_cover_high?: number[];
      };
      daily?: {
        time?: string[];
        temperature_2m_min?: number[];
        temperature_2m_max?: number[];
        wind_speed_10m_max?: number[];
        precipitation_sum?: number[];
        cloud_cover_mean?: number[];
      };
    };

    const cur = payload.current;
    if (!cur) return null;

    const times = payload.hourly?.time ?? [];
    const hourlyForecast: HourlyCloudPoint[] = times.slice(0, 12).map((t, i) => ({
      timeLabel: t.slice(11, 16) || formatCetHour(t),
      isoTime: t,
      low: clampPct(payload.hourly?.cloud_cover_low?.[i], 0),
      mid: clampPct(payload.hourly?.cloud_cover_mid?.[i], 0),
      high: clampPct(payload.hourly?.cloud_cover_high?.[i], 0),
      tempC:
        typeof payload.hourly?.temperature_2m?.[i] === "number"
          ? Math.round(payload.hourly.temperature_2m[i])
          : -8,
    }));

    const dailyTimes = payload.daily?.time ?? [];
    const dailyForecast: DailyForecastPoint[] = dailyTimes
      .slice(0, 3)
      .map((dateKey, idx) => {
        const cloud = clampPct(payload.daily?.cloud_cover_mean?.[idx], 40);
        const precip = Number(
          (payload.daily?.precipitation_sum?.[idx] ?? 0).toFixed(1)
        );
        const maxT = Math.round(payload.daily?.temperature_2m_max?.[idx] ?? -5);
        const symbolCode =
          precip > 0.5
            ? maxT <= 1
              ? "lightsnow"
              : "lightrain"
            : cloud <= 30
              ? "fair_day"
              : cloud >= 75
                ? "cloudy"
                : "partlycloudy_day";
        return {
          dateKey,
          dayLabel: formatDayLabel(`${dateKey}T12:00:00Z`, idx),
          minTempC: Math.round(payload.daily?.temperature_2m_min?.[idx] ?? -10),
          maxTempC: maxT,
          avgCloudPct: cloud,
          maxWindMs: Number(
            (payload.daily?.wind_speed_10m_max?.[idx] ?? 4).toFixed(1)
          ),
          precipMm: precip,
          symbolCode,
        };
      });

    const low = clampPct(cur.cloud_cover_low, 0);
    const mid = clampPct(cur.cloud_cover_mid, 0);
    const high = clampPct(cur.cloud_cover_high, 0);
    const total = clampPct(cur.cloud_cover, Math.max(low, mid, high));

    return {
      temperatureC:
        typeof cur.temperature_2m === "number"
          ? Math.round(cur.temperature_2m)
          : -8,
      windSpeedMs:
        typeof cur.wind_speed_10m === "number"
          ? Number(cur.wind_speed_10m.toFixed(1))
          : 3.0,
      windDirectionDeg:
        typeof cur.wind_direction_10m === "number"
          ? Math.round(cur.wind_direction_10m)
          : 250,
      clouds: { low, mid, high, total },
      precipitationMm: Number((cur.precipitation ?? 0).toFixed(1)),
      nextHoursCloudSummary: summarizeHourlyPoints(hourlyForecast),
      hourlyForecast,
      dailyForecast,
      updatedAt: new Date().toISOString(),
      source: "live",
    };
  } catch {
    return null;
  }
}

export async function fetchWeatherLive(): Promise<WeatherSnapshot | null> {
  if (!isStaticGithubPagesHost()) {
    try {
      const res = await fetch("/api/weather");
      const ct = res.headers.get("content-type") ?? "";
      if (res.ok && ct.includes("application/json")) {
        return (await res.json()) as WeatherSnapshot;
      }
    } catch {
      // Fall through to direct CORS fetch
    }
  }

  return (await fetchMetNorwayDirect()) ?? (await fetchOpenMeteoMetno());
}

export async function fetchAbiskoCameraAi(): Promise<AbiskoCameraAiSnapshot | null> {
  try {
    const raw = (await fetchJson(ABISKO_AI_DATA_URL, 7000)) as {
      Time?: string;
      Aurora?: Record<string, unknown>;
      Quality?: string;
    };
    const auroraMap = raw?.Aurora;
    if (!auroraMap || typeof auroraMap !== "object") return null;

    const capturedMs = parseSwpcTimeMs(raw?.Time);
    const ageMinutes =
      capturedMs > 0
        ? Math.max(0, Math.round((Date.now() - capturedMs) / 60_000))
        : 999;

    const arc = clampPct(auroraMap["Arc"]);
    const discrete = clampPct(auroraMap["Discrete"]);
    const diffuse = clampPct(auroraMap["Diffuse"]);
    const auroraCloudy = clampPct(auroraMap["Aurora but cloudy"]);
    const auroraBright = clampPct(auroraMap["Aurora but bright"]);
    const clear = clampPct(auroraMap["Clear"]);
    const cloudy = clampPct(auroraMap["Cloudy"]);
    const duskDawn = clampPct(auroraMap["Dusk/Dawn"]);

    const entries: Array<[string, number]> = [
      ["Aurora Arc", arc],
      ["Discrete Aurora", discrete],
      ["Diffuse Aurora", diffuse],
      ["Aurora (Cloudy)", auroraCloudy],
      ["Aurora (Bright)", auroraBright],
      ["Clear Sky", clear],
      ["Cloudy", cloudy],
      ["Dusk / Dawn", duskDawn],
    ];
    entries.sort((a, b) => b[1] - a[1]);
    const [topLabel, topPct] = entries[0];
    const auroraTotalPct = Math.min(100, arc + discrete + diffuse + auroraCloudy + auroraBright);

    return {
      capturedAtUtc:
        capturedMs > 0 ? new Date(capturedMs).toISOString() : new Date().toISOString(),
      ageMinutes,
      arc,
      discrete,
      diffuse,
      auroraCloudy,
      auroraBright,
      clear,
      cloudy,
      duskDawn,
      topLabel,
      topPct,
      auroraTotalPct,
      quality: typeof raw?.Quality === "string" ? raw.Quality : undefined,
    };
  } catch {
    return null;
  }
}

export async function fetchAuroraLive(): Promise<AuroraSnapshot | null> {
  if (!isStaticGithubPagesHost()) {
    try {
      const res = await fetch("/api/aurora");
      const ct = res.headers.get("content-type") ?? "";
      if (res.ok && ct.includes("application/json")) {
        return (await res.json()) as AuroraSnapshot;
      }
    } catch {
      // Fall through to direct CORS fetch
    }
  }

  try {
    const [magRes, speedRes, kpRes, kp1mRes, kpFcRes, abiskoAiRes] =
      await Promise.allSettled([
        fetchJson(NOAA_MAG_SUMMARY_URL),
        fetchJson(NOAA_SPEED_SUMMARY_URL),
        fetchJson(NOAA_KP_URL),
        fetchJson(NOAA_KP_1M_URL),
        fetchJson(NOAA_KP_FORECAST_URL),
        fetchAbiskoCameraAi(),
      ]);

    const magObj =
      magRes.status === "fulfilled" ? unwrapFirstObject(magRes.value) : null;
    const speedObj =
      speedRes.status === "fulfilled" ? unwrapFirstObject(speedRes.value) : null;
    const kpObj =
      kpRes.status === "fulfilled" ? unwrapFirstObject(kpRes.value) : null;
    const kp1mObj =
      kp1mRes.status === "fulfilled" ? unwrapFirstObject(kp1mRes.value) : null;
    const abiskoCameraAi =
      abiskoAiRes.status === "fulfilled" && abiskoAiRes.value
        ? abiskoAiRes.value
        : undefined;

    const kpForecast: { timeMs: number; kp: number }[] = [];
    if (kpFcRes.status === "fulfilled" && Array.isArray(kpFcRes.value)) {
      const rawArr = kpFcRes.value;
      const nowMinus3h = Date.now() - 3 * 3600_000;
      const nowPlus36h = Date.now() + 36 * 3600_000;

      if (Array.isArray(rawArr[0])) {
        const headers = (rawArr[0] as unknown[]).map((h) =>
          String(h).trim().toLowerCase()
        );
        const tIdx = headers.indexOf("time_tag");
        const kIdx = headers.indexOf("kp");
        for (let i = 1; i < rawArr.length; i++) {
          const row = rawArr[i];
          if (!Array.isArray(row)) continue;
          const timeMs = parseSwpcTimeMs(row[tIdx]);
          const val = parseNumeric(row[kIdx]);
          if (timeMs >= nowMinus3h && timeMs <= nowPlus36h && val !== null) {
            kpForecast.push({ timeMs, kp: Number(val.toFixed(1)) });
          }
        }
      } else {
        for (const item of rawArr) {
          if (!item || typeof item !== "object") continue;
          const rec = item as Record<string, unknown>;
          const timeMs = parseSwpcTimeMs(rec.time_tag);
          const val = parseNumeric(rec.kp ?? rec.Kp);
          if (timeMs >= nowMinus3h && timeMs <= nowPlus36h && val !== null) {
            kpForecast.push({ timeMs, kp: Number(val.toFixed(1)) });
          }
        }
      }
    }

    const bz = parseNumeric(magObj?.bz_gsm ?? magObj?.Bz ?? magObj?.bz);
    const bt = parseNumeric(magObj?.bt ?? magObj?.Bt);
    const speed = parseNumeric(
      speedObj?.proton_speed ?? speedObj?.WindSpeed ?? speedObj?.speed
    );
    const kp1m = parseNumeric(kp1mObj?.estimated_kp ?? kp1mObj?.kp_index);
    const kp3h = parseNumeric(kpObj?.Kp ?? kpObj?.kp);
    const kp = kp1m ?? kp3h;

    if (bz === null && speed === null && kp === null) {
      return null;
    }

    const finalBz = bz !== null ? Number(bz.toFixed(1)) : -2.0;
    const finalBt = bt !== null ? Number(bt.toFixed(1)) : Math.max(4, Math.abs(finalBz));
    const finalSpeed = speed !== null ? Math.round(speed) : 420;
    const finalKp = kp !== null ? Number(kp.toFixed(1)) : 2.3;

    const newestMs = Math.max(
      parseSwpcTimeMs(magObj?.time_tag ?? magObj?.TimeStamp),
      parseSwpcTimeMs(speedObj?.time_tag ?? speedObj?.TimeStamp),
      parseSwpcTimeMs(kp1mObj?.time_tag ?? kpObj?.time_tag)
    );

    return {
      bz: finalBz,
      bt: finalBt,
      speed: finalSpeed,
      density: null,
      kp: finalKp,
      kpForecast: kpForecast.length > 0 ? kpForecast : undefined,
      activityLabel: classifyActivity(finalKp, finalBz, finalSpeed),
      abiskoCameraAi,
      updatedAt:
        newestMs > 0 ? new Date(newestMs).toISOString() : new Date().toISOString(),
      source: "live",
    };
  } catch {
    return null;
  }
}

export function computeFeelsLikeC(tempC: number, windSpeedMs: number): number {
  const windKmh = windSpeedMs * 3.6;
  if (tempC > 10 || windKmh < 4.8) return Math.round(tempC);
  const wc =
    13.12 +
    0.6215 * tempC -
    11.37 * Math.pow(windKmh, 0.16) +
    0.3965 * tempC * Math.pow(windKmh, 0.16);
  return Math.round(wc);
}

export function windCompassLabel(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}
