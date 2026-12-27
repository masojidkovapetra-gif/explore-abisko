import { useEffect, useState } from "react";
import { Bell, BellOff, Check, Loader2, Send, Share, Sparkles } from "lucide-react";
import {
  getActivePushSubscription,
  getPushSupportState,
  sendTestStrongAuroraAlert,
  subscribeStrongAuroraAlerts,
  unsubscribeStrongAuroraAlerts,
  type PushSupportState,
} from "@/lib/pushAlerts";

export function AuroraAlertCard() {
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
    void getActivePushSubscription().then((sub) => {
      setIsSubscribed(Boolean(sub));
    });
  }, []);

  const handleToggle = async () => {
    setFeedback(null);
    setIsBusy(true);
    try {
      if (isSubscribed) {
        await unsubscribeStrongAuroraAlerts();
        setIsSubscribed(false);
        setFeedback({
          text: "Strong Aurora alerts paused on this device.",
          tone: "ok",
        });
      } else {
        await subscribeStrongAuroraAlerts();
        setIsSubscribed(true);
        setSupport("supported");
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
    <section
      id="strong-aurora-alerts-card"
      aria-label="Strong Aurora lock-screen alerts"
      className="surface-card space-y-3 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
            style={{
              background: isSubscribed
                ? "var(--accent-go-soft)"
                : "var(--season-primary-soft)",
              color: isSubscribed
                ? "var(--accent-go)"
                : "var(--season-primary)",
            }}
          >
            {isSubscribed ? (
              <Bell strokeWidth={1.9} className="h-5 w-5" />
            ) : (
              <Sparkles strokeWidth={1.9} className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Strong Aurora Alerts
              </h2>
              {isSubscribed && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                  style={{
                    background: "var(--accent-go-soft)",
                    color: "var(--accent-go)",
                  }}
                >
                  <Check strokeWidth={2.5} className="h-2.5 w-2.5" />
                  On
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Lock-screen alert only when{" "}
              <strong className="font-semibold text-[var(--text-primary)]">
                strong, bright aurora
              </strong>{" "}
              hits a clear dark sky in Abisko — never faint glow or daytime.
            </p>
          </div>
        </div>
      </div>

      {/* Clear trigger pills */}
      <div className="flex flex-wrap gap-1.5 text-[10.5px] font-medium text-[var(--text-secondary)]">
        <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
          Dark sky only
        </span>
        <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
          Clear Abisko gap
        </span>
        <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
          Strong activity only
        </span>
        <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1">
          Max 1 alert / 2.5h
        </span>
      </div>

      {/* Action area */}
      {support === "ios-needs-install" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <Share
            strokeWidth={1.9}
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--season-primary)]"
          />
          <p>
            <strong className="font-semibold text-[var(--text-primary)]">
              iPhone tip:
            </strong>{" "}
            Tap Safari’s <strong className="text-[var(--text-primary)]">Share</strong>{" "}
            button →{" "}
            <strong className="text-[var(--text-primary)]">Add to Home Screen</strong>,
            then open Explore Abisko from your home screen to turn on lock-screen alerts.
          </p>
        </div>
      ) : support === "denied" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <BellOff
            strokeWidth={1.9}
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-stop)]"
          />
          <p>
            Notifications are blocked in your browser settings. Enable notifications
            for this site in settings, then reload to turn on Strong Aurora Alerts.
          </p>
        </div>
      ) : support === "unsupported" ? (
        <p className="rounded-2xl bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs text-[var(--text-muted)]">
          Push alerts aren’t supported in this browser — try Chrome on Android or
          Safari (Add to Home Screen) on iPhone.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            id="aurora-push-toggle-btn"
            onClick={() => void handleToggle()}
            disabled={isBusy}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-transform active:scale-95 disabled:opacity-60"
            style={{
              background: isSubscribed
                ? "var(--bg-surface-elevated)"
                : "var(--accent-go)",
              color: isSubscribed ? "var(--text-primary)" : "#071A17",
              border: isSubscribed
                ? "1px solid var(--border-strong)"
                : "1px solid transparent",
            }}
          >
            {isBusy ? (
              <Loader2 strokeWidth={2} className="h-3.5 w-3.5 animate-spin" />
            ) : isSubscribed ? (
              <BellOff strokeWidth={2} className="h-3.5 w-3.5" />
            ) : (
              <Bell strokeWidth={2} className="h-3.5 w-3.5" />
            )}
            <span>
              {isBusy
                ? "Updating…"
                : isSubscribed
                  ? "Turn Off Alerts"
                  : "Notify Me for Strong Aurora"}
            </span>
          </button>

          {isSubscribed && (
            <button
              type="button"
              id="aurora-push-test-btn"
              onClick={() => void handleSendTest()}
              disabled={isTesting}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-transform active:scale-95 disabled:opacity-60"
            >
              {isTesting ? (
                <Loader2 strokeWidth={2} className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send strokeWidth={1.9} className="h-3.5 w-3.5 text-[var(--accent-go)]" />
              )}
              <span>{isTesting ? "Sending…" : "Send Test"}</span>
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
    </section>
  );
}
