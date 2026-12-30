import { useState } from "react";
import { MoonStar } from "lucide-react";
import type { AstronomyData, WeatherSnapshot } from "@/lib/types";
import {
  AuroraCurtainIcon,
  LapportenIcon,
  type AbiskoIconComponent,
} from "@/components/icons/AbiskoIcons";
import {
  AuroraSubpageBannerGraphic,
  SamiDuodjiRibbon,
} from "@/components/today/ArcticGraphics";
import { TonightView } from "./TonightView";
import { AuroraGuide } from "./AuroraGuide";
import { BlueHoleView } from "./BlueHoleView";

type SkySubTab = "tonight" | "aurora" | "blue-hole";

interface SkyTabProps {
  astronomy: AstronomyData;
  weather: WeatherSnapshot;
}

const SUB_TABS: {
  id: SkySubTab;
  label: string;
  icon: AbiskoIconComponent;
}[] = [
  { id: "tonight", label: "Tonight", icon: MoonStar },
  { id: "aurora", label: "Aurora", icon: AuroraCurtainIcon },
  { id: "blue-hole", label: "Blue Hole", icon: LapportenIcon },
];

export function SkyTab({ astronomy, weather }: SkyTabProps) {
  const [subTab, setSubTab] = useState<SkySubTab>("tonight");

  return (
    <div className="space-y-4">
      <section className="surface-card overflow-hidden">
        <div
          className="today-vivid-card relative overflow-hidden px-4 py-4 text-white"
          style={{
            background:
              "linear-gradient(145deg, #101336 0%, #1F2561 54%, #114357 100%)",
          }}
        >
          <AuroraSubpageBannerGraphic />
          <div className="relative flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-400/18 text-indigo-200 ring-1 ring-indigo-300/35 backdrop-blur-xs">
              <LapportenIcon strokeWidth={2} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[21px] leading-tight font-extrabold text-white">
                Lapland Sky &amp; Blue Hole
              </h1>
              <p className="mt-0.5 text-[11.5px] font-medium text-white/82">
                Tonight&apos;s stars, aurora colors &amp; Abisko&apos;s dry microclimate
              </p>
            </div>
          </div>
        </div>
        <SamiDuodjiRibbon />

        {/* Visual Icon Sub-tab Switcher */}
        <div
          role="tablist"
          aria-label="Sky guide sections"
          className="grid grid-cols-3 gap-1.5 p-2.5"
        >
          {SUB_TABS.map(({ id, label, icon: Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                id={`sky-subtab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(id)}
                className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-all active:scale-[0.97]"
                style={{
                  background: active
                    ? "var(--accent-go-soft)"
                    : "var(--bg-surface-subtle)",
                  color: active ? "var(--accent-go)" : "var(--text-secondary)",
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {subTab === "tonight" && <TonightView astronomy={astronomy} />}
      {subTab === "aurora" && <AuroraGuide />}
      {subTab === "blue-hole" && <BlueHoleView weather={weather} />}
    </div>
  );
}
