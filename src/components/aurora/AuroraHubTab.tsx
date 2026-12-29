import { Camera, Compass, MapPin } from "lucide-react";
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
import { NowTab } from "@/components/now/NowTab";
import { SpotsTab } from "@/components/spots/SpotsTab";
import { CameraTab } from "@/components/camera/CameraTab";
import { SkyTab } from "@/components/sky/SkyTab";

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
  return (
    <div className="space-y-4">
      <div className="surface-card p-1.5">
        <div className="grid grid-cols-4 gap-1" role="tablist" aria-label="Aurora sections">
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
                className="flex items-center justify-center gap-1 rounded-2xl px-1.5 py-2.5 text-[11px] font-bold transition-all"
                style={{
                  background: active
                    ? "var(--accent-go-soft)"
                    : "transparent",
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
    </div>
  );
}
