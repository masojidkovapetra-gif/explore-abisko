export type MainTabId = "today" | "aurora" | "explore" | "map" | "nature";

export type AuroraSubTabId = "now" | "spots" | "camera" | "sky";

export type GuideSubTabId = "stay" | "eat" | "transport" | "seasons";

export type ExploreSubTabId = "hikes" | "ski" | "activities" | GuideSubTabId;

export type ThemePreference = "auto" | "light" | "dark" | "red-night";

export type AuroraAlertStrength = "any" | "good" | "strong";

export interface AuroraAlertPrefs {
  strength: AuroraAlertStrength;
  quietAfterHour: number | null; // CET hour (e.g. 23, 0, 1, 2) or null for all night
  minClearSkyPct: number; // 55 | 70 | 85
}

export type SeasonId = "winter" | "spring" | "summer" | "autumn";

export type DemoScenarioId = "blue-hole" | "overcast" | "storm";

export type DataMode = "live" | DemoScenarioId;

export type VerdictTone = "go" | "wait" | "poor";

export interface CloudLayerData {
  low: number; // 0-100 %
  mid: number; // 0-100 %
  high: number; // 0-100 %
  total: number; // 0-100 %
}

export interface HourlyCloudPoint {
  timeLabel: string; // e.g. "21:00"
  isoTime?: string; // ISO timestamp for exact hourly sun altitude & Kp matching
  low: number;
  mid: number;
  high: number;
  tempC: number;
}

export interface KpForecastPoint {
  timeMs: number;
  kp: number;
}

export interface DailyForecastPoint {
  dateKey: string;
  dayLabel: string;
  minTempC: number;
  maxTempC: number;
  avgCloudPct: number;
  maxWindMs: number;
  precipMm: number;
  symbolCode: string;
}

export interface WeatherSnapshot {
  temperatureC: number;
  windSpeedMs: number;
  windDirectionDeg: number;
  clouds: CloudLayerData;
  symbolCode?: string;
  precipitationMm?: number;
  nextHoursCloudSummary: string;
  hourlyForecast?: HourlyCloudPoint[];
  dailyForecast?: DailyForecastPoint[];
  updatedAt: string;
  source: "demo" | "live" | "fallback";
}

export interface AbiskoCameraAiSnapshot {
  capturedAtUtc: string; // e.g. "2026-12-31T14:29:01Z"
  ageMinutes: number;
  arc: number;
  discrete: number;
  diffuse: number;
  auroraCloudy: number;
  auroraBright: number;
  clear: number;
  cloudy: number;
  duskDawn: number;
  topLabel: string;
  topPct: number;
  auroraTotalPct: number;
  quality?: string;
}

export interface AuroraSnapshot {
  bz: number; // nT (negative = southward = favorable)
  bt: number; // nT total IMF
  speed: number; // km/s solar wind speed
  density: number | null;
  kp: number; // 0-9 planetary K-index
  kpForecast?: KpForecastPoint[];
  activityLabel: "Quiet" | "Unsettled" | "Active" | "Minor Storm" | "Strong Storm";
  abiskoCameraAi?: AbiskoCameraAiSnapshot;
  updatedAt: string;
  source: "demo" | "live" | "fallback";
}

export interface CompassGuidance {
  headingDeg: number;
  primaryLabel: string;
  landmark: string;
  elevationNote: string;
  spreadArcDeg: number;
}

export type SkyVisualMode = "daylight" | "cloudy" | "stars" | "aurora" | "storm";

export interface VerdictCheck {
  label: string;
  value: string;
  status: "pass" | "warn" | "fail";
}

export interface VerdictResult {
  tone: VerdictTone;
  skyVisual: SkyVisualMode;
  statusLabel: string;
  headline: string;
  subline: string;
  checks: VerdictCheck[];
  where: string;
  how: string;
  why: string;
  compass: CompassGuidance;
}

export interface AstronomyData {
  localTimeStr: string;
  localDateStr: string;
  sunAltitudeDeg: number;
  skyState:
    | "Dark Sky"
    | "Astronomical Twilight"
    | "Nautical Twilight"
    | "Civil Twilight"
    | "Daylight";
  isDarkEnough: boolean;
  isPolarNight: boolean;
  isMidnightSun: boolean;
  hasDarkNightTonight: boolean;
  minSunAltitudeDeg: number;
  moonFraction: number;
  moonIlluminationPct: number;
  moonPhaseName: string;
  moonPhaseRatio: number;
  moonAltitudeDeg: number;
  moonIsUp: boolean;
  moonPhotoNote: string;
  darkStartsAt: string | null;
  hoursUntilDark: number | null;
  shortWaitForDark: string | null;
  sunriseStr: string | null;
  sunsetStr: string | null;
  dawnStr: string | null;
  duskStr: string | null;
  daylightHoursApprox: number | null;
  blueHourWindowStr: string | null;
  daylightLeftValue: string | null;
  daylightLeftShort: string;
  daylightSubShort: string;
  daylightSummary: string;
  timeGreeting: string;
  twilightSchedule: {
    label: string;
    time: string;
    detail: string;
  }[];
}

export type SpotCategory =
  | "small-hills"
  | "under-10-min"
  | "near-stf"
  | "abisko-ostra";

export interface AuroraSpot {
  id: string;
  name: string;
  area: "Abisko Turiststation" | "Abisko Östra";
  categories: SpotCategory[];
  walkMinutes: number;
  difficulty: "Very Easy" | "Easy";
  surface: string;
  lookDirection: string;
  lightPollution: "Low" | "Very Low" | "Moderate";
  coordinates: {
    lat: number;
    lng: number;
  };
  summary: string;
  photoTip: string;
  safetyNote: string;
}

export type HubId = "turiststation" | "ostra" | "bjorkliden" | "beyond";

export type DoCategory = "all" | "hikes" | "ski" | "activities" | "nature";

export interface HikeTrail {
  id: string;
  name: string;
  winterName?: string;
  subtitle: string;
  tag:
    | "Kungsleden"
    | "Small Hike & Lake"
    | "Classic Day Hike"
    | "Waterfall & Gorge"
    | "Summit"
    | "STF Hut Trail";
  image: string;
  seasonalImages?: Partial<Record<SeasonId, string>>;
  hub: HubId;
  trailhead: string;
  distanceKm: string;
  duration: string;
  elevationGainM: number;
  difficulty: "Very Easy" | "Easy" | "Moderate" | "Challenging";
  seasons: SeasonId[];
  gearBySeason: Partial<Record<SeasonId, string>>;
  winterNote: string;
  noCarNeeded: boolean;
  under2h: boolean;
  familyFriendly: boolean;
  highlights: string[];
  summary: string;
  localTip: string;
  coordinates: { lat: number; lng: number };
  mapPointId?: string;
}

export interface SkiOption {
  id: string;
  name: string;
  image: string;
  seasonalImages?: Partial<Record<SeasonId, string>>;
  style: "Off-Piste" | "Cross-Country" | "Downhill Resort" | "Spring Freeride";
  location: string;
  distanceFromAbisko: string;
  seasonWindow: string;
  seasons: SeasonId[];
  level: string;
  avalancheGear: boolean;
  summary: string;
  tip: string;
  link?: { label: string; url: string };
}

export interface ActivityItem {
  id: string;
  name: string;
  image: string;
  seasonalImages?: Partial<Record<SeasonId, string>>;
  category: "Winter" | "Year-Round" | "Summer";
  hub: HubId;
  duration: string;
  seasons: SeasonId[];
  bookAhead: boolean;
  noCarNeeded: boolean;
  familyFriendly: boolean;
  provider?: string;
  bookingUrl?: string;
  summary: string;
  insiderTip: string;
  priceGuide: string;
}

export interface StayPlace {
  id: string;
  name: string;
  image: string;
  seasonalImages?: Partial<Record<SeasonId, string>>;
  hub: HubId;
  hubLabel: string;
  type: string;
  priceTier: "€" | "€€" | "€€€";
  walkToTrain: string;
  hasKitchen: boolean;
  hasRestaurant: boolean;
  hasSauna: boolean;
  isMountainHut?: boolean;
  elevationM?: number;
  beds?: string;
  seasonOpen?: string;
  vibe: string;
  summary: string;
  bestFor: string;
  coordinates: { lat: number; lng: number };
  mapPointId?: string;
  url: string;
}

export interface EatPlace {
  id: string;
  name: string;
  image: string;
  seasonalImages?: Partial<Record<SeasonId, string>>;
  hub: HubId;
  hubLabel: string;
  kind: "Restaurant" | "Bistro & Fika" | "Grocery" | "Mountain Café" | "Gear & Trail Food";
  booking: "Book Ahead" | "Drop-in" | "Self-Catering";
  hoursNote: string;
  summary: string;
  mustKnow: string;
  coordinates: { lat: number; lng: number };
  mapPointId?: string;
}

export type MapLayerId =
  | "all"
  | "trails"
  | "sights"
  | "stay"
  | "eat"
  | "transport"
  | "aurora";

export type MapPinIcon =
  | "trail"
  | "mountain"
  | "waterfall"
  | "lake"
  | "viewpoint"
  | "landmark"
  | "info"
  | "ski"
  | "camp"
  | "cabin"
  | "gear"
  | "bed"
  | "food"
  | "coffee"
  | "grocery"
  | "train"
  | "fuel"
  | "heli"
  | "aurora";

export interface MapPin {
  id: string;
  label: string;
  shortNum: string;
  layer: Exclude<MapLayerId, "all">;
  icon?: MapPinIcon;
  x: number;
  y: number;
  hub: string;
  subtitle: string;
  walkNote: string;
  lat: number;
  lng: number;
  hikeId?: string;
}
