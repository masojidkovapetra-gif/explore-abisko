import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Bus,
  CarTaxiFront,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Footprints,
  Navigation,
  PhoneCall,
  Plane,
  Snowflake,
  Sparkles,
  Sun,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react";
import type { SeasonId } from "@/lib/types";

export type TravelStopId =
  | "krn"
  | "stf"
  | "ostra"
  | "kiruna"
  | "stockholm"
  | "bjorkliden"
  | "laktatjakka"
  | "riksgransen"
  | "narvik"
  | "icehotel";

type PartySize = 1 | 2 | 4 | 6;
type SortMode = "best" | "fastest" | "cheapest" | "scenic";

interface TravelStop {
  id: TravelStopId;
  code: string;
  label: string;
  shortLabel: string;
  hubHint: string;
  /** Approximate position along E10/Malmbanan corridor in km east of Narvik (for distance estimate) */
  kmFromNarvik: number;
}

const STOPS: TravelStop[] = [
  {
    id: "krn",
    code: "KRN",
    label: "Kiruna Airport (KRN)",
    shortLabel: "Kiruna Airport",
    hubHint: "Main Arctic airport · 98 km east",
    kmFromNarvik: 175,
  },
  {
    id: "stf",
    code: "STF",
    label: "Abisko Turiststation (STF)",
    shortLabel: "Turiststation (STF)",
    hubHint: "STF · Kungsleden · Sky Station · Canyon",
    kmFromNarvik: 77,
  },
  {
    id: "ostra",
    code: "ABS",
    label: "Abisko Östra (Village)",
    shortLabel: "Abisko Östra",
    hubHint: "Mountain Lodge · Guesthouse · Supermarket",
    kmFromNarvik: 79,
  },
  {
    id: "bjorkliden",
    code: "BJK",
    label: "Björkliden (Ski & Fjället)",
    shortLabel: "Björkliden",
    hubHint: "9 km west · Ski slopes & Hotell Fjället",
    kmFromNarvik: 68,
  },
  {
    id: "laktatjakka",
    code: "LKT",
    label: "Låktatjåkka Halt (Trollsjön)",
    shortLabel: "Låktatjåkka",
    hubHint: "Kärkevagge valley & Trollsjön trailhead",
    kmFromNarvik: 56,
  },
  {
    id: "riksgransen",
    code: "RKG",
    label: "Riksgränsen (Border Ski)",
    shortLabel: "Riksgränsen",
    hubHint: "36 km west · Swedish–Norwegian border",
    kmFromNarvik: 41,
  },
  {
    id: "narvik",
    code: "NVK",
    label: "Narvik, Norway (Fjord)",
    shortLabel: "Narvik",
    hubHint: "Ofoten railway · fjord views & buses",
    kmFromNarvik: 0,
  },
  {
    id: "kiruna",
    code: "KRN-C",
    label: "Kiruna City / Train Station",
    shortLabel: "Kiruna C",
    hubHint: "Malmbanan rail & regional bus hub",
    kmFromNarvik: 170,
  },
  {
    id: "icehotel",
    code: "ICE",
    label: "ICEHOTEL (Jukkasjärvi)",
    shortLabel: "ICEHOTEL",
    hubHint: "18 km east of Kiruna · year-round art",
    kmFromNarvik: 188,
  },
  {
    id: "stockholm",
    code: "ARN",
    label: "Stockholm C / Arlanda (ARN)",
    shortLabel: "Stockholm",
    hubHint: "Direct sleeper train or 95 min flight",
    kmFromNarvik: 1410,
  },
];

interface RouteLeg {
  mode: "train" | "bus" | "taxi" | "flight" | "walk";
  label: string;
  duration: string;
}

interface RoutePlanOption {
  id: string;
  badge: string;
  badgeTone: "best" | "scenic" | "budget" | "private";
  icon: RouteLeg["mode"];
  title: string;
  durationMin: number;
  durationLabel: string;
  /** Price per person in SEK (when perCar is false) OR total per vehicle (when perCar is true) */
  priceMin: number;
  priceMax: number;
  perCar?: boolean;
  scenicScore: number;
  frequency: string;
  booking: string;
  legs: RouteLeg[];
  steps: string;
  tip: string;
  winterTip?: string;
  summerTip?: string;
  luggageNote?: string;
  cta?: { label: string; url: string };
  phone?: string;
}

const QUICK_PRESETS: {
  label: string;
  from: TravelStopId;
  to: TravelStopId;
}[] = [
  { label: "KRN → STF", from: "krn", to: "stf" },
  { label: "STF ⇄ Östra", from: "stf", to: "ostra" },
  { label: "Stockholm → STF", from: "stockholm", to: "stf" },
  { label: "STF → Narvik", from: "stf", to: "narvik" },
  { label: "STF → Björkliden", from: "stf", to: "bjorkliden" },
  { label: "STF → Trollsjön", from: "stf", to: "laktatjakka" },
];

function isAbiskoStop(s: TravelStopId): boolean {
  return s === "stf" || s === "ostra";
}

function isValleyWest(s: TravelStopId): boolean {
  return s === "bjorkliden" || s === "riksgransen" || s === "laktatjakka";
}

function stopInfo(s: TravelStopId): TravelStop {
  return STOPS.find((x) => x.id === s) ?? STOPS[0];
}

function formatDuration(mins: number): string {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function computeDistanceLabel(from: TravelStopId, to: TravelStopId): string {
  if (from === to) return "0 km";
  const a = stopInfo(from);
  const b = stopInfo(to);
  const dist = Math.abs(a.kmFromNarvik - b.kmFromNarvik);
  if (dist < 10) return `${Math.max(2, dist)} km`;
  if (dist > 1000) return "~1,330 km";
  return `~${dist} km`;
}

function buildRoutesBetween(
  from: TravelStopId,
  to: TravelStopId
): RoutePlanOption[] {
  if (from === to) return [];

  const pair = new Set<TravelStopId>([from, to]);
  const a = stopInfo(from);
  const b = stopInfo(to);
  const destLabel = b.shortLabel;
  const originLabel = a.shortLabel;

  // 1. Abisko Turiststation (STF) ⇄ Abisko Östra (2.2 km apart)
  if (pair.has("stf") && pair.has("ostra")) {
    return [
      {
        id: "hop-walk",
        badge: "Free & Easy",
        badgeTone: "best",
        icon: "walk",
        title: "Navvy Path Footwalk (2.2 km)",
        durationMin: 25,
        durationLabel: "25 min",
        priceMin: 0,
        priceMax: 0,
        scenicScore: 4,
        frequency: "Anytime",
        booking: "No booking",
        legs: [{ mode: "walk", label: "Lit pedestrian path", duration: "25 min" }],
        steps: `${originLabel} → E10 underpass / Navvy Trail → ${destLabel}`,
        tip: "Paved footpath separate from highway traffic with views of Lapporten.",
        winterTip: "Wear microspikes on packed snow and carry a headlamp or reflector during dark hours.",
        summerTip: "Pleasant stroll under 24-hour daylight — easy with rolling luggage in dry weather.",
      },
      {
        id: "hop-train",
        badge: "Fastest · 1 Stop",
        badgeTone: "scenic",
        icon: "train",
        title: "SJ / Vy Regional Train",
        durationMin: 3,
        durationLabel: "3 min",
        priceMin: 55,
        priceMax: 90,
        scenicScore: 3,
        frequency: "2–3× daily",
        booking: "SJ app ahead",
        legs: [{ mode: "train", label: "1 rail stop", duration: "3 min" }],
        steps: `${originLabel} platform → Malmbanan → ${destLabel}`,
        tip: "No ticket booths on either platform — buy digitally on SJ.se before boarding.",
        luggageNote: "Ski bags and large backpacks fit in open vestibule racks.",
        cta: { label: "SJ Train App", url: "https://www.sj.se/en" },
      },
      {
        id: "hop-bus",
        badge: "Public Bus",
        badgeTone: "budget",
        icon: "bus",
        title: "Länstrafiken Bus 91",
        durationMin: 4,
        durationLabel: "4 min",
        priceMin: 45,
        priceMax: 55,
        scenicScore: 2,
        frequency: "1–2× daily",
        booking: "Tap card on board",
        legs: [{ mode: "bus", label: "Bus 91", duration: "4 min" }],
        steps: `${originLabel} E10 stop → ${destLabel}`,
        tip: "Contactless Visa/Mastercard accepted directly on board.",
        cta: { label: "Bus 91 Timetable", url: "https://lanstrafikennorrbotten.se/" },
      },
    ];
  }

  // 2. Kiruna Airport (KRN) ⇄ Abisko / Björkliden / Riksgränsen / Låktatjåkka
  if (
    pair.has("krn") &&
    (isAbiskoStop(from) || isAbiskoStop(to) || isValleyWest(from) || isValleyWest(to))
  ) {
    const other = from === "krn" ? to : from;
    const isFar = other === "riksgransen" || other === "laktatjakka";
    const stopAdvice =
      other === "stf"
        ? "Drops directly outside STF Abisko Turiststation reception."
        : other === "ostra"
          ? "Drops right by Abisko Mountain Lodge, Guesthouse & Abisko.net."
          : `Direct E10 drop-off at ${stopInfo(other).shortLabel}.`;

    return [
      {
        id: "krn-shuttle",
        badge: "Direct · Timed to Flights",
        badgeTone: "best",
        icon: "bus",
        title: "Visit Abisko Airport Shuttle",
        durationMin: isFar ? 115 : 85,
        durationLabel: isFar ? "1h 55m" : "1h 25m",
        priceMin: 395,
        priceMax: 595,
        scenicScore: 3,
        frequency: "Flight-timed",
        booking: "Book 48h ahead",
        legs: [
          {
            mode: "bus",
            label: "Direct E10 shuttle",
            duration: isFar ? "1h 55m" : "1h 25m",
          },
        ],
        steps: `${originLabel} arrivals → direct E10 coach → ${destLabel}`,
        tip: `${stopAdvice} No walk-up shuttles wait outside Kiruna Airport — reserve ahead.`,
        winterTip: "Shuttle waits for delayed winter flights and has heated ski/boot storage.",
        luggageNote: "Add ski bags or pulka sleds during booking so luggage space is reserved.",
        cta: { label: "Book Airport Shuttle", url: "https://www.visitabisko.com/" },
      },
      {
        id: "krn-taxi",
        badge: "Door-to-Door Car",
        badgeTone: "private",
        icon: "taxi",
        title: "Pre-Booked Private Taxi / Minivan",
        durationMin: isFar ? 95 : 75,
        durationLabel: isFar ? "1h 35m" : "1h 15m",
        priceMin: 2400,
        priceMax: 2800,
        perCar: true,
        scenicScore: 4,
        frequency: "On demand",
        booking: "Pre-book fixed rate",
        legs: [
          {
            mode: "taxi",
            label: "Private 1–8 seat car",
            duration: isFar ? "1h 35m" : "1h 15m",
          },
        ],
        steps: `Direct door-to-door pickup between ${originLabel} and ${destLabel}`,
        tip: "No Uber or street taxi rank in Abisko. For 4–6 travelers, a private car often beats individual shuttle seats!",
        winterTip: "Local Arctic drivers run studded tires and adjust pickup if flights are delayed.",
        cta: { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
        phone: "+46705923104",
      },
      {
        id: "krn-public",
        badge: "Lowest Cost",
        badgeTone: "budget",
        icon: "train",
        title: "Flygbussen + SJ Arctic Train",
        durationMin: isFar ? 145 : 115,
        durationLabel: isFar ? "2h 25m" : "1h 55m",
        priceMin: 160,
        priceMax: 250,
        scenicScore: 5,
        frequency: "2–3× daily",
        booking: "SJ + card on bus",
        legs:
          from === "krn"
            ? [
                { mode: "bus", label: "Flygbussen", duration: "15m" },
                { mode: "train", label: "SJ train", duration: isFar ? "1h 35m" : "1h 12m" },
              ]
            : [
                { mode: "train", label: "SJ train", duration: isFar ? "1h 35m" : "1h 12m" },
                { mode: "bus", label: "Flygbussen", duration: "15m" },
              ],
        steps:
          from === "krn"
            ? `KRN → Flygbussen to Kiruna C → SJ Train → ${destLabel}`
            : `${originLabel} → SJ Train to Kiruna C → Flygbussen → KRN`,
        tip: "Check connection buffer — public trains and buses do not wait for delayed flights.",
        summerTip: "Beautiful lakeside rail approach along Torneträsk as you enter the mountains.",
        cta: { label: "SJ Train Tickets", url: "https://www.sj.se/en" },
      },
    ];
  }

  // 3. Stockholm / Arlanda ⇄ North
  if (pair.has("stockholm")) {
    const other = from === "stockholm" ? to : from;
    const exactStation =
      other === "stf"
        ? "Select 'Abisko Turiststation' — stops steps from STF & Kungsleden."
        : other === "ostra"
          ? "Select 'Abisko Östra' — village stop for lodges & GF supermarket."
          : `Direct night train service to ${stopInfo(other).shortLabel}.`;

    return [
      {
        id: "sthlm-fly",
        badge: "Fastest Total",
        badgeTone: "best",
        icon: "flight",
        title: "Fly ARN ⇄ Kiruna (KRN) + Shuttle",
        durationMin: 215,
        durationLabel: "3h 35m total",
        priceMin: 1595,
        priceMax: 3195,
        scenicScore: 3,
        frequency: "2–4× daily",
        booking: "Book flight + shuttle",
        legs:
          from === "stockholm"
            ? [
                { mode: "flight", label: "SAS / Norwegian", duration: "1h 35m" },
                { mode: "bus", label: "E10 shuttle", duration: "1h 25m" },
              ]
            : [
                { mode: "bus", label: "E10 shuttle", duration: "1h 25m" },
                { mode: "flight", label: "SAS / Norwegian", duration: "1h 35m" },
              ],
        steps:
          from === "stockholm"
            ? `Stockholm Arlanda (ARN) → Kiruna (KRN) → Shuttle → ${destLabel}`
            : `${originLabel} → Shuttle → Kiruna (KRN) → Arlanda (ARN)`,
        tip: "Pre-book your KRN ↔ Abisko shuttle at least 48 hours before departure.",
        luggageNote: "Ski equipment counts as special sports baggage on most airlines.",
        cta: { label: "SAS Flights", url: "https://www.flysas.com/" },
      },
      {
        id: "sthlm-sleeper",
        badge: "Iconic Overnight Rail",
        badgeTone: "scenic",
        icon: "train",
        title: "SJ Night Train 94 / 93 (Sleeper)",
        durationMin: 1035,
        durationLabel: "17h 15m overnight",
        priceMin: 795,
        priceMax: 1950,
        scenicScore: 5,
        frequency: "Daily overnight",
        booking: "Book 2–3 mo early",
        legs: [{ mode: "train", label: "Direct sleeper cabin", duration: "17h 15m" }],
        steps: `${originLabel} → overnight sleeper north → ${destLabel}`,
        tip: `${exactStation} Saves one hotel night and arrives right in the valley.`,
        winterTip: "Wake up to snowy Arctic birch forest — occasional aurora visible from the corridor window!",
        summerTip: "Roll north through endless golden dawn light across Swedish Lapland.",
        luggageNote: "No strict airline weight fees; ideal for winter packs and touring skis.",
        cta: { label: "Book Sleeper on SJ.se", url: "https://www.sj.se/en" },
      },
    ];
  }

  // 4. Narvik (Norway) ⇄ Swedish Valley / Kiruna
  if (pair.has("narvik")) {
    const close = pair.has("riksgransen") || pair.has("laktatjakka") || pair.has("bjorkliden");
    return [
      {
        id: "narvik-train",
        badge: "Iconic Fjord Railway",
        badgeTone: "scenic",
        icon: "train",
        title: "Arctic Circle Train (Ofoten Line)",
        durationMin: close ? 65 : pair.has("kiruna") ? 175 : 90,
        durationLabel: close ? "55m – 1h 15m" : pair.has("kiruna") ? "2h 55m" : "1h 30m",
        priceMin: 120,
        priceMax: 240,
        scenicScore: 5,
        frequency: "2× daily",
        booking: "SJ / Vy app",
        legs: [{ mode: "train", label: "Ofoten mountain-fjord rail", duration: close ? "~1h" : "1h 30m" }],
        steps: `${originLabel} → cliffside fjord line → ${destLabel}`,
        tip: "Sit on the left heading west to Narvik (right heading east to Abisko) for dramatic Rombaksfjord drops.",
        winterTip: "Much more reliable than highway E10 during heavy Bjørnfjell snowstorms.",
        summerTip: "World-class views of waterfalls, granite walls, and deep Atlantic fjords.",
        cta: { label: "Book on SJ.se", url: "https://www.sj.se/en" },
      },
      {
        id: "narvik-taxi",
        badge: "Door-to-Door E10",
        badgeTone: "private",
        icon: "taxi",
        title: "Cross-Border Private Transfer",
        durationMin: close ? 45 : 70,
        durationLabel: close ? "40–50 min" : "1h 10m",
        priceMin: 2200,
        priceMax: 2800,
        perCar: true,
        scenicScore: 4,
        frequency: "On demand",
        booking: "Pre-book fixed rate",
        legs: [{ mode: "taxi", label: "E10 border highway", duration: close ? "45 min" : "1h 10m" }],
        steps: `${originLabel} → E10 over Bjørnfjell pass → ${destLabel}`,
        tip: "Carry passport/national ID when crossing the Swedish–Norwegian border.",
        winterTip: "Check Trafikverket — Bjørnfjell pass can occasionally close briefly in blizzards.",
        cta: { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
        phone: "+46705923104",
      },
    ];
  }

  // 5. ICEHOTEL (Jukkasjärvi)
  if (pair.has("icehotel")) {
    const shortLeg = pair.has("kiruna") || pair.has("krn");
    return [
      {
        id: "icehotel-transfer",
        badge: "Direct Door-to-Door",
        badgeTone: "best",
        icon: "bus",
        title: "Shared Transfer / Excursion Bus",
        durationMin: shortLeg ? 22 : 100,
        durationLabel: shortLeg ? "20–25 min" : "1h 40m",
        priceMin: shortLeg ? 250 : 595,
        priceMax: shortLeg ? 350 : 750,
        scenicScore: 3,
        frequency: "Daily in season",
        booking: "Pre-book online",
        legs: [{ mode: "bus", label: "Direct minibus", duration: shortLeg ? "22 min" : "1h 40m" }],
        steps: `${originLabel} → Jukkasjärvi (Torne River) → ${destLabel}`,
        tip: "Combine an ICEHOTEL visit smoothly on arrival or departure day via Kiruna.",
        cta: { label: "Visit Abisko Transfers", url: "https://www.visitabisko.com/" },
      },
      {
        id: "icehotel-public",
        badge: "Public Transit",
        badgeTone: "budget",
        icon: "train",
        title: "SJ Train + Local Bus 501",
        durationMin: 135,
        durationLabel: "~2h 15m",
        priceMin: 180,
        priceMax: 260,
        scenicScore: 3,
        frequency: "2–3× daily",
        booking: "SJ + card on bus",
        legs: [
          { mode: "train", label: "SJ Train", duration: "1h 12m" },
          { mode: "bus", label: "Bus 501", duration: "25 min" },
        ],
        steps: `${originLabel} ⇄ Kiruna C (Train) ⇄ Bus 501 → ${destLabel}`,
        tip: "Allow extra time switching from Kiruna railway station to Kiruna bus terminal.",
        cta: { label: "Check SJ.se", url: "https://www.sj.se/en" },
      },
    ];
  }

  // 6. Local Valley & Kiruna City legs (including Låktatjåkka / Trollsjön!)
  const isKirunaLeg = pair.has("kiruna");
  const isLakta = pair.has("laktatjakka");
  const isRiks = pair.has("riksgransen");
  const trainMin = isKirunaLeg ? 72 : isRiks ? 32 : isLakta ? 21 : 9;
  const busMin = isKirunaLeg ? 85 : isRiks ? 38 : isLakta ? 25 : 12;

  const opts: RoutePlanOption[] = [
    {
      id: "valley-train",
      badge: isLakta ? "Direct to Trailhead" : "Easiest · Car-Free",
      badgeTone: "best",
      icon: "train",
      title: "SJ / Vy Regional Arctic Train",
      durationMin: trainMin,
      durationLabel: formatDuration(trainMin),
      priceMin: isKirunaLeg ? 110 : 65,
      priceMax: isKirunaLeg ? 180 : 110,
      scenicScore: 5,
      frequency: "2–3× daily",
      booking: "SJ app ahead",
      legs: [{ mode: "train", label: "Malmbanan rail", duration: formatDuration(trainMin) }],
      steps: `${originLabel} → Torneträsk lakeside rail → ${destLabel}`,
      tip: isLakta
        ? "Låktatjåkka halt puts you right at the Kärkevagge valley trail to Trollsjön (9.5 km RT) — double-check your return train!"
        : "No ticket booth on platforms — buy digitally in the SJ app before boarding.",
      winterTip: isLakta
        ? "Kärkevagge valley is high-avalanche terrain in winter — summer/autumn hike only unless guided on skis."
        : "Warm, scenic, and unaffected by icy E10 conditions.",
      cta: { label: "Timetable & Ticket (SJ)", url: "https://www.sj.se/en" },
    },
    {
      id: "valley-bus91",
      badge: "Public Coach",
      badgeTone: "budget",
      icon: "bus",
      title: "Länstrafiken Norrbotten — Bus 91",
      durationMin: busMin,
      durationLabel: formatDuration(busMin),
      priceMin: isKirunaLeg ? 165 : 55,
      priceMax: isKirunaLeg ? 185 : 95,
      scenicScore: 4,
      frequency: "1–2× daily",
      booking: "Tap card on board",
      legs: [{ mode: "bus", label: "Bus 91 (E10)", duration: formatDuration(busMin) }],
      steps: `${originLabel} E10 stop → ${destLabel}`,
      tip: "Pay onboard with Visa/Mastercard or the Länstrafiken Norrbotten app.",
      cta: { label: "Bus 91 Schedule", url: "https://lanstrafikennorrbotten.se/" },
    },
  ];

  if (!isLakta) {
    opts.push({
      id: "valley-taxi",
      badge: "Flexible Timing",
      badgeTone: "private",
      icon: "taxi",
      title: "Pre-Booked Valley Taxi",
      durationMin: isKirunaLeg ? 70 : isRiks ? 30 : 10,
      durationLabel: isKirunaLeg ? "1h 10m" : isRiks ? "30 min" : "10 min",
      priceMin: isKirunaLeg ? 2400 : isRiks ? 950 : 450,
      priceMax: isKirunaLeg ? 2700 : isRiks ? 1200 : 600,
      perCar: true,
      scenicScore: 3,
      frequency: "On demand",
      booking: "Pre-book ahead",
      legs: [
        {
          mode: "taxi",
          label: "Private car",
          duration: isKirunaLeg ? "1h 10m" : isRiks ? "30 min" : "10 min",
        },
      ],
      steps: `Door-to-door pickup at ${originLabel} → ${destLabel}`,
      tip: "Great when traveling outside train hours or carrying ski bags between Abisko and Björkliden.",
      cta: { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
      phone: "+46705923104",
    });
  }

  return opts;
}

function ModeGlyph({ icon, className = "h-4 w-4" }: { icon: RouteLeg["mode"]; className?: string }) {
  if (icon === "train") return <TrainFront strokeWidth={2} className={className} />;
  if (icon === "bus") return <Bus strokeWidth={2} className={className} />;
  if (icon === "taxi") return <CarTaxiFront strokeWidth={2} className={className} />;
  if (icon === "flight") return <Plane strokeWidth={2} className={className} />;
  return <Footprints strokeWidth={2} className={className} />;
}

function modeColors(icon: RouteLeg["mode"]): { bg: string; fg: string; dot: string } {
  if (icon === "train") return { bg: "rgba(18,79,124,0.12)", fg: "#124f7c", dot: "#124f7c" };
  if (icon === "bus") return { bg: "rgba(15,118,110,0.12)", fg: "#0f766e", dot: "#0f766e" };
  if (icon === "flight") return { bg: "rgba(2,132,199,0.12)", fg: "#0369a1", dot: "#0369a1" };
  if (icon === "walk") return { bg: "rgba(22,101,52,0.12)", fg: "#166534", dot: "#166534" };
  return { bg: "rgba(71,85,105,0.12)", fg: "#334155", dot: "#475569" };
}

function badgeColors(tone: RoutePlanOption["badgeTone"]): { bg: string; fg: string } {
  if (tone === "best") return { bg: "var(--accent-go-soft)", fg: "var(--accent-go)" };
  if (tone === "scenic") return { bg: "var(--season-primary-soft)", fg: "var(--season-primary)" };
  if (tone === "budget") return { bg: "var(--accent-wait-soft)", fg: "var(--accent-wait)" };
  return { bg: "var(--bg-surface-elevated)", fg: "var(--text-secondary)" };
}

function perPersonEstimate(opt: RoutePlanOption, party: PartySize): {
  min: number;
  max: number;
  totalMin: number;
  totalMax: number;
} {
  if (opt.perCar) {
    return {
      min: Math.round(opt.priceMin / party),
      max: Math.round(opt.priceMax / party),
      totalMin: opt.priceMin,
      totalMax: opt.priceMax,
    };
  }
  return {
    min: opt.priceMin,
    max: opt.priceMax,
    totalMin: opt.priceMin * party,
    totalMax: opt.priceMax * party,
  };
}

function formatSekRange(min: number, max: number): string {
  if (min === 0 && max === 0) return "Free";
  if (min === max) return `~${min.toLocaleString("en-US")} SEK`;
  return `~${min.toLocaleString("en-US")}–${max.toLocaleString("en-US")} SEK`;
}

export function TransportRoutePlanner({
  activeSeason = "winter",
}: {
  activeSeason?: SeasonId;
}) {
  const [fromStop, setFromStop] = useState<TravelStopId | "">("");
  const [toStop, setToStop] = useState<TravelStopId | "">("");
  const [party, setParty] = useState<PartySize>(2);
  const [sortMode, setSortMode] = useState<SortMode>("best");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const isWinterLike = activeSeason === "winter" || activeSeason === "spring";
  const hasRoute = Boolean(fromStop && toStop && fromStop !== toStop);

  const handleSwap = () => {
    if (!fromStop && !toStop) return;
    setFromStop(toStop);
    setToStop(fromStop);
    setExpandedId(null);
  };

  const handleChangeFrom = (next: TravelStopId | "") => {
    if (next && next === toStop) setToStop(fromStop);
    setFromStop(next);
    setExpandedId(null);
  };

  const handleChangeTo = (next: TravelStopId | "") => {
    if (next && next === fromStop) setFromStop(toStop);
    setToStop(next);
    setExpandedId(null);
  };

  const rawRoutes = useMemo(
    () => (fromStop && toStop && fromStop !== toStop ? buildRoutesBetween(fromStop, toStop) : []),
    [fromStop, toStop]
  );

  const sortedRoutes = useMemo(() => {
    const list = [...rawRoutes];
    if (sortMode === "fastest") {
      list.sort((x, y) => x.durationMin - y.durationMin);
    } else if (sortMode === "cheapest") {
      list.sort(
        (x, y) => perPersonEstimate(x, party).min - perPersonEstimate(y, party).min
      );
    } else if (sortMode === "scenic") {
      list.sort((x, y) => y.scenicScore - x.scenicScore);
    }
    return list;
  }, [rawRoutes, sortMode, party]);

  const summary = useMemo(() => {
    if (!rawRoutes.length || !fromStop || !toStop) return null;
    const fastest = rawRoutes.reduce((acc, r) =>
      r.durationMin < acc.durationMin ? r : acc
    );
    const cheapest = rawRoutes.reduce((acc, r) =>
      perPersonEstimate(r, party).min < perPersonEstimate(acc, party).min ? r : acc
    );
    const cheapestVal = perPersonEstimate(cheapest, party).min;
    return {
      fastest: fastest.durationLabel,
      cheapest: cheapestVal === 0 ? "Free" : `~${cheapestVal.toLocaleString("en-US")} SEK`,
      distance: computeDistanceLabel(fromStop, toStop),
    };
  }, [rawRoutes, fromStop, toStop, party]);

  const fromInfo = fromStop ? stopInfo(fromStop) : null;
  const toInfo = toStop ? stopInfo(toStop) : null;

  // Detect if private taxi is cheaper per person than shuttle for current group size
  const shuttleOpt = rawRoutes.find((r) => !r.perCar && r.icon === "bus" && r.priceMin >= 300);
  const taxiOpt = rawRoutes.find((r) => r.perCar);
  const groupTaxiWins =
    Boolean(shuttleOpt && taxiOpt) &&
    perPersonEstimate(taxiOpt!, party).min <= perPersonEstimate(shuttleOpt!, party).max;

  return (
    <section
      id="transport-ab-planner"
      aria-label="A to B transport route planner"
      className="space-y-3"
    >
      {/* Clean Header */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <p className="mono-num text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--season-primary)]">
            Route &amp; fare planner
          </p>
          <h2 className="font-display mt-0.5 text-[21px] leading-tight font-semibold text-[var(--text-primary)]">
            Travel Planner
          </h2>
        </div>
        <span
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--text-secondary)]"
        >
          {isWinterLike ? (
            <Snowflake strokeWidth={2} className="h-3 w-3 text-[var(--season-primary)]" />
          ) : (
            <Sun strokeWidth={2} className="h-3 w-3 text-[var(--season-primary)]" />
          )}
          <span className="capitalize">{activeSeason} tips</span>
        </span>
      </div>

      {/* Main Transit Input Card */}
      <div className="surface-card space-y-3 overflow-hidden p-3.5">
        <div className="relative">
          <div className="flex items-stretch gap-3">
            {/* Vertical rail dot -> dashed line -> square */}
            <div className="flex flex-col items-center py-3.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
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

            {/* Origin / Destination selectors */}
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
                  onChange={(e) => handleChangeFrom(e.target.value as TravelStopId | "")}
                  className={`mt-0.5 w-full appearance-none bg-transparent text-[14px] font-bold focus:outline-none ${
                    fromStop ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  <option value="">Choose starting point…</option>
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
                  aria-label="To"
                  value={toStop}
                  onChange={(e) => handleChangeTo(e.target.value as TravelStopId | "")}
                  className={`mt-0.5 w-full appearance-none bg-transparent text-[14px] font-bold focus:outline-none ${
                    toStop ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  <option value="">Choose destination…</option>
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

          <button
            type="button"
            id="transport-swap-btn"
            onClick={handleSwap}
            disabled={!fromStop && !toStop}
            aria-label="Swap origin and destination"
            title="Swap From and To"
            className="absolute top-1/2 right-0 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-[var(--season-primary)] shadow-sm transition-transform active:scale-90 disabled:opacity-40"
          >
            <ArrowUpDown strokeWidth={2.1} className="h-4 w-4" />
          </button>
        </div>

        {/* Party Size Selector (live per-person fare calculator) */}
        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
            <Users strokeWidth={2} className="h-3.5 w-3.5 text-[var(--season-primary)]" />
            <span>Travelers</span>
          </span>
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-surface-subtle)] p-0.5">
            {([1, 2, 4, 6] as const).map((n) => {
              const active = party === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setParty(n)}
                  className="mono-num rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-colors"
                  style={{
                    background: active ? "var(--season-primary)" : "transparent",
                    color: active ? "var(--season-ink)" : "var(--text-secondary)",
                  }}
                >
                  {n === 1 ? "Solo" : `${n}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1-Tap Popular Route Chips */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] pt-3">
          {QUICK_PRESETS.map((p) => {
            const active = fromStop === p.from && toStop === p.to;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setFromStop(p.from);
                  setToStop(p.to);
                  setExpandedId(null);
                }}
                className="shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition-colors"
                style={{
                  background: active
                    ? "var(--text-primary)"
                    : "var(--bg-surface-subtle)",
                  color: active ? "var(--bg-surface-solid)" : "var(--text-secondary)",
                  borderColor: active ? "var(--text-primary)" : "var(--border-subtle)",
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Quick-Compare Summary Bar */}
      {summary && (
        <div className="grid grid-cols-3 gap-2">
          <div className="surface-card rounded-2xl px-2.5 py-2 text-center">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Fastest
            </p>
            <p className="mono-num mt-0.5 text-[12px] font-extrabold text-[var(--text-primary)]">
              {summary.fastest}
            </p>
          </div>
          <div className="surface-card rounded-2xl px-2.5 py-2 text-center">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              From / person
            </p>
            <p className="mono-num mt-0.5 text-[12px] font-extrabold text-[var(--season-primary)]">
              {summary.cheapest}
            </p>
          </div>
          <div className="surface-card rounded-2xl px-2.5 py-2 text-center">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Distance
            </p>
            <p className="mono-num mt-0.5 text-[12px] font-extrabold text-[var(--text-primary)]">
              {summary.distance}
            </p>
          </div>
        </div>
      )}

      {/* Sort Bar */}
      {hasRoute && fromInfo && toInfo && (
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1">
            {(
              [
                { id: "best", label: "Best" },
                { id: "fastest", label: "Fastest" },
                { id: "cheapest", label: "Cheapest" },
                { id: "scenic", label: "Scenic" },
              ] as const
            ).map((s) => {
              const active = sortMode === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortMode(s.id)}
                  className="rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-colors"
                  style={{
                    background: active
                      ? "color-mix(in srgb, var(--season-primary) 14%, transparent 86%)"
                      : "transparent",
                    color: active ? "var(--season-primary)" : "var(--text-muted)",
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          <span className="mono-num text-[10px] font-semibold text-[var(--text-muted)]">
            {fromInfo.code} → {toInfo.code}
          </span>
        </div>
      )}

      {/* Group Taxi Smart Tip */}
      {groupTaxiWins && (
        <div
          className="flex items-start gap-2 rounded-2xl border px-3 py-2 text-[11px] leading-snug"
          style={{
            background: "var(--accent-go-soft)",
            borderColor: "color-mix(in srgb, var(--accent-go) 28%, transparent 72%)",
            color: "var(--text-primary)",
          }}
        >
          <Sparkles strokeWidth={2} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-go)]" />
          <span>
            <strong>Smart tip for {party}:</strong> splitting a private taxi costs about the same (or less) per person than individual shuttle tickets — with door-to-door pickup.
          </span>
        </div>
      )}

      {/* Rich Route Option Cards */}
      <div className="space-y-2.5">
        {sortedRoutes.map((opt) => {
          const b = badgeColors(opt.badgeTone);
          const mc = modeColors(opt.icon);
          const est = perPersonEstimate(opt, party);
          const isOpen = expandedId === opt.id;
          const activeSeasonTip = isWinterLike ? opt.winterTip : opt.summerTip;

          return (
            <article
              key={opt.id}
              className="surface-card overflow-hidden rounded-[20px]"
            >
              <button
                type="button"
                onClick={() => setExpandedId((prev) => (prev === opt.id ? null : opt.id))}
                aria-expanded={isOpen}
                className="block w-full space-y-2.5 p-3.5 text-left"
              >
                {/* Header Row: Mode Icon + Title + Price */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ background: mc.bg, color: mc.fg }}
                    >
                      <ModeGlyph icon={opt.icon} className="h-[18px] w-[18px]" />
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
                  <div className="shrink-0 text-right">
                    <p className="mono-num text-[13px] font-extrabold text-[var(--season-primary)]">
                      {est.min === 0 ? "Free" : `~${est.min.toLocaleString("en-US")} kr`}
                    </p>
                    <p className="text-[9.5px] font-medium text-[var(--text-muted)]">
                      {party === 1 ? "per person" : `pp · ${formatSekRange(est.totalMin, est.totalMax)}`}
                    </p>
                  </div>
                </div>

                {/* Visual Leg-by-Leg Timeline */}
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--bg-surface-subtle)] px-2.5 py-2 text-[10.5px]">
                  <span className="mono-num font-bold text-[var(--text-primary)]">
                    {fromInfo?.code}
                  </span>
                  {opt.legs.map((leg, i) => {
                    const lc = modeColors(leg.mode);
                    return (
                      <div key={`${opt.id}-leg-${i}`} className="flex items-center gap-1.5">
                        <span className="h-0.5 w-3 rounded-full bg-[var(--border-strong)]" />
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold"
                          style={{ background: lc.bg, color: lc.fg }}
                        >
                          <ModeGlyph icon={leg.mode} className="h-2.5 w-2.5" />
                          <span>{leg.label}</span>
                          <span className="mono-num opacity-80">· {leg.duration}</span>
                        </span>
                        <span className="h-0.5 w-3 rounded-full bg-[var(--border-strong)]" />
                      </div>
                    );
                  })}
                  <span className="mono-num font-bold text-[var(--text-primary)]">
                    {toInfo?.code}
                  </span>
                </div>

                {/* Quick Meta Strip + Expand Chevron */}
                <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--text-muted)]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                    <span className="inline-flex items-center gap-1 text-[var(--text-primary)]">
                      <Clock strokeWidth={2} className="h-3 w-3 text-[var(--season-primary)]" />
                      {opt.durationLabel}
                    </span>
                    <span>{opt.frequency}</span>
                    <span>· {opt.booking}</span>
                  </div>
                  <span className="shrink-0">
                    {isOpen ? (
                      <ChevronUp strokeWidth={2} className="h-4 w-4" />
                    ) : (
                      <ChevronDown strokeWidth={2} className="h-4 w-4" />
                    )}
                  </span>
                </div>
              </button>

              {/* Expanded Details */}
              {isOpen && (
                <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-xs">
                  <p className="font-semibold text-[var(--text-primary)]">
                    {opt.steps}
                  </p>
                  <p className="leading-relaxed text-[var(--text-secondary)]">
                    {opt.tip}
                  </p>

                  {activeSeasonTip && (
                    <p
                      className="rounded-xl border px-3 py-2 text-[11px] leading-snug text-[var(--text-secondary)]"
                      style={{
                        background: "color-mix(in srgb, var(--season-soft) 55%, var(--bg-surface-solid) 45%)",
                        borderColor: "color-mix(in srgb, var(--season-primary) 22%, var(--border-subtle) 78%)",
                      }}
                    >
                      <strong className="font-bold capitalize text-[var(--season-primary)]">
                        {activeSeason} tip:{" "}
                      </strong>
                      {activeSeasonTip}
                    </p>
                  )}

                  {opt.luggageNote && (
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      <strong className="font-bold text-[var(--text-primary)]">
                        Luggage &amp; skis:{" "}
                      </strong>
                      {opt.luggageNote}
                    </p>
                  )}

                  <div className="mono-num flex items-center gap-1.5 text-[10.5px] font-semibold text-[var(--text-muted)]">
                    <Navigation strokeWidth={2} className="h-3 w-3 text-[var(--season-primary)]" />
                    <span>
                      Est. {party === 1 ? "solo" : `${party} travelers`}: {formatSekRange(est.totalMin, est.totalMax)}
                      {opt.perCar ? " (total per vehicle)" : ` (${formatSekRange(opt.priceMin, opt.priceMax)} each)`}
                    </span>
                  </div>

                  {(opt.cta || opt.phone) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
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
                          className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2 text-[11px] font-bold text-[var(--text-primary)]"
                        >
                          <PhoneCall strokeWidth={1.9} className="h-3 w-3 text-[var(--season-primary)]" />
                          <span>Call Taxi</span>
                        </a>
                      )}
                    </div>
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
