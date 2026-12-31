import { useEffect, useState } from "react";
import { Bell, Camera, Compass, MapPin } from "lucide-react";
import {
  AuroraCurtainIcon,
  type AbiskoIconComponent,
} from "@/components/icons/AbiskoIcons";
import type {
  AstronomyData,
  AuroraSnapshot,
  AuroraSubTabId,
  DataMode,
  SeasonId,
  VerdictResult,
  WeatherSnapshot,
} from "@/lib/types";
import { getActivePushSubscription } from "@/lib/pushAlerts";
import { NowTab } from "@/components/now/NowTab";
import { AuroraAlertModal } from "@/components/now/AuroraAlertCard";
import { SpotsTab } from "@/components/spots/SpotsTab";
import { CameraTab } from "@/components/camera/CameraTab";
import { SkyTab } from "@/components/sky/SkyTab";

const ALERT_PROMPT_STORAGE_KEY = "explore-abisko-aurora-alert-prompt-v1";

interface AuroraHubTabProps {
  subTab: AuroraSubTabId;
  onChangeSubTab: (sub: AuroraSubTabId) => void;
  verdict: VerdictResult;
  tonightVerdict: VerdictResult;
  weather: WeatherSnapshot;
  aurora: AuroraSnapshot;
  astronomy: AstronomyData;
  activeSeason: SeasonId;
  dataMode: DataMode;
  isRefreshing: boolean;
  lastSyncedAt: string | null;
  onRefreshLive: () => void;
  onSelectDataMode: (mode: DataMode) => void;
}

const SUB_TABS: {
  id: AuroraSubTabId;
  label: string;
  Icon: AbiskoIconComponent;
}[] = [
  { id: "now", label: "Forecast", Icon: AuroraCurtainIcon },
  { id: "spots", label: "Spots", Icon: MapPin },
  { id: "camera", label: "Photo", Icon: Camera },
  { id: "sky", label: "Sky", Icon: Compass },
];

export function AuroraHubTab({
  subTab,
  onChangeSubTab,
  verdict,
  tonightVerdict,
  weather,
  aurora,
  astronomy,
  activeSeason,
  dataMode,
  isRefreshing,
  lastSyncedAt,
  onRefreshLive,
  onSelectDataMode,
}: AuroraHubTabProps) {
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);
  const [alertsActive, setAlertsActive] = useState(false);

  // Check subscription & gently show the Strong Aurora Alerts popup once when opening the Aurora page
  useEffect(() => {
    let cancelled = false;
    let promptTimer: ReturnType<typeof setTimeout> | null = null;

    void getActivePushSubscription().then((sub) => {
      if (cancelled) return;
      const subscribed = Boolean(sub);
      setAlertsActive(subscribed);

      if (!subscribed) {
        let alreadyPrompted = false;
        try {
          alreadyPrompted =
            localStorage.getItem(ALERT_PROMPT_STORAGE_KEY) === "1";
        } catch {
          // Ignore storage restrictions
        }

        if (!alreadyPrompted) {
          promptTimer = setTimeout(() => {
            if (!cancelled) setAlertsModalOpen(true);
          }, 380);
        }
      }
    });

    return () => {
      cancelled = true;
      if (promptTimer) clearTimeout(promptTimer);
    };
  }, []);

  const handleCloseAlertsModal = () => {
    setAlertsModalOpen(false);
    try {
      localStorage.setItem(ALERT_PROMPT_STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <div className="space-y-4">
      <div className="surface-card flex items-center gap-1.5 p-1.5">
        <div
          className="grid flex-1 grid-cols-4 gap-1"
          role="tablist"
          aria-label="Aurora sections"
        >
          {SUB_TABS.map(({ id, label, Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                id={`aurora-subtab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeSubTab(id)}
                className="flex flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[10.5px] font-bold transition-all sm:flex-row sm:gap-1.5 sm:py-2.5 sm:text-xs"
                style={{
                  background: active ? "var(--accent-go-soft)" : "transparent",
                  color: active ? "var(--accent-go)" : "var(--text-secondary)",
                  boxShadow: active
                    ? "inset 0 0 0 1px rgba(74, 222, 128, 0.28)"
                    : undefined,
                }}
              >
                <Icon strokeWidth={2} className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Dedicated Strong Aurora Alerts Bell Button (rings when aurora is active!) */}
        {(() => {
          const ai = aurora.abiskoCameraAi;
          const cameraSeesAurora = Boolean(
            ai &&
              ai.ageMinutes <= 30 &&
              ai.duskDawn < 40 &&
              ai.auroraTotalPct >= 40
          );
          const isAuroraLive = verdict.tone === "go" || cameraSeesAurora;
          return (
            <button
              type="button"
              id="aurora-alerts-bell-btn"
              onClick={() => setAlertsModalOpen(true)}
              title={
                isAuroraLive
                  ? "Aurora active now! Tap for Strong Aurora Alerts"
                  : alertsActive
                    ? "Strong Aurora Alerts: ON — tap to manage"
                    : "Set up Strong Aurora lock-screen alerts"
              }
              aria-label={
                isAuroraLive
                  ? "Aurora active now — Strong Aurora Alerts"
                  : "Strong Aurora Alerts"
              }
              className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition-all active:scale-95 ${
                isAuroraLive
                  ? "animate-aurora-bell-halo border-emerald-400/70 bg-emerald-500/20"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
              }`}
              style={{
                color:
                  isAuroraLive || alertsActive
                    ? "var(--accent-go)"
                    : "var(--text-secondary)",
              }}
            >
              <Bell
                strokeWidth={isAuroraLive ? 2.3 : 2}
                className={`h-4 w-4 ${isAuroraLive ? "animate-bell-ring" : ""}`}
              />
              {(isAuroraLive || alertsActive) && (
                <span
                  className={`absolute top-2 right-2 h-2 w-2 rounded-full bg-emerald-400 ${
                    isAuroraLive ? "animate-ping" : ""
                  }`}
                  style={{ boxShadow: "0 0 6px #34D399" }}
                  aria-hidden="true"
                />
              )}
              {isAuroraLive && (
                <span
                  className="absolute top-2 right-2 h-2 w-2 rounded-full bg-emerald-300"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })()}
      </div>

      {subTab === "now" && (
        <NowTab
          verdict={verdict}
          tonightVerdict={tonightVerdict}
          weather={weather}
          aurora={aurora}
          astronomy={astronomy}
          activeSeason={activeSeason}
          dataMode={dataMode}
          isRefreshing={isRefreshing}
          lastSyncedAt={lastSyncedAt}
          onRefreshLive={onRefreshLive}
          onSelectDataMode={onSelectDataMode}
          onOpenSpots={() => onChangeSubTab("spots")}
        />
      )}

      {subTab === "spots" && <SpotsTab weather={weather} aurora={aurora} />}

      {subTab === "camera" && <CameraTab />}

      {subTab === "sky" && <SkyTab astronomy={astronomy} weather={weather} />}

      <AuroraAlertModal
        open={alertsModalOpen}
        onClose={handleCloseAlertsModal}
        onSubscriptionChange={setAlertsActive}
      />
    </div>
  );
}
