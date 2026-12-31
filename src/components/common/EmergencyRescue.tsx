import { useState } from "react";
import {
  Check,
  Copy,
  MapPin,
  PhoneCall,
  ShieldAlert,
  X,
} from "lucide-react";

const ABISKO_REF_COORDS = "68.3586° N, 18.7837° E (STF Abisko)";

function EmergencyModal({ onClose }: { onClose: () => void }) {
  const [coords, setCoords] = useState<string | null>(null);
  const [locStatus, setLocStatus] = useState<"idle" | "loading" | "error">("idle");
  const [copied, setCopied] = useState(false);

  const handleGetGps = () => {
    if (!navigator.geolocation) {
      setLocStatus("error");
      return;
    }
    setLocStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        setCoords(`${lat}° N, ${lng}° E`);
        setLocStatus("idle");
      },
      () => {
        setLocStatus("error");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable — user can still read coordinates clearly
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/68 p-3 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Emergency and Mountain Rescue"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-md overflow-hidden rounded-[24px] p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <ShieldAlert strokeWidth={2.2} className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg leading-tight font-bold text-[var(--text-primary)]">
                Emergency &amp; Mountain Rescue
              </h2>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Sweden · Fjällräddningen · Works offline
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close emergency dialog"
            onClick={onClose}
            className="rounded-full bg-[var(--bg-surface-subtle)] p-2 text-[var(--text-secondary)]"
          >
            <X strokeWidth={2} className="h-4 w-4" />
          </button>
        </div>

        {/* Primary 1-Tap 112 Call Button */}
        <a
          href="tel:112"
          className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-red-600 px-4 py-3.5 text-center text-[15px] font-extrabold text-white shadow-md transition-transform active:scale-[0.98]"
        >
          <PhoneCall strokeWidth={2.3} className="h-5 w-5" />
          <span>Call 112 — Emergency</span>
        </a>
        <p className="mt-1.5 text-center text-[11px] leading-snug text-[var(--text-secondary)]">
          Police · Ambulance · Fire · <strong>Mountain Rescue (Fjällräddningen)</strong>
        </p>

        {/* Secondary 1177 Medical Advice */}
        <a
          href="tel:1177"
          className="mt-3 flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-3 text-xs transition-transform active:scale-[0.99]"
        >
          <div className="min-w-0">
            <p className="font-bold text-[var(--text-primary)]">
              Call 1177 — Medical Advice
            </p>
            <p className="text-[10.5px] text-[var(--text-muted)]">
              24/7 Swedish healthcare line (non-emergency)
            </p>
          </div>
          <PhoneCall strokeWidth={2} className="h-4 w-4 shrink-0 text-[var(--season-primary)]" />
        </a>

        {/* GPS Location Helper for reading coordinates to 112 */}
        <div className="mt-3 space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
              <MapPin strokeWidth={2} className="h-3.5 w-3.5 text-[var(--season-primary)]" />
              <span>Your GPS coordinates</span>
            </span>
            <button
              type="button"
              onClick={handleGetGps}
              disabled={locStatus === "loading"}
              className="rounded-full bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--season-primary)] ring-1 ring-[var(--border-subtle)] active:scale-95 disabled:opacity-60"
            >
              {locStatus === "loading" ? "Locating…" : coords ? "Refresh" : "Find my GPS"}
            </button>
          </div>

          {coords ? (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-solid)] px-3 py-2">
              <span className="mono-num text-[12px] font-bold text-[var(--text-primary)]">
                {coords}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(coords)}
                className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-bold text-[var(--season-primary)]"
              >
                {copied ? (
                  <>
                    <Check strokeWidth={2.2} className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy strokeWidth={2} className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <p className="text-[10.5px] leading-snug text-[var(--text-muted)]">
              {locStatus === "error"
                ? `GPS unavailable. Valley ref: ${ABISKO_REF_COORDS}`
                : `Tap “Find my GPS” to read your exact position to 112. Ref: ${ABISKO_REF_COORDS}`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Always-visible vibrant SOS / 112 pill for the top bar on every screen */
export function EmergencyTopPill() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        id="topbar-sos-btn"
        onClick={() => setOpen(true)}
        aria-label="Emergency and Mountain Rescue (112)"
        title="Emergency & Mountain Rescue (112)"
        className="mono-num inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-black tracking-wide text-white shadow-md ring-2 ring-amber-300/80 transition-transform active:scale-95"
        style={{
          background: "linear-gradient(135deg, #ef4444 0%, #dc2626 55%, #be123c 100%)",
          boxShadow: "0 4px 14px -2px rgba(220, 38, 38, 0.55)",
        }}
      >
        <PhoneCall strokeWidth={2.5} className="h-3.5 w-3.5 text-amber-200" />
        <span>SOS 112</span>
      </button>
      {open && <EmergencyModal onClose={() => setOpen(false)} />}
    </>
  );
}

/** Vivid, colorful, unmistakable Emergency & Mountain Rescue card for Today and Good to Know */
export function EmergencyRescueCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="flex items-center justify-between gap-3 rounded-[22px] px-4 py-3.5 text-white shadow-lg ring-1 ring-white/25"
        style={{
          background: "linear-gradient(135deg, #ef4444 0%, #dc2626 52%, #b91c1c 100%)",
          boxShadow: "0 10px 26px -8px rgba(220, 38, 38, 0.55)",
        }}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-amber-200 ring-1 ring-white/30">
            <ShieldAlert strokeWidth={2.3} className="h-5.5 w-5.5" />
          </span>
          <div className="min-w-0">
            <p className="mono-num text-[9.5px] font-black uppercase tracking-[0.14em] text-amber-200">
              SOS · Works offline
            </p>
            <p className="truncate text-[14px] leading-tight font-black text-white">
              Emergency &amp; Mountain Rescue
            </p>
            <p className="truncate text-[11px] font-medium text-white/90">
              Medical 1177 · GPS coordinates helper
            </p>
          </div>
        </button>

        <a
          href="tel:112"
          className="mono-num inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-amber-300 px-3.5 py-2.5 text-[13px] font-black text-red-950 shadow-sm transition-transform active:scale-95"
        >
          <PhoneCall strokeWidth={2.5} className="h-4 w-4" />
          <span>112</span>
        </a>
      </div>
      {open && <EmergencyModal onClose={() => setOpen(false)} />}
    </>
  );
}
