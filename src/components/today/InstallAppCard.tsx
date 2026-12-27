import { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";
import { isIosDevice, isStandalonePwa } from "@/lib/pushAlerts";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallAppCard() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandalonePwa());
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (isStandalonePwa()) return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  // Hide completely once already installed as a home-screen app
  if (installed) return null;

  const isIos = isIosDevice();

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowGuide((v) => !v);
  };

  return (
    <section
      id="install-app-card"
      aria-label="Install Explore Abisko app"
      className="surface-card overflow-hidden p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
            style={{
              background: "var(--season-primary-soft)",
              color: "var(--season-primary)",
            }}
          >
            <Smartphone strokeWidth={1.85} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Install Explore Abisko
            </h2>
            <p className="text-[11.5px] leading-snug text-[var(--text-secondary)]">
              Add to your home screen for offline trails &amp; lock-screen Aurora alerts.
            </p>
          </div>
        </div>

        <button
          type="button"
          id="install-app-btn"
          onClick={() => void handleInstallClick()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-transform active:scale-95"
          style={{
            background: "var(--season-primary)",
            color: "var(--season-ink)",
          }}
        >
          <Download strokeWidth={2} className="h-3.5 w-3.5" />
          <span>{deferredPrompt ? "Install" : "How to Save"}</span>
        </button>
      </div>

      {showGuide && (
        <div className="mt-3 flex items-start justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="space-y-1">
            {isIos ? (
              <>
                <p className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  <Share strokeWidth={1.9} className="h-3.5 w-3.5 text-[var(--season-primary)]" />
                  <span>Install on iPhone / iPad (Safari):</span>
                </p>
                <p>
                  1. Tap the <strong>Share</strong> button at the bottom of Safari.
                </p>
                <p>
                  2. Scroll down and tap <strong>Add to Home Screen</strong> → <strong>Add</strong>.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold text-[var(--text-primary)]">
                  Install on Android or Computer:
                </p>
                <p>
                  • <strong>Android (Chrome):</strong> Tap the menu (<strong>⋮</strong>) → <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
                <p>
                  • <strong>iPhone (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
                </p>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label="Close install instructions"
            onClick={() => setShowGuide(false)}
            className="shrink-0 rounded-full p-1 text-[var(--text-muted)]"
          >
            <X strokeWidth={2} className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
