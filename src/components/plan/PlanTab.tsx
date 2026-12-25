import { useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckSquare,
  ExternalLink,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Square,
  TrainFront,
} from "lucide-react";
import type { SeasonId } from "@/lib/types";
import { SEASONS } from "@/lib/seasons";
import { PACKING_ITEMS, TRANSPORT_OPTIONS } from "@/data/natureAndPlan";
import { loadCheckedPacking, saveCheckedPacking } from "@/lib/bookmarks";

interface PlanTabProps {
  section: "transport" | "seasons" | "safety";
  onChangeSection: (sec: "transport" | "seasons" | "safety") => void;
  activeSeason: SeasonId;
  onSelectSeason: (season: SeasonId) => void;
}

export function PlanTab({
  section,
  onChangeSection,
  activeSeason,
  onSelectSeason,
}: PlanTabProps) {
  const [checkedPacking, setCheckedPacking] = useState<Record<string, boolean>>(() =>
    loadCheckedPacking()
  );

  const togglePackItem = (id: string) => {
    setCheckedPacking((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveCheckedPacking(next);
      return next;
    });
  };

  const packedCount = PACKING_ITEMS.filter((i) => checkedPacking[i.id]).length;

  return (
    <div className="space-y-4">
      {/* Header & Section Tabs */}
      <section className="surface-card p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
          Trip Essentials
        </p>
        <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Transport, Seasons &amp; Safety
        </h1>

        <div className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] p-1">
          {(
            [
              { id: "transport", label: "Transport", Icon: TrainFront },
              { id: "seasons", label: "Seasons", Icon: Calendar },
              { id: "safety", label: "Packing", Icon: ShieldCheck },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                id={`plan-sec-${id}`}
                type="button"
                onClick={() => onChangeSection(id)}
                className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-1 py-2 text-xs font-semibold transition-colors"
                style={{
                  background: active ? "var(--bg-surface-solid)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TRANSPORT SECTION */}
      {section === "transport" && (
        <div className="space-y-3">
          {/* Crucial Östra vs Turiststation Explainer */}
          <section className="surface-card p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--accent-wait)]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                #1 Visitor Tip: Abisko Has TWO Train Stops!
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              They are <strong className="text-[var(--text-primary)]">2 km apart</strong>{" "}
              (a 25–30 min walk — tough with roller luggage in deep snow). Always check
              which station matches your booking:
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <div className="surface-elevated rounded-2xl p-3">
                <p className="font-bold text-[var(--accent-sky)]">
                  Abisko Turiststation
                </p>
                <p className="mt-1 text-[var(--text-secondary)]">
                  STF Lodge, Cabins &amp; Hostel · Aurora Sky Station · Naturum ·
                  Kungsleden &amp; Abisko Canyon.
                </p>
              </div>
              <div className="surface-elevated rounded-2xl p-3">
                <p className="font-bold text-[var(--accent-go)]">Abisko Östra</p>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Village center · Abisko Guesthouse · Mountain Lodge · Abisko.net ·
                  Godisfabriken Supermarket · Stornabben.
                </p>
              </div>
            </div>

            <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
              Walking between them? Use the scenic lakeside / old road path instead of
              walking along the E10 highway shoulder.
            </p>
          </section>

          {TRANSPORT_OPTIONS.map((t) => (
            <article key={t.id} className="surface-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    background: "var(--accent-sky-soft)",
                    color: "var(--accent-sky)",
                  }}
                >
                  {t.mode}
                </span>
                <span className="mono-num text-[11px] text-[var(--text-muted)]">
                  {t.frequency}
                </span>
              </div>

              <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                {t.title}
              </h3>
              <p className="mono-num mt-0.5 text-[11px] font-medium text-[var(--accent-go)]">
                {t.duration}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {t.summary}
              </p>

              <div className="mt-2.5 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Booking tip: </strong>
                {t.bookingTip}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {t.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-sky)]"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* SEASONS EXPLORER (4 Photo-Driven Arctic Seasons) */}
      {section === "seasons" && (
        <div className="space-y-3.5">
          {SEASONS.map((s) => {
            const isActive = s.id === activeSeason;
            const auroraTone =
              s.auroraChance === "Prime"
                ? { bg: "rgba(16, 185, 129, 0.28)", fg: "#a7f3d0" }
                : s.auroraChance === "Strong"
                  ? { bg: "rgba(56, 189, 248, 0.28)", fg: "#bae6fd" }
                  : s.auroraChance === "Fading"
                    ? { bg: "rgba(251, 191, 36, 0.28)", fg: "#fde68a" }
                    : { bg: "rgba(255, 255, 255, 0.2)", fg: "#f8fafc" };

            return (
              <article
                key={s.id}
                className="surface-card overflow-hidden"
                style={{
                  borderColor: isActive ? "var(--season-primary)" : undefined,
                  borderWidth: isActive ? "1.5px" : undefined,
                }}
              >
                {/* Dedicated Season Landscape Banner */}
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={s.heroImage}
                    alt={s.heroAlt}
                    className="night-media-filter h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(6,12,20,0.2) 0%, rgba(6,12,20,0.45) 50%, rgba(6,12,20,0.88) 100%)",
                    }}
                  />

                  <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mono-num rounded-full bg-black/50 px-2.5 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-md">
                        {s.months}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md"
                        style={{
                          background: auroraTone.bg,
                          color: auroraTone.fg,
                        }}
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        Aurora: {s.auroraChance}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectSeason(s.id)}
                      className="shrink-0 rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-md transition-colors"
                      style={{
                        background: isActive
                          ? "var(--season-primary)"
                          : "rgba(255,255,255,0.2)",
                        color: "#ffffff",
                      }}
                    >
                      {isActive ? "Active Theme" : "Switch Theme"}
                    </button>
                  </div>

                  <div className="absolute inset-x-3.5 bottom-3 text-white">
                    <h2 className="text-lg font-extrabold tracking-tight text-white">
                      {s.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-white/85">{s.tagline}</p>
                  </div>
                </div>

                <div className="p-4">
                  <div className="mono-num grid grid-cols-2 gap-2 text-[11px]">
                    <div className="surface-elevated rounded-xl p-2.5">
                      <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                        Typical Temp
                      </span>
                      <span className="font-bold text-[var(--text-primary)]">
                        {s.typicalTempC}
                      </span>
                    </div>
                    <div className="surface-elevated rounded-xl p-2.5">
                      <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                        Daylight
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {s.daylight}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {s.whatToExpect.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--season-primary)]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 rounded-xl bg-[var(--bg-surface-subtle)] p-3 text-xs">
                    <p className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--accent-go)]">
                        Best for:{" "}
                      </strong>
                      {s.bestActivities.join(" · ")}
                    </p>
                    <p className="mt-1.5 text-[var(--text-secondary)]">
                      <strong className="text-[var(--accent-wait)]">
                        Watch out:{" "}
                      </strong>
                      {s.watchOut}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* PACKING & ARCTIC SAFETY */}
      {section === "safety" && (
        <div className="space-y-3">
          {/* Interactive Packing Checklist */}
          <section className="surface-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Abisko Packing Checklist
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Saved offline on your phone
                </p>
              </div>
              <span className="mono-num rounded-full bg-[var(--accent-go-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-go)]">
                {packedCount}/{PACKING_ITEMS.length}
              </span>
            </div>

            {(
              ["Always Essential", "Cold & Winter", "Summer & Autumn"] as const
            ).map((group) => (
              <div key={group} className="mt-4">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.11em] text-[var(--text-muted)]">
                  {group}
                </h3>
                <div className="mt-2 space-y-1.5">
                  {PACKING_ITEMS.filter((item) => item.group === group).map(
                    (item) => {
                      const done = Boolean(checkedPacking[item.id]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => togglePackItem(item.id)}
                          className="surface-elevated flex w-full items-start gap-2.5 rounded-2xl p-3 text-left transition-opacity"
                          style={{ opacity: done ? 0.65 : 1 }}
                        >
                          {done ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-go)]" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                          )}
                          <div className="min-w-0 text-xs">
                            <p
                              className={`font-semibold text-[var(--text-primary)] ${
                                done ? "line-through" : ""
                              }`}
                            >
                              {item.label}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                              {item.note}
                            </p>
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            ))}
          </section>

          {/* Arctic Safety & Emergency */}
          <section className="surface-card p-4">
            <div className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-[var(--accent-stop)]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Arctic Safety &amp; Emergency
              </h2>
            </div>

            <div className="mt-3 space-y-2 text-xs leading-relaxed">
              <div
                className="rounded-2xl p-3"
                style={{
                  background: "var(--accent-stop-soft)",
                  color: "var(--text-primary)",
                }}
              >
                <p className="font-bold">
                  Emergency (Police, Ambulance &amp; Mountain Rescue): Call 112
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Non-emergency medical advice in Sweden: <strong>1177</strong>. Share
                  your GPS coordinates from the map tab if calling from a trail.
                </p>
              </div>

              <div className="surface-elevated rounded-2xl p-3">
                <p className="font-bold text-[var(--text-primary)]">
                  Lake Torneträsk Ice Safety
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Torneträsk is vast and deep — strong currents near the Abiskojåkka
                  river delta keep ice thin or open even in mid-winter. Never step onto
                  lake ice unless local guides confirm it is solid (usually Jan–Apr).
                </p>
              </div>

              <div className="surface-elevated rounded-2xl p-3">
                <p className="font-bold text-[var(--text-primary)]">
                  Fast-Changing Mountain Weather
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Abisko&apos;s famous Blue Hole protects the valley floor, but just 400
                  meters higher on Njullá or Kungsleden, whiteouts and 20 m/s gales can
                  arrive in 15 minutes. Always tell your lodge where you&apos;re heading.
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="https://www.smhi.se/en/weather/warnings-and-advisories/warnings-and-advisories/abisko"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-sky)]"
              >
                SMHI Warnings <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://www.lavinprognoser.se/en/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-sky)]"
              >
                Avalanche Forecast <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://www.sverigesnationalparker.se/en/parks/abisko-national-park/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-sky)]"
              >
                National Park Info <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
