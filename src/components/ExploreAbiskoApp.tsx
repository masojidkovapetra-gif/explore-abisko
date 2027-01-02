import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type {
  AuroraSnapshot,
  AuroraSubTabId,
  DataMode,
  ExploreSubTabId,
  MainTabId,
  SeasonId,
  ThemePreference,
  WeatherSnapshot,
} from "@/lib/types";
import type { NatureTopicId } from "@/data/natureDeepDive";
import { DEMO_SCENARIOS } from "@/data/demoScenarios";
import { computeAbiskoAstronomy } from "@/lib/astronomy";
import { fetchAuroraLive, fetchWeatherLive } from "@/lib/liveFeeds";
import { evaluateVerdict } from "@/lib/verdict";
import { detectSeasonForDate } from "@/lib/seasons";
import { loadSavedIds, saveIds } from "@/lib/bookmarks";
import { loadAppPrefs, saveAppPrefs, type AppPrefs } from "@/lib/appPrefs";
import { TopBar } from "./layout/TopBar";
import { BottomNav } from "./layout/BottomNav";
import { TodayTab } from "./today/TodayTab";
import { AuroraHubTab } from "./aurora/AuroraHubTab";
import { ExploreTab } from "./explore/ExploreTab";
import { NatureTab } from "./nature/NatureTab";
import { ExploreValleyMap } from "./map/ExploreValleyMap";
import { SettingsModal } from "./common/SettingsModal";
import { AuroraAlertModal } from "./now/AuroraAlertCard";

interface NavView {
  tab: MainTabId;
  auroraSub: AuroraSubTabId;
  exploreSub: ExploreSubTabId;
  natureTopic: NatureTopicId;
  kungsledenGuide?: boolean;
  kungsledenStageId?: string | null;
}

interface HistoryPayload {
  exploreAbiskoNav: true;
  depth: number;
  view: NavView;
  stack: NavView[];
}

const INITIAL_NAV: NavView = {
  tab: "today",
  auroraSub: "now",
  exploreSub: "hikes",
  natureTopic: "rules",
  kungsledenGuide: false,
  kungsledenStageId: null,
};

function isSameNav(a: NavView, b: NavView): boolean {
  if (a.tab !== b.tab) return false;
  if (a.tab === "aurora") return a.auroraSub === b.auroraSub;
  if (a.tab === "explore") {
    return (
      a.exploreSub === b.exploreSub &&
      Boolean(a.kungsledenGuide) === Boolean(b.kungsledenGuide) &&
      (a.kungsledenStageId ?? null) === (b.kungsledenStageId ?? null)
    );
  }
  if (a.tab === "nature") return a.natureTopic === b.natureTopic;
  return true;
}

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
    if (val === "auto" || val === "light" || val === "dark" || val === "red-night") {
      return val;
    }
  } catch {
    // Ignore storage errors
  }
  return "auto";
}

function resolveInitialNav(): NavView {
  if (typeof window !== "undefined") {
    try {
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      if (
        tabParam === "today" ||
        tabParam === "aurora" ||
        tabParam === "explore" ||
        tabParam === "map" ||
        tabParam === "nature"
      ) {
        return { ...INITIAL_NAV, tab: tabParam };
      }
      const savedStart = loadAppPrefs().defaultTab;
      if (savedStart && savedStart !== "today") {
        return { ...INITIAL_NAV, tab: savedStart };
      }
    } catch {
      // Ignore URL parse errors
    }
  }
  return INITIAL_NAV;
}

export function ExploreAbiskoApp() {
  const [navView, setNavView] = useState<NavView>(() => resolveInitialNav());
  const navViewRef = useRef<NavView>(navView);
  const navStackRef = useRef<NavView[]>([]);
  const browserDepthRef = useRef<number>(0);

  const activeTab = navView.tab;
  const auroraSubTab = navView.auroraSub;
  const exploreSubTab = navView.exploreSub;
  const natureTopic = navView.natureTopic;
  const [selectedMapPinId, setSelectedMapPinId] = useState<string>("map-kungsleden");
  const [focusExploreItemId, setFocusExploreItemId] = useState<string | null>(null);

  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    loadThemePref()
  );
  const [appPrefs, setAppPrefs] = useState<AppPrefs>(() => loadAppPrefs());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsFocusSection, setSettingsFocusSection] = useState<"alerts" | null>(null);
  const [alertsFromSettingsOpen, setAlertsFromSettingsOpen] = useState(false);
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

  const prefersDark =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-color-scheme: dark)")?.matches);

  const resolvedTheme: "nordic-day" | "arctic-night" | "red-night" =
    activeTab === "aurora"
      ? themePref === "red-night"
        ? "red-night"
        : "arctic-night"
      : themePref === "red-night"
        ? "red-night"
        : themePref === "dark" || (themePref === "auto" && prefersDark)
          ? "arctic-night"
          : "nordic-day";

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-season", activeSeason);
    root.setAttribute("data-theme", resolvedTheme);
    document.body.style.removeProperty("background-color");
    document.body.style.removeProperty("color");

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

  const handleSelectTheme = useCallback((next: ThemePreference) => {
    setThemePref(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleUpdateAppPrefs = useCallback((patch: Partial<AppPrefs>) => {
    setAppPrefs((prev) => {
      const next: AppPrefs = { ...prev, ...patch };
      saveAppPrefs(next);
      return next;
    });
  }, []);

  const handleOpenSettings = useCallback((section: "alerts" | null = null) => {
    setSettingsFocusSection(section);
    setSettingsOpen(true);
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

  const handleClearSaved = useCallback(() => {
    setSavedIds([]);
    saveIds([]);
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

  // Projected upcoming dark-sky verdict ONLY when darkness will actually arrive tonight
  const tonightVerdict = useMemo(() => {
    if (
      astronomy.isDarkEnough ||
      ignoreDaylight ||
      !astronomy.hasDarkNightTonight
    ) {
      return verdict;
    }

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
    astronomy.hasDarkNightTonight &&
    activeSeason !== "summer" &&
    !astronomy.isMidnightSun;

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const hadTabParam = url.searchParams.has("tab");
      if (hadTabParam) {
        url.searchParams.delete("tab");
      }
      const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
      const rootPayload: HistoryPayload = {
        exploreAbiskoNav: true,
        depth: 0,
        view: INITIAL_NAV,
        stack: [],
      };
      window.history.replaceState(rootPayload, "", hadTabParam ? cleanUrl : undefined);
    } catch {
      // Ignore History API restrictions
    }

    const onPopState = (event: PopStateEvent) => {
      const state = event.state as Partial<HistoryPayload> | null;
      if (state && state.exploreAbiskoNav && state.view) {
        const nextView = state.view;
        const nextStack = Array.isArray(state.stack) ? state.stack : [];
        const nextDepth = typeof state.depth === "number" ? state.depth : 0;
        navViewRef.current = nextView;
        navStackRef.current = nextStack;
        browserDepthRef.current = nextDepth;
        setNavView(nextView);
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        navViewRef.current = INITIAL_NAV;
        navStackRef.current = [];
        browserDepthRef.current = 0;
        setNavView(INITIAL_NAV);
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateTo = useCallback(
    (patch: Partial<NavView>, scrollTop = true) => {
      const prev = navViewRef.current;
      const next: NavView = { ...prev, ...patch };
      if (!isSameNav(prev, next)) {
        const nextStack = [...navStackRef.current.slice(-39), prev];
        const nextDepth = browserDepthRef.current + 1;
        navViewRef.current = next;
        navStackRef.current = nextStack;
        browserDepthRef.current = nextDepth;
        setNavView(next);
        try {
          const payload: HistoryPayload = {
            exploreAbiskoNav: true,
            depth: nextDepth,
            view: next,
            stack: nextStack,
          };
          window.history.pushState(payload, "");
        } catch {
          // Ignore History API restrictions
        }
      }
      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    []
  );

  const handleGoBack = useCallback(() => {
    const cur = navViewRef.current;
    if (browserDepthRef.current > 0) {
      if (cur.tab === "explore" && focusExploreItemId) {
        setFocusExploreItemId(null);
      }
      window.history.back();
      return;
    }
    if (cur.tab === "explore" && cur.kungsledenStageId) {
      navigateTo({ kungsledenStageId: null }, true);
      return;
    }
    if (cur.tab === "explore" && cur.kungsledenGuide) {
      navigateTo({ kungsledenGuide: false, kungsledenStageId: null }, true);
      return;
    }
    setFocusExploreItemId(null);
    navigateTo({ tab: "today", kungsledenGuide: false, kungsledenStageId: null }, true);
  }, [navigateTo, focusExploreItemId]);

  const handleChangeTab = (tab: MainTabId) => {
    setFocusExploreItemId(null);
    navigateTo({ tab, kungsledenGuide: false, kungsledenStageId: null }, true);
  };

  const handleOpenExplore = (sub: ExploreSubTabId, itemId?: string) => {
    setFocusExploreItemId(itemId ?? null);
    navigateTo(
      { tab: "explore", exploreSub: sub, kungsledenGuide: false, kungsledenStageId: null },
      !itemId
    );
  };

  const handleLocateOnMap = (pinId?: string) => {
    if (pinId) setSelectedMapPinId(pinId);
    navigateTo({ tab: "map" }, true);
  };

  const handleOpenGearGuide = () => {
    setFocusExploreItemId(null);
    navigateTo({ tab: "explore", exploreSub: "seasons" }, false);
    setTimeout(() => {
      document
        .getElementById("gear-rental-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const handleOpenSaved = () => {
    navigateTo({ tab: "today" }, false);
    setTimeout(() => {
      document
        .getElementById("saved-places-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleOpenLiveCam = useCallback(() => {
    setFocusExploreItemId(null);
    navigateTo({ tab: "aurora", auroraSub: "now" }, false);
    setTimeout(() => {
      const el = document.getElementById("lights-over-lapland-webcam");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        el.classList.remove("target-focus-flash");
        void el.offsetWidth;
        el.classList.add("target-focus-flash");
      }
    }, 120);
  }, [navigateTo]);

  const handleOpenNatureTopic = useCallback(
    (topic: NatureTopicId) => {
      setFocusExploreItemId(null);
      navigateTo({ tab: "nature", natureTopic: topic }, true);
    },
    [navigateTo]
  );

  const isMapTab = activeTab === "map";

  return (
    <div className={isMapTab ? "min-h-dvh pb-20" : "min-h-dvh pb-28"}>
      <TopBar
        activeTab={activeTab}
        onGoHome={handleGoBack}
        onOpenSettings={() => handleOpenSettings(null)}
        localTimeStr={astronomy.localTimeStr}
        isOffline={isOffline}
        savedCount={savedIds.length}
        onOpenSaved={handleOpenSaved}
        activeSeason={activeSeason}
        detectedSeason={detectedSeason}
        onSelectSeason={(s) => setSelectedSeason(s === detectedSeason ? null : s)}
      />

      <main
        className={
          isMapTab
            ? "mx-auto w-full px-0 pt-0 pb-0"
            : "mx-auto max-w-lg px-4 pt-2 pb-6 md:max-w-3xl md:px-6 lg:max-w-5xl"
        }
      >

        {activeTab === "today" && (
          <TodayTab
            weather={liveWeather}
            aurora={liveAurora}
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
            onOpenLiveCam={handleOpenLiveCam}
            onOpenExplore={handleOpenExplore}
            onOpenNatureTopic={handleOpenNatureTopic}
            onLocateOnMap={handleLocateOnMap}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            tempUnit={appPrefs.tempUnit}
            windUnit={appPrefs.windUnit}
          />
        )}

        {activeTab === "aurora" && (
          <AuroraHubTab
            subTab={auroraSubTab}
            onChangeSubTab={(sub) => navigateTo({ auroraSub: sub }, true)}
            verdict={verdict}
            tonightVerdict={tonightVerdict}
            weather={activeWeather}
            aurora={activeAurora}
            astronomy={astronomy}
            activeSeason={activeSeason}
            dataMode={dataMode}
            isRefreshing={isRefreshing}
            lastSyncedAt={lastSyncedAt}
            tempUnit={appPrefs.tempUnit}
            windUnit={appPrefs.windUnit}
            onRefreshLive={() => void fetchLiveFeeds()}
            onSelectDataMode={setDataMode}
            onOpenAlertSettings={() => handleOpenSettings("alerts")}
          />
        )}

        {activeTab === "explore" && (
          <ExploreTab
            subTab={exploreSubTab}
            onChangeSubTab={(sub) => {
              setFocusExploreItemId(null);
              navigateTo(
                { exploreSub: sub, kungsledenGuide: false, kungsledenStageId: null },
                false
              );
            }}
            activeSeason={activeSeason}
            onSelectSeason={(s) => setSelectedSeason(s)}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onOpenGearGuide={handleOpenGearGuide}
            onLocateOnMap={handleLocateOnMap}
            focusItemId={focusExploreItemId}
            onClearFocus={() => setFocusExploreItemId(null)}
            showKungsledenGuide={Boolean(navView.kungsledenGuide)}
            onSetKungsledenGuide={(open) =>
              navigateTo(
                { kungsledenGuide: open, ...(open ? {} : { kungsledenStageId: null }) },
                true
              )
            }
            kungsledenStageId={navView.kungsledenStageId ?? null}
            onSetKungsledenStageId={(stageId) =>
              navigateTo({ kungsledenStageId: stageId }, true)
            }
          />
        )}

        {activeTab === "map" && (
          <ExploreValleyMap
            selectedPinId={selectedMapPinId}
            onSelectPin={setSelectedMapPinId}
            onOpenInApp={(link) => {
              if (link.kind === "explore") {
                handleOpenExplore(link.sub, link.itemId);
                window.scrollTo({ top: 0, behavior: "auto" });
              } else if (link.kind === "aurora") {
                navigateTo({ tab: "aurora", auroraSub: link.sub }, true);
              } else if (link.kind === "nature") {
                handleOpenNatureTopic(link.topic);
              }
            }}
            defaultLayer="all"
            fullBleed
            activeSeason={activeSeason}
          />
        )}

        {activeTab === "nature" && (
          <NatureTab
            activeSeason={activeSeason}
            topic={natureTopic}
            onChangeTopic={(t) => navigateTo({ natureTopic: t }, false)}
            onSelectSeason={(s) => setSelectedSeason(s)}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        auroraGo={isDarkForAurora && verdict.tone === "go"}
      />

      <SettingsModal
        open={settingsOpen}
        focusSection={settingsFocusSection}
        onClose={() => {
          setSettingsOpen(false);
          setSettingsFocusSection(null);
        }}
        themePref={themePref}
        onSelectTheme={handleSelectTheme}
        appPrefs={appPrefs}
        onUpdateAppPrefs={handleUpdateAppPrefs}
        onOpenAuroraAlerts={() => setAlertsFromSettingsOpen(true)}
        onRefreshLive={() => void fetchLiveFeeds()}
        isRefreshing={isRefreshing}
        savedCount={savedIds.length}
        onClearSaved={handleClearSaved}
      />

      <AuroraAlertModal
        open={alertsFromSettingsOpen}
        onClose={() => setAlertsFromSettingsOpen(false)}
      />
    </div>
  );
}
