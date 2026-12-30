import { useEffect, useState } from "react";
import {
  Bell,
  BellOff,
  Check,
  Loader2,
  Send,
  Share,
  X,
} from "lucide-react";
import {
  getActivePushSubscription,
  getPushSupportState,
  sendTestStrongAuroraAlert,
  subscribeStrongAuroraAlerts,
  unsubscribeStrongAuroraAlerts,
  type PushSupportState,
} from "@/lib/pushAlerts";
import { AuroraCurtainIcon, LapportenIcon } from "@/components/icons/AbiskoIcons";
import { AuroraSubpageBannerGraphic, SamiDuodjiRibbon } from "@/components/today/ArcticGraphics";

interface AuroraAlertModalProps {
  open: boolean;
  onClose: () => void;
  onSubscriptionChange?: (subscribed: boolean) => void;
}

export function AuroraAlertModal({
  open,
  onClose,
  onSubscriptionChange,
}: AuroraAlertModalProps) {
  const [support, setSupport] = useState<PushSupportState>(() =>
    getPushSupportState()
  );
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone: "ok" | "error";
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    void getActivePushSubscription().then((sub) => {
      const active = Boolean(sub);
      setIsSubscribed(active);
      onSubscriptionChange?.(active);
    });
  }, [open, onSubscriptionChange]);

  if (!open) return null;

  const handleToggle = async () => {
    setFeedback(null);
    setIsBusy(true);
    try {
      if (isSubscribed) {
        await unsubscribeStrongAuroraAlerts();
        setIsSubscribed(false);
        onSubscriptionChange?.(false);
        setFeedback({
          text: "Strong Aurora alerts paused on this device.",
          tone: "ok",
        });
      } else {
        await subscribeStrongAuroraAlerts();
        setIsSubscribed(true);
        setSupport("supported");
        onSubscriptionChange?.(true);
        setFeedback({
          text: "Alerts on! We'll buzz you only for strong, bright aurora over a clear dark sky.",
          tone: "ok",
        });
      }
    } catch (err) {
      setSupport(getPushSupportState());
      setFeedback({
        text:
          err instanceof Error
            ? err.message
            : "Could not update alerts right now.",
        tone: "error",
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendTest = async () => {
    setFeedback(null);
    setIsTesting(true);
    try {
      await sendTestStrongAuroraAlert();
      setFeedback({
        text: "Test notification sent! Check your phone notification bar.",
        tone: "ok",
      });
    } catch (err) {
      setFeedback({
        text:
          err instanceof Error
            ? err.message
            : "Could not send test alert right now.",
        tone: "error",
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/68 p-3 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Strong Aurora Alerts"
      onClick={onClose}
    >
      <div
        id="strong-aurora-alerts-modal"
        className="surface-card w-full max-w-md overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Atmospheric Lapporten & Aurora Curtain Header */}
        <div
          className="today-vivid-card relative overflow-hidden px-4 pt-4 pb-4 text-white"
          style={{
            background:
              "linear-gradient(145deg, #061D19 0%, #0C3F35 55%, #132C4A 100%)",
          }}
        >
          <AuroraSubpageBannerGraphic />
          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/18 text-emerald-300 ring-1 ring-emerald-300/35 backdrop-blur-xs">
                {isSubscribed ? (
                  <Bell strokeWidth={2.1} className="h-5 w-5" />
                ) : (
                  <AuroraCurtainIcon strokeWidth={2.1} className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-[18px] leading-tight font-extrabold text-white">
                    Strong Aurora Alerts
                  </h2>
                  {isSubscribed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-300/30">
                      <Check strokeWidth={2.5} className="h-2.5 w-2.5" />
                      On
                    </span>
                  )}
                </div>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-white/80">
                  <LapportenIcon strokeWidth={2} className="h-3 w-3 text-emerald-300" />
                  <span>Abisko, Swedish Lapland</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Aurora Alerts"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/40 text-white/80 ring-1 ring-white/15 hover:text-white"
            >
              <X strokeWidth={2} className="h-4 w-4" />
            </button>
          </div>
        </div>
        <SamiDuodjiRibbon />

        <div className="space-y-3.5 p-4">
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Get a lock-screen buzz{" "}
            <strong className="font-semibold text-[var(--text-primary)]">
              only when strong, bright aurora
            </strong>{" "}
            breaks out under a clear dark sky in Abisko — never for faint glow or
            daylight.
          </p>

          <div className="flex flex-wrap gap-1.5 text-[10.5px] font-semibold text-[var(--text-secondary)]">
            <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
              Dark sky only
            </span>
            <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
              Clear Abisko sky
            </span>
            <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
              Strong aurora only
            </span>
            <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
              Max 1 / 2.5h
            </span>
          </div>

          {support === "ios-needs-install" ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <Share
                strokeWidth={1.9}
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-go)]"
              />
              <p>
                <strong className="font-semibold text-[var(--text-primary)]">
                  iPhone tip:
                </strong>{" "}
                Tap Safari’s{" "}
                <strong className="text-[var(--text-primary)]">Share</strong>{" "}
                button →{" "}
                <strong className="text-[var(--text-primary)]">
                  Add to Home Screen
                </strong>
                , then open Explore Abisko from your home screen to enable alerts.
              </p>
            </div>
          ) : support === "denied" ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <BellOff
                strokeWidth={1.9}
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]"
              />
              <p>
                Notifications are blocked in your browser settings. Enable
                notifications for this site in settings, then reload.
              </p>
            </div>
          ) : support === "unsupported" ? (
            <p className="rounded-2xl bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs text-[var(--text-muted)]">
              Push alerts aren’t supported in this browser — try Chrome on
              Android or Safari (Add to Home Screen) on iPhone.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                id="aurora-push-toggle-btn"
                onClick={() => void handleToggle()}
                disabled={isBusy}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-transform active:scale-95 disabled:opacity-60"
                style={{
                  background: isSubscribed
                    ? "var(--bg-surface-elevated)"
                    : "var(--accent-go)",
                  color: isSubscribed ? "var(--text-primary)" : "#051B14",
                  border: isSubscribed
                    ? "1px solid var(--border-strong)"
                    : "1px solid transparent",
                }}
              >
                {isBusy ? (
                  <Loader2 strokeWidth={2} className="h-4 w-4 animate-spin" />
                ) : isSubscribed ? (
                  <BellOff strokeWidth={2} className="h-4 w-4" />
                ) : (
                  <Bell strokeWidth={2} className="h-4 w-4" />
                )}
                <span>
                  {isBusy
                    ? "Updating…"
                    : isSubscribed
                      ? "Turn Off Alerts"
                      : "Notify Me for Strong Aurora"}
                </span>
              </button>

              {isSubscribed ? (
                <button
                  type="button"
                  id="aurora-push-test-btn"
                  onClick={() => void handleSendTest()}
                  disabled={isTesting}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95 disabled:opacity-60"
                >
                  {isTesting ? (
                    <Loader2 strokeWidth={2} className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send
                      strokeWidth={1.9}
                      className="h-3.5 w-3.5 text-[var(--accent-go)]"
                    />
                  )}
                  <span>{isTesting ? "Sending…" : "Send Test"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Not now
                </button>
              )}
            </div>
          )}

          {feedback && (
            <p
              role="status"
              className="text-xs font-medium"
              style={{
                color:
                  feedback.tone === "error"
                    ? "var(--accent-stop)"
                    : "var(--accent-go)",
              }}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
