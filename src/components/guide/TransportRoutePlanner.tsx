import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Bus,
  CarTaxiFront,
  ChevronRight,
  Clock,
  ExternalLink,
  Footprints,
  Navigation,
  PhoneCall,
  Plane,
  Ticket,
  TrainFront,
} from "lucide-react";

export type TravelStopId =
  | "krn"
  | "stf"
  | "ostra"
  | "kiruna"
  | "stockholm"
  | "bjorkliden"
  | "riksgransen"
  | "narvik"
  | "icehotel";

interface TravelStop {
  id: TravelStopId;
  label: string;
  shortLabel: string;
  hubHint: string;
}

const STOPS: TravelStop[] = [
  {
    id: "krn",
    label: "Kiruna Airport (KRN)",
    shortLabel: "Kiruna Airport",
    hubHint: "Main Arctic airport · 98 km east",
  },
  {
    id: "stf",
    label: "Abisko Turiststation (STF)",
    shortLabel: "Turiststation (STF)",
    hubHint: "STF · Kungsleden · Sky Station · Canyon",
  },
  {
    id: "ostra",
    label: "Abisko Östra (Village)",
    shortLabel: "Abisko Östra",
    hubHint: "Mountain Lodge · Guesthouse · Supermarket",
  },
  {
    id: "kiruna",
    label: "Kiruna City / Train Station",
    shortLabel: "Kiruna C",
    hubHint: "Malmbanan rail & regional buses",
  },
  {
    id: "stockholm",
    label: "Stockholm C / Arlanda (ARN)",
    shortLabel: "Stockholm",
    hubHint: "Direct sleeper train or 95 min flight",
  },
  {
    id: "bjorkliden",
    label: "Björkliden (Ski & Fjället)",
    shortLabel: "Björkliden",
    hubHint: "8 km west · Ski slopes & Hotell Fjället",
  },
  {
    id: "riksgransen",
    label: "Riksgränsen (Border Ski)",
    shortLabel: "Riksgränsen",
    hubHint: "36 km west · Norwegian border",
  },
  {
    id: "narvik",
    label: "Narvik, Norway (Fjord)",
    shortLabel: "Narvik",
    hubHint: "77 km west · Ofoten fjord railway",
  },
  {
    id: "icehotel",
    label: "ICEHOTEL (Jukkasjärvi)",
    shortLabel: "ICEHOTEL",
    hubHint: "112 km east via Kiruna",
  },
];

interface RoutePlanOption {
  id: string;
  badge: string;
  badgeTone: "best" | "scenic" | "budget" | "private";
  icon: "train" | "bus" | "taxi" | "flight" | "walk";
  title: string;
  duration: string;
  price: string;
  steps: string;
  tip: string;
  cta?: { label: string; url: string };
  phone?: string;
}

const QUICK_PRESETS: {
  label: string;
  from: TravelStopId;
  to: TravelStopId;
}[] = [
  { label: "Airport → STF", from: "krn", to: "stf" },
  { label: "STF ⇄ Östra", from: "stf", to: "ostra" },
  { label: "Stockholm → STF", from: "stockholm", to: "stf" },
  { label: "STF → Narvik", from: "stf", to: "narvik" },
  { label: "STF → Björkliden", from: "stf", to: "bjorkliden" },
];

function isAbiskoStop(s: TravelStopId): boolean {
  return s === "stf" || s === "ostra";
}

function isValleyWest(s: TravelStopId): boolean {
  return s === "bjorkliden" || s === "riksgransen";
}

function stopExactName(s: TravelStopId): string {
  return STOPS.find((x) => x.id === s)?.shortLabel ?? s;
}

function buildRoutesBetween(
  from: TravelStopId,
  to: TravelStopId
): RoutePlanOption[] {
  if (from === to) return [];

  const pair = new Set<TravelStopId>([from, to]);
  const destLabel = stopExactName(to);
  const originLabel = stopExactName(from);

  // 1. Between Abisko Turiststation (STF) & Abisko Östra (2 km apart)
  if (pair.has("stf") && pair.has("ostra")) {
    return [
      {
        id: "hop-walk",
        badge: "Free & Easy",
        badgeTone: "best",
        icon: "walk",
        title: "Scenic Walk Along Pedestrian Path (2.2 km)",
        duration: "25 min",
        price: "Free",
        steps: `${originLabel} → paved walkway beside E10 → ${destLabel}`,
        tip: "Wear reflective gear or a headlamp in dark hours and microspikes in winter.",
      },
      {
        id: "hop-train",
        badge: "Fastest · 3 min",
        badgeTone: "scenic",
        icon: "train",
        title: "SJ / Vy Train Hop (1 Station)",
        duration: "3 min",
        price: "~55–90 SEK",
        steps: `${originLabel} platform → 1 stop → ${destLabel}`,
        tip: "Buy ticket in the SJ app before boarding — no ticket machines on the platform.",
        cta: { label: "SJ Train App / Web", url: "https://www.sj.se/en" },
      },
      {
        id: "hop-bus",
        badge: "Public Bus",
        badgeTone: "budget",
        icon: "bus",
        title: "Länstrafiken Bus 91",
        duration: "4 min",
        price: "~45 SEK",
        steps: `${originLabel} E10 bus stop → ${destLabel}`,
        tip: "Pay with contactless card on board (1–2 runs daily).",
        cta: {
          label: "Bus 91 Timetable",
          url: "https://lanstrafikennorrbotten.se/",
        },
      },
    ];
  }

  // 2. Kiruna Airport (KRN) ⇄ Abisko / Björkliden / Riksgränsen
  if (
    pair.has("krn") &&
    (isAbiskoStop(from) ||
      isAbiskoStop(to) ||
      isValleyWest(from) ||
      isValleyWest(to))
  ) {
    const other = from === "krn" ? to : from;
    const stopAdvice =
      other === "stf"
        ? "Drops directly outside STF Abisko Turiststation reception."
        : other === "ostra"
          ? "Drops right at Abisko Mountain Lodge, Guesthouse, or Abisko.net in Östra."
          : `Direct transfer along E10 to ${stopExactName(other)}.`;

    return [
      {
        id: "krn-shuttle",
        badge: "Recommended · Direct",
        badgeTone: "best",
        icon: "bus",
        title: "Direct Airport Shuttle (Visit Abisko / Transfers)",
        duration: other === "riksgransen" ? "1h 55m" : "1h 25m",
        price: "~395–595 SEK",
        steps: `${originLabel} → direct E10 coach (timed to flights) → ${destLabel}`,
        tip: `${stopAdvice} Pre-book at least 48h ahead — no walk-up shuttles wait at KRN.`,
        cta: { label: "Book Visit Abisko Bus", url: "https://www.visitabisko.com/" },
      },
      {
        id: "krn-bus-train",
        badge: "Budget · Public",
        badgeTone: "budget",
        icon: "train",
        title: "Bus 91 or Flygbussen + Arctic Circle Train",
        duration: "1h 35m – 2h 15m",
        price: "~160–250 SEK",
        steps:
          from === "krn"
            ? `KRN → Bus 91 direct OR Flygbussen (15m) to Kiruna → SJ Train to ${destLabel}`
            : `${originLabel} → SJ Train or Bus 91 → Kiruna Airport (KRN)`,
        tip: "Verify Bus 91 & SJ train departure times against your flight — public buses don't wait for delayed planes.",
        cta: { label: "Check SJ Trains", url: "https://www.sj.se/en" },
      },
      {
        id: "krn-taxi",
        badge: "Groups / Late Flights",
        badgeTone: "private",
        icon: "taxi",
        title: "Pre-Booked Private Taxi / Minivan",
        duration: "1h 15m",
        price: "~2,400–2,800 SEK / car",
        steps: `Door-to-door private car (1–8 seats) between ${originLabel} and ${destLabel}`,
        tip: "No Uber or taxi rank in Abisko — always pre-book fixed rate before arrival.",
        cta: { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
        phone: "+46705923104",
      },
    ];
  }

  // 3. Stockholm / Arlanda ⇄ Any Abisko / Valley / Kiruna / Narvik stop
  if (pair.has("stockholm")) {
    const other = from === "stockholm" ? to : from;
    const exactTrainStop =
      other === "stf"
        ? "Book exact station 'Abisko Turiststation' (right outside STF & Kungsleden)."
        : other === "ostra"
          ? "Book exact station 'Abisko Östra' (village lodges & supermarket)."
          : `Direct sleeper compartments all the way to ${stopExactName(other)}.`;

    return [
      {
        id: "sthlm-sleeper",
        badge: "Iconic Arctic Journey",
        badgeTone: "scenic",
        icon: "train",
        title: "SJ Night Train 94 / 93 (Direct Sleeper)",
        duration: "~17h 15m overnight",
        price: "From ~795–1,950 SEK",
        steps: `${originLabel} (Stockholm C / Arlanda C) → overnight sleeper → ${destLabel}`,
        tip: `${exactTrainStop} Book 2–3 months early for private compartments.`,
        cta: { label: "Book Sleeper on SJ.se", url: "https://www.sj.se/en" },
      },
      {
        id: "sthlm-fly",
        badge: "Fastest · ~3.5h Total",
        badgeTone: "best",
        icon: "flight",
        title: "Fly Arlanda (ARN) ⇄ Kiruna (KRN) + Shuttle",
        duration: "1h 35m flight + 1h 25m shuttle",
        price: "~1,200–2,600 SEK + shuttle",
        steps:
          from === "stockholm"
            ? `Stockholm Arlanda → SAS / Norwegian to Kiruna (KRN) → Airport Shuttle to ${destLabel}`
            : `${originLabel} → Shuttle to Kiruna (KRN) → 95m flight to Stockholm Arlanda`,
        tip: "Remember to pre-book your Kiruna Airport ↔ Abisko transfer 48h ahead.",
        cta: { label: "SAS Flights", url: "https://www.flysas.com/" },
      },
    ];
  }

  // 4. Narvik (Norway Fjord) ⇄ Abisko / Björkliden / Riksgränsen / Kiruna
  if (pair.has("narvik")) {
    const isCloseBorder = pair.has("riksgransen") || pair.has("bjorkliden");
    return [
      {
        id: "narvik-train",
        badge: "Most Scenic · Fjord Rail",
        badgeTone: "best",
        icon: "train",
        title: "Arctic Circle Train (Ofoten Line)",
        duration: isCloseBorder ? "55m – 1h 18m" : pair.has("kiruna") ? "2h 55m" : "1h 30m",
        price: "~120–240 SEK",
        steps: `${originLabel} → dramatic mountain-to-fjord railway → ${destLabel}`,
        tip: "Sit on the left heading west to Narvik (right heading east to Abisko) for jaw-dropping Rombaksfjord cliff views!",
        cta: { label: "Book on SJ.se", url: "https://www.sj.se/en" },
      },
      {
        id: "narvik-taxi",
        badge: "Door-to-Door E10",
        badgeTone: "private",
        icon: "taxi",
        title: "Pre-Booked Cross-Border Transfer (E10)",
        duration: isCloseBorder ? "40–55 min" : "1h 10m",
        price: "~2,200–2,800 SEK / car",
        steps: `${originLabel} → scenic E10 highway over Bjørnfjell border → ${destLabel}`,
        tip: "Check Trafikverket in winter — E10 over Bjørnfjell can close briefly during snowstorms.",
        cta: { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
      },
    ];
  }

  // 5. ICEHOTEL (Jukkasjärvi) ⇄ Abisko / Airport / Kiruna
  if (pair.has("icehotel")) {
    return [
      {
        id: "icehotel-transfer",
        badge: "Direct Door-to-Door",
        badgeTone: "best",
        icon: "bus",
        title: "Visit Abisko / Kiruna Shared Transfer",
        duration: pair.has("kiruna") || pair.has("krn") ? "20–25 min" : "1h 40m",
        price: pair.has("kiruna") || pair.has("krn") ? "~250 SEK" : "~595–750 SEK",
        steps: `${originLabel} → direct pre-booked minibus → ${destLabel}`,
        tip: "Great way to visit ICEHOTEL for a half-day tour on your way to or from Kiruna Airport.",
        cta: { label: "Book Visit Abisko", url: "https://www.visitabisko.com/" },
      },
      {
        id: "icehotel-public",
        badge: "Train + Local Bus 501",
        badgeTone: "budget",
        icon: "train",
        title: "SJ Train via Kiruna + Bus 501 to Jukkasjärvi",
        duration: "~2h 15m",
        price: "~180–260 SEK",
        steps: `${originLabel} ⇄ Kiruna C (Train) ⇄ Bus 501 (Jukkasjärvi / ICEHOTEL)`,
        tip: "Allow transfer time between Kiruna railway station and Kiruna bus hub.",
        cta: { label: "SJ.se + Bus Info", url: "https://www.sj.se/en" },
      },
    ];
  }

  // 6. Local Valley & Kiruna City: Abisko (STF / Östra) ⇄ Björkliden / Riksgränsen / Kiruna C
  const isKirunaLeg = pair.has("kiruna");
  return [
    {
      id: "valley-train",
      badge: "Easiest · Car-Free",
      badgeTone: "best",
      icon: "train",
      title: "SJ / Vy Regional Arctic Train",
      duration: isKirunaLeg
        ? "1h 12m"
        : pair.has("riksgransen")
          ? "32 min"
          : "9 min",
      price: isKirunaLeg ? "~110–180 SEK" : "~65–110 SEK",
      steps: `${originLabel} → direct Malmbanan train → ${destLabel}`,
      tip: "2–3 departures daily each way. Buy digital ticket on SJ.se before boarding.",
      cta: { label: "Timetable & Ticket (SJ)", url: "https://www.sj.se/en" },
    },
    {
      id: "valley-bus91",
      badge: "Public Coach",
      badgeTone: "budget",
      icon: "bus",
      title: "Länstrafiken Norrbotten — Bus 91",
      duration: isKirunaLeg
        ? "1h 25m"
        : pair.has("riksgransen")
          ? "38 min"
          : "12 min",
      price: isKirunaLeg ? "~165 SEK" : "~55–95 SEK",
      steps: `${originLabel} E10 bus stop → direct coach → ${destLabel}`,
      tip: "Tap your Visa/Mastercard on board or use the Länstrafiken Norrbotten app.",
      cta: {
        label: "Bus 91 Schedule",
        url: "https://lanstrafikennorrbotten.se/",
      },
    },
    {
      id: "valley-taxi",
      badge: "Flexible Timing",
      badgeTone: "private",
      icon: "taxi",
      title: "Pre-Booked Valley Taxi / Shuttle",
      duration: isKirunaLeg
        ? "1h 10m"
        : pair.has("riksgransen")
          ? "30 min"
          : "10 min",
      price: isKirunaLeg ? "~2,400 SEK / car" : "~450–950 SEK / car",
      steps: `Private pickup at ${originLabel} → ${destLabel}`,
      tip: "Book ahead via lodge reception or Abisko Transfers — no street taxis wait outside.",
      cta: { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
      phone: "+46705923104",
    },
  ];
}

function ModeGlyph({ icon }: { icon: RoutePlanOption["icon"] }) {
  if (icon === "train") return <TrainFront strokeWidth={2} className="h-4 w-4" />;
  if (icon === "bus") return <Bus strokeWidth={2} className="h-4 w-4" />;
  if (icon === "taxi") return <CarTaxiFront strokeWidth={2} className="h-4 w-4" />;
  if (icon === "flight") return <Plane strokeWidth={2} className="h-4 w-4" />;
  return <Footprints strokeWidth={2} className="h-4 w-4" />;
}

function badgeColors(tone: RoutePlanOption["badgeTone"]): {
  bg: string;
  fg: string;
} {
  if (tone === "best") {
    return { bg: "var(--accent-go-soft)", fg: "var(--accent-go)" };
  }
  if (tone === "scenic") {
    return { bg: "var(--season-primary-soft)", fg: "var(--season-primary)" };
  }
  if (tone === "budget") {
    return { bg: "var(--accent-wait-soft)", fg: "var(--accent-wait)" };
  }
  return { bg: "var(--bg-surface-elevated)", fg: "var(--text-secondary)" };
}

export function TransportRoutePlanner() {
  const [fromStop, setFromStop] = useState<TravelStopId>("krn");
  const [toStop, setToStop] = useState<TravelStopId>("stf");

  const handleSwap = () => {
    setFromStop(toStop);
    setToStop(fromStop);
  };

  const handleChangeFrom = (next: TravelStopId) => {
    if (next === toStop) {
      setToStop(fromStop);
    }
    setFromStop(next);
  };

  const handleChangeTo = (next: TravelStopId) => {
    if (next === fromStop) {
      setFromStop(toStop);
    }
    setToStop(next);
  };

  const routes = useMemo(
    () => buildRoutesBetween(fromStop, toStop),
    [fromStop, toStop]
  );

  const fromInfo = STOPS.find((s) => s.id === fromStop);
  const toInfo = STOPS.find((s) => s.id === toStop);

  const modeBadgeColor = (icon: RoutePlanOption["icon"]) => {
    if (icon === "train") return { bg: "rgba(18,79,124,0.12)", fg: "#124f7c" };
    if (icon === "bus") return { bg: "rgba(15,118,110,0.12)", fg: "#0f766e" };
    if (icon === "flight") return { bg: "rgba(2,132,199,0.12)", fg: "#0369a1" };
    if (icon === "walk") return { bg: "rgba(22,101,52,0.12)", fg: "#166534" };
    return { bg: "rgba(71,85,105,0.12)", fg: "#334155" };
  };

  return (
    <section
      id="transport-ab-planner"
      aria-label="A to B transport route planner"
      className="space-y-3"
    >
      {/* Clean Minimal Header */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <p className="mono-num text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--season-primary)]">
            Getting around
          </p>
          <h2 className="font-display mt-0.5 text-[21px] leading-tight font-semibold text-[var(--text-primary)]">
            Travel Planner
          </h2>
        </div>
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: "color-mix(in srgb, var(--season-primary) 13%, transparent 87%)",
            color: "var(--season-primary)",
          }}
        >
          <Navigation strokeWidth={2} className="h-[18px] w-[18px]" />
        </span>
      </div>

      {/* Modern Transit Card: Dot -> Dashed Rail -> Pin + Floating Swap Button */}
      <div className="surface-card overflow-hidden p-3.5">
        <div className="relative">
          <div className="flex items-stretch gap-3">
            {/* Vertical route rail indicator */}
            <div className="flex flex-col items-center py-3.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full ring-4"
                style={{
                  background: "var(--season-primary)",
                  boxShadow:
                    "0 0 0 4px color-mix(in srgb, var(--season-primary) 16%, transparent 84%)",
                }}
              />
              <span className="my-1.5 w-0 flex-1 border-l-2 border-dashed border-[var(--border-strong)]" />
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm border-2 bg-[var(--bg-surface-solid)]"
                style={{ borderColor: "var(--season-primary)" }}
              />
            </div>

            {/* Stacked From / To inputs */}
            <div className="min-w-0 flex-1 divide-y divide-[var(--border-subtle)] pr-10">
              <div className="pb-2.5">
                <label
                  htmlFor="planner-from-select"
                  className="block text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]"
                >
                  From
                </label>
                <select
                  id="planner-from-select"
                  value={fromStop}
                  onChange={(e) => handleChangeFrom(e.target.value as TravelStopId)}
                  className="mt-0.5 w-full appearance-none bg-transparent text-[14px] font-bold text-[var(--text-primary)] focus:outline-none"
                >
                  {STOPS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                {fromInfo && (
                  <p className="mt-0.5 truncate text-[10.5px] text-[var(--text-muted)]">
                    {fromInfo.hubHint}
                  </p>
                )}
              </div>

              <div className="pt-2.5">
                <label
                  htmlFor="planner-to-select"
                  className="block text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]"
                >
                  To
                </label>
                <select
                  id="planner-to-select"
                  aria-label="To (B)"
                  value={toStop}
                  onChange={(e) => handleChangeTo(e.target.value as TravelStopId)}
                  className="mt-0.5 w-full appearance-none bg-transparent text-[14px] font-bold text-[var(--text-primary)] focus:outline-none"
                >
                  {STOPS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                {toInfo && (
                  <p className="mt-0.5 truncate text-[10.5px] text-[var(--text-muted)]">
                    {toInfo.hubHint}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Floating Circular Swap Button */}
          <button
            type="button"
            id="transport-swap-btn"
            onClick={handleSwap}
            aria-label="Swap origin and destination"
            title="Swap From and To"
            className="absolute top-1/2 right-0 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-[var(--season-primary)] shadow-sm transition-transform active:scale-90"
          >
            <ArrowUpDown strokeWidth={2.1} className="h-4 w-4" />
          </button>
        </div>

        {/* Subtle 1-Tap Popular Route Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3">
          {QUICK_PRESETS.map((p) => {
            const active = fromStop === p.from && toStop === p.to;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setFromStop(p.from);
                  setToStop(p.to);
                }}
                className="rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition-colors"
                style={{
                  background: active
                    ? "var(--season-primary)"
                    : "var(--bg-surface-subtle)",
                  color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  borderColor: active ? "transparent" : "var(--border-subtle)",
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Route Comparison Results */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1 text-[11px]">
          <span className="inline-flex items-center gap-1 font-bold text-[var(--text-primary)]">
            <span>{fromInfo?.shortLabel}</span>
            <ChevronRight strokeWidth={2.2} className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>{toInfo?.shortLabel}</span>
          </span>
          <span className="mono-num text-[10.5px] font-semibold text-[var(--text-muted)]">
            {routes.length} {routes.length === 1 ? "option" : "options"}
          </span>
        </div>

        {routes.map((opt) => {
          const b = badgeColors(opt.badgeTone);
          const mc = modeBadgeColor(opt.icon);
          return (
            <article
              key={opt.id}
              className="surface-card space-y-2.5 rounded-[20px] p-3.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: mc.bg, color: mc.fg }}
                  >
                    <ModeGlyph icon={opt.icon} />
                  </span>
                  <div className="min-w-0">
                    <span
                      className="mono-num inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.07em]"
                      style={{ background: b.bg, color: b.fg }}
                    >
                      {opt.badge}
                    </span>
                    <h3 className="mt-1 text-[13.5px] leading-snug font-extrabold text-[var(--text-primary)]">
                      {opt.title}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Clean Stats Strip */}
              <div className="mono-num flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-[var(--text-primary)]">
                  <Clock strokeWidth={2} className="h-3 w-3 text-[var(--season-primary)]" />
                  {opt.duration}
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-[var(--season-primary)]">
                  {opt.price}
                </span>
              </div>

              <div className="space-y-1 text-[11.5px] leading-relaxed">
                <p className="font-semibold text-[var(--text-primary)]">
                  {opt.steps}
                </p>
                <p className="text-[var(--text-secondary)]">
                  {opt.tip}
                </p>
              </div>

              {(opt.cta || opt.phone) && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {opt.cta && (
                    <a
                      href={opt.cta.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11.5px] font-bold transition-transform active:scale-95"
                      style={{
                        background: "var(--season-primary)",
                        color: "var(--season-ink)",
                      }}
                    >
                      <Ticket strokeWidth={2} className="h-3.5 w-3.5" />
                      <span>{opt.cta.label}</span>
                      <ExternalLink strokeWidth={1.9} className="h-3 w-3" />
                    </a>
                  )}
                  {opt.phone && (
                    <a
                      href={`tel:${opt.phone}`}
                      className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-[11px] font-bold text-[var(--text-primary)]"
                    >
                      <PhoneCall strokeWidth={1.9} className="h-3 w-3 text-[var(--season-primary)]" />
                      <span>Call Taxi</span>
                    </a>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
