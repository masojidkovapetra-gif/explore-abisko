import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type {
  AuroraSnapshot,
  AuroraSubTabId,
  DataMode,
  ExploreSubTabId,
  GuideSubTabId,
  MainTabId,
  SeasonId,
  ThemePreference,
  WeatherSnapshot,
} from "@/lib/types";
import { DEMO_SCENARIOS } from "@/data/demoScenarios";
import { computeAbiskoAstronomy } from "@/lib/astronomy";
import { fetchAuroraLive, fetchWeatherLive } from "@/lib/liveFeeds";
import { evaluateVerdict } from "@/lib/verdict";
import { detectSeasonForDate } from "@/lib/seasons";
import { loadSavedIds, saveIds } from "@/lib/bookmarks";
import { TopBar } from "./layout/TopBar";
import { BottomNav } from "./layout/BottomNav";
import { TodayTab } from "./today/TodayTab";
import { AuroraHubTab } from "./aurora/AuroraHubTab";
import { ExploreTab } from "./explore/ExploreTab";
import { NatureTab } from "./nature/NatureTab";
import { GuideTab } from "./guide/GuideTab";

const THEME_STORAGE_KEY = "explore-abisko-theme-pref-v1";
const LIVE_CACHE_KEY = "explore-abisko-live-cache-v1";

const INITIAL_WEATHER_FALLBACK: WeatherSnapshot = {
  temperatureC: -8,
  windSpeedMs: 3.2,
  windDirectionDeg: 255,
  clouds: { low: 28, mid: 34, high: 42, total: 44 },
  nextHoursCloudSummary: "Syncing live MET Norway forecast for Abisko…",
  dailyForecast: [
    {
      dateKey: "today",
      dayLabel: "Today",
      minTempC: -12,
      maxTempC: -6,
      avgCloudPct: 38,
      maxWindMs: 4.1,
      precipMm: 0.2,
      symbolCode: "partlycloudy_day",
    },
    {
      dateKey: "tomorrow",
      dayLabel: "Tomorrow",
      minTempC: -14,
      maxTempC: -8,
      avgCloudPct: 24,
      maxWindMs: 3.0,
      precipMm: 0,
      symbolCode: "fair_day",
    },
    {
      dateKey: "day3",
      dayLabel: "Day 3",
      minTempC: -10,
      maxTempC: -4,
      avgCloudPct: 55,
      maxWindMs: 5.2,
      precipMm: 1.1,
      symbolCode: "lightsnow",
    },
  ],
  updatedAt: "",
  source: "fallback",
};

const INITIAL_AURORA_FALLBACK: AuroraSnapshot = {
  bz: -2.1,
  bt: 5.0,
  speed: 410,
  density: null,
  kp: 2.3,
  activityLabel: "Unsettled",
  updatedAt: "",
  source: "fallback",
};

interface CachedLiveBundle {
  weather: WeatherSnapshot;
  aurora: AuroraSnapshot;
  syncedAt: string;
}

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOfflineSnapshot(): boolean {
  return !navigator.onLine;
}

function loadThemePref(): ThemePreference {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === "auto" || val === "dark" || val === "red-night") return val;
  } catch {
    // Ignore storage errors
  }
  return "auto";
}

export function ExploreAbiskoApp() {
  const [activeTab, setActiveTab] = useState<MainTabId>("today");
  const [auroraSubTab, setAuroraSubTab] = useState<AuroraSubTabId>("now");
  const [exploreSubTab, setExploreSubTab] = useState<ExploreSubTabId>("hikes");
  const [guideSubTab, setGuideSubTab] = useState<GuideSubTabId>("stay");

  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    loadThemePref()
  );
  const [dataMode, setDataMode] = useState<DataMode>("live");
  const [nowDate, setNowDate] = useState<Date>(() => new Date());

  const detectedSeason = useMemo(() => detectSeasonForDate(nowDate), [nowDate]);
  const [selectedSeason, setSelectedSeason] = useState<SeasonId | null>(null);
  const activeSeason = selectedSeason ?? detectedSeason;

  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds());

  const [liveWeather, setLiveWeather] = useState<WeatherSnapshot>(
    INITIAL_WEATHER_FALLBACK
  );
  const [liveAurora, setLiveAurora] = useState<AuroraSnapshot>(
    INITIAL_AURORA_FALLBACK
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOfflineSnapshot,
    () => false
  );

  const resolvedTheme: "nordic-day" | "arctic-night" | "red-night" =
    themePref === "red-night"
      ? "red-night"
      : themePref === "dark"
        ? "arctic-night"
        : activeTab === "aurora"
          ? "arctic-night"
          : "nordic-day";

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-season", activeSeason);

    if (resolvedTheme === "nordic-day") {
      root.setAttribute("data-theme", "nordic-day");
    } else if (resolvedTheme === "red-night") {
      root.setAttribute("data-theme", "red-night");
    } else {
      root.removeAttribute("data-theme");
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        "content",
        resolvedTheme === "red-night"
          ? "#050101"
          : resolvedTheme === "arctic-night"
            ? "#0C0E11"
            : "#F6F4EF"
      );
    }
  }, [resolvedTheme, activeSeason]);

  const handleCycleTheme = useCallback(() => {
    setThemePref((prev) => {
      const next: ThemePreference =
        prev === "auto" ? "dark" : prev === "dark" ? "red-night" : "auto";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      saveIds(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowDate(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const fetchLiveFeeds = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [nextWeather, nextAurora] = await Promise.all([
        fetchWeatherLive(),
        fetchAuroraLive(),
      ]);

      if (nextWeather) setLiveWeather(nextWeather);
      if (nextAurora) setLiveAurora(nextAurora);

      if (nextWeather || nextAurora) {
        const syncedAt = new Date().toISOString();
        setLastSyncedAt(syncedAt);
        try {
          const existingRaw = localStorage.getItem(LIVE_CACHE_KEY);
          const existing = existingRaw
            ? (JSON.parse(existingRaw) as Partial<CachedLiveBundle>)
            : {};
          const bundle: CachedLiveBundle = {
            weather: nextWeather ?? existing.weather ?? INITIAL_WEATHER_FALLBACK,
            aurora: nextAurora ?? existing.aurora ?? INITIAL_AURORA_FALLBACK,
            syncedAt,
          };
          localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(bundle));
        } catch {
          // Ignore storage errors
        }
      }
    } catch {
      // Offline — keep cached state
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const bootTimer = setTimeout(() => {
      try {
        const cachedRaw = localStorage.getItem(LIVE_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as CachedLiveBundle;
          if (cached.weather) setLiveWeather(cached.weather);
          if (cached.aurora) setLiveAurora(cached.aurora);
          if (cached.syncedAt) setLastSyncedAt(cached.syncedAt);
        }
      } catch {
        // Ignore invalid cache
      }
      void fetchLiveFeeds();
    }, 0);

    const refreshInterval = setInterval(() => void fetchLiveFeeds(), 5 * 60_000);
    return () => {
      clearTimeout(bootTimer);
      clearInterval(refreshInterval);
    };
  }, [fetchLiveFeeds]);

  const astronomy = useMemo(() => computeAbiskoAstronomy(nowDate), [nowDate]);

  const activeWeather =
    dataMode === "live" ? liveWeather : DEMO_SCENARIOS[dataMode].weather;
  const activeAurora =
    dataMode === "live" ? liveAurora : DEMO_SCENARIOS[dataMode].aurora;
  const ignoreDaylight =
    dataMode !== "live" && Boolean(DEMO_SCENARIOS[dataMode].forceDarkPreview);

  const verdict = useMemo(
    () => evaluateVerdict(activeWeather, activeAurora, astronomy, ignoreDaylight),
    [activeWeather, activeAurora, astronomy, ignoreDaylight]
  );

  // Projected upcoming dark-sky verdict for daylight hours ("in 2-3 hours it looks like this")
  const tonightVerdict = useMemo(() => {
    if (astronomy.isDarkEnough || ignoreDaylight) return verdict;

    let projectedWeather = activeWeather;
    if (
      activeWeather.hourlyForecast &&
      activeWeather.hourlyForecast.length > 0 &&
      astronomy.hoursUntilDark !== null
    ) {
      const idx = Math.min(
        activeWeather.hourlyForecast.length - 1,
        Math.max(0, Math.round(astronomy.hoursUntilDark) - 1)
      );
      const slot = activeWeather.hourlyForecast[idx];
      if (slot) {
        projectedWeather = {
          ...activeWeather,
          clouds: {
            low: slot.low,
            mid: slot.mid,
            high: slot.high,
            total: Math.max(slot.low, slot.mid, slot.high),
          },
        };
      }
    }
    return evaluateVerdict(projectedWeather, activeAurora, astronomy, true);
  }, [activeWeather, activeAurora, astronomy, ignoreDaylight, verdict]);

  const isDarkForAurora =
    astronomy.isDarkEnough &&
    activeSeason !== "summer" &&
    !astronomy.isMidnightSun;

  const handleChangeTab = (tab: MainTabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleOpenExplore = (sub: ExploreSubTabId) => {
    setExploreSubTab(sub);
    handleChangeTab("explore");
  };

  const handleOpenGuide = (sub: GuideSubTabId) => {
    setGuideSubTab(sub);
    handleChangeTab("guide");
  };

  const handleOpenGearGuide = () => {
    setGuideSubTab("seasons");
    setActiveTab("guide");
    setTimeout(() => {
      document
        .getElementById("gear-rental-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const handleOpenSaved = () => {
    setActiveTab("today");
    setTimeout(() => {
      document
        .getElementById("saved-places-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  return (
    <div className="min-h-dvh pb-28">
      <TopBar
        themePref={themePref}
        resolvedTheme={resolvedTheme}
        onCycleTheme={handleCycleTheme}
        localTimeStr={astronomy.localTimeStr}
        isOffline={isOffline}
        savedCount={savedIds.length}
        onOpenSaved={handleOpenSaved}
        activeSeason={activeSeason}
        detectedSeason={detectedSeason}
        onSelectSeason={(s) => setSelectedSeason(s === detectedSeason ? null : s)}
      />

      <main className="mx-auto max-w-lg px-4 pt-2 pb-6">
        {activeTab === "today" && (
          <TodayTab
            weather={liveWeather}
            astronomy={astronomy}
            verdict={verdict}
            tonightVerdict={tonightVerdict}
            isDarkForAurora={isDarkForAurora}
            activeSeason={activeSeason}
            detectedSeason={detectedSeason}
            onSelectSeason={(s) =>
              setSelectedSeason(s === detectedSeason ? null : s)
            }
            isRefreshing={isRefreshing}
            onRefreshLive={() => void fetchLiveFeeds()}
            onOpenTab={handleChangeTab}
            onOpenExplore={handleOpenExplore}
            onOpenGuide={handleOpenGuide}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
          />
        )}

        {activeTab === "aurora" && (
          <AuroraHubTab
            subTab={auroraSubTab}
            onChangeSubTab={(sub) => {
              setAuroraSubTab(sub);
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            verdict={verdict}
            tonightVerdict={tonightVerdict}
            weather={activeWeather}
            aurora={activeAurora}
            astronomy={astronomy}
            activeSeason={activeSeason}
            dataMode={dataMode}
            isRefreshing={isRefreshing}
            lastSyncedAt={lastSyncedAt}
            onRefreshLive={() => void fetchLiveFeeds()}
            onSelectDataMode={setDataMode}
          />
        )}

        {activeTab === "explore" && (
          <ExploreTab
            subTab={exploreSubTab}
            onChangeSubTab={setExploreSubTab}
            activeSeason={activeSeason}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onOpenGearGuide={handleOpenGearGuide}
          />
        )}

        {activeTab === "nature" && <NatureTab activeSeason={activeSeason} />}

        {activeTab === "guide" && (
          <GuideTab
            subTab={guideSubTab}
            onChangeSubTab={setGuideSubTab}
            activeSeason={activeSeason}
            onSelectSeason={(s) => setSelectedSeason(s)}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        auroraGo={isDarkForAurora && verdict.tone === "go"}
      />
    </div>
  );
}
