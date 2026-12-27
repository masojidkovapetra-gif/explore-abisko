import { useMemo, useState } from "react";
import { ExternalLink, Radio, Video } from "lucide-react";

type CamChannel = {
  id: "northwest" | "ultrawide";
  label: string;
  channel: string;
  desc: string;
};

const CAM_CHANNELS: CamChannel[] = [
  {
    id: "northwest",
    label: "Northwest Live",
    channel: "lightsoverlapland",
    desc: "Real-time sky view over Lake Torneträsk from STF Abisko",
  },
  {
    id: "ultrawide",
    label: "Ultra-Wide Live",
    channel: "lightsoverlaplandlive",
    desc: "Wide-angle real-time aurora camera facing the Arctic horizon",
  },
];

export function LiveWebcamCard() {
  const [selectedId, setSelectedId] = useState<CamChannel["id"]>("northwest");
  const [isLoaded, setIsLoaded] = useState(false);

  const activeCam =
    CAM_CHANNELS.find((c) => c.id === selectedId) ?? CAM_CHANNELS[0];

  const embedSrc = useMemo(() => {
    const host =
      typeof window !== "undefined" && window.location.hostname
        ? window.location.hostname
        : "masojidkovapetra-gif.github.io";
    const parents = new Set([host, "masojidkovapetra-gif.github.io"]);
    const parentQuery = Array.from(parents)
      .map((p) => `parent=${encodeURIComponent(p)}`)
      .join("&");
    return `https://player.twitch.tv/?channel=${activeCam.channel}&${parentQuery}&muted=true&autoplay=true`;
  }, [activeCam.channel]);

  return (
    <section
      id="lights-over-lapland-webcam"
      aria-label="Live Abisko aurora webcam by Lights Over Lapland"
      className="surface-card overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              background: "var(--accent-go-soft)",
              color: "var(--accent-go)",
            }}
          >
            <Video strokeWidth={1.9} className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Live Sky Cam
              </h2>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-red-400">
                <Radio strokeWidth={2.2} className="h-2.5 w-2.5" />
                Live
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Lights Over Lapland · Abisko
            </p>
          </div>
        </div>

        <a
          href="https://lightsoverlapland.com/aurora-webcam/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <span>All cams</span>
          <ExternalLink strokeWidth={1.8} className="h-3 w-3" />
        </a>
      </div>

      {/* Camera angle switcher */}
      <div className="flex gap-1.5 px-4 pb-3">
        {CAM_CHANNELS.map((cam) => {
          const active = cam.id === selectedId;
          return (
            <button
              key={cam.id}
              type="button"
              onClick={() => {
                setSelectedId(cam.id);
                setIsLoaded(true);
              }}
              className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
              style={{
                background: active
                  ? "var(--accent-go)"
                  : "var(--bg-surface-elevated)",
                color: active ? "#071A17" : "var(--text-secondary)",
              }}
            >
              {cam.label}
            </button>
          );
        })}
      </div>

      {/* 16:9 Live Stream Player (Tap to start so mobile data stays light) */}
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        {isLoaded ? (
          <iframe
            key={activeCam.channel}
            src={embedSrc}
            title={`Lights Over Lapland — ${activeCam.label}`}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            id="load-live-webcam-btn"
            onClick={() => setIsLoaded(true)}
            className="group relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-center text-white"
          >
            <img
              src="./images/aurora-lapporten.jpg"
              alt="Preview of Abisko sky over Lapporten"
              className="night-media-filter absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/35" />
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#0C0E11] shadow-lg transition-transform group-active:scale-95">
              <Video strokeWidth={2.1} className="h-5 w-5" />
            </span>
            <span className="relative mt-2.5 text-sm font-bold text-white">
              Watch Live Abisko Sky
            </span>
            <span className="relative mt-0.5 max-w-xs px-4 text-[11px] text-white/80">
              {activeCam.desc}
            </span>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[11px] text-[var(--text-muted)]">
        <span className="truncate">
          See real clouds &amp; aurora before stepping outside
        </span>
        <a
          href="https://lightsoverlapland.com/aurora-webcam/"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-semibold text-[var(--accent-go)]"
        >
          Still cam ↗
        </a>
      </div>
    </section>
  );
}
