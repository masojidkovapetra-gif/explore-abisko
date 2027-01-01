import {
  AuroraCurtainIcon,
  FjallMapIcon,
  KungsledenGateIcon,
  LapportenIcon,
  ReindeerNatureIcon,
} from "@/components/icons/AbiskoIcons";
import type { MainTabId } from "@/lib/types";

interface BottomNavProps {
  activeTab: MainTabId;
  onChangeTab: (tab: MainTabId) => void;
  auroraGo?: boolean;
}

const TABS: {
  id: MainTabId;
  label: string;
  Icon: typeof LapportenIcon;
}[] = [
  { id: "today", label: "Today", Icon: LapportenIcon },
  { id: "aurora", label: "Aurora", Icon: AuroraCurtainIcon },
  { id: "explore", label: "Explore", Icon: KungsledenGateIcon },
  { id: "map", label: "Map", Icon: FjallMapIcon },
  { id: "nature", label: "Nature", Icon: ReindeerNatureIcon },
];

export function BottomNav({
  activeTab,
  onChangeTab,
  auroraGo = false,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:max-w-xl lg:pb-4"
    >
      <div className="glass-bar grid grid-cols-5 gap-1 rounded-[24px] p-1.5 lg:shadow-2xl">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              id={`nav-tab-${id}`}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={isActive ? "page" : undefined}
              className="relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 py-2 text-[10.5px] font-semibold transition-all hover:opacity-90 lg:flex-row lg:gap-2 lg:py-2.5 lg:text-xs"
              style={{
                background: isActive ? "var(--bg-surface-elevated)" : "transparent",
                color: isActive ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              <div className="relative">
                <Icon
                  strokeWidth={isActive ? 2 : 1.7}
                  className="h-5 w-5"
                  style={{
                    color:
                      isActive && id === "aurora"
                        ? "var(--accent-go)"
                        : isActive
                          ? "var(--season-primary)"
                          : "currentColor",
                  }}
                />
                {id === "aurora" && auroraGo && !isActive && (
                  <span
                    className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full"
                    style={{ background: "var(--accent-go)" }}
                    aria-hidden="true"
                  />
                )}
              </div>
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
