import type { ExploreSubTabId, MainTabId, SeasonId } from "@/lib/types";
import { getSeasonalPhoto } from "@/lib/seasons";
import { HIKES } from "./hikes";
import { ACTIVITIES, SKI_OPTIONS } from "./skiAndActivities";
import { EAT_PLACES, STAY_PLACES } from "./stayAndEat";
import {
  GEAR_RENTALS,
  TRANSPORT_OPTIONS,
  type TransportCategory,
  type TransportRouteId,
} from "./natureAndPlan";

export type PlannerSection = "activities" | "stay-eat" | "transport" | "gear";
export type PlannerActivityKind = "all" | "hikes" | "tours" | "ski";
export type PlannerTimeBucket = "any" | "short" | "medium" | "long";
export type PlannerDifficulty = "any" | "easy" | "moderate" | "hard";
export type PlannerGuidance = "any" | "guided" | "self-guided";
export type PlannerGearMode = "any" | "snowshoe" | "ski" | "foot";
export type PlannerStayEatFilter = "all" | "stay" | "eat" | "grocery";

export interface PlannerItem {
  id: string;
  rawId: string;
  section: PlannerSection;
  activityKinds: Exclude<PlannerActivityKind, "all">[];
  stayEatKind?: "stay" | "eat" | "grocery";
  hasSauna?: boolean;
  hasKitchen?: boolean;
  transportCategory?: TransportCategory;
  transportRoutes?: TransportRouteId[];
  title: string;
  subtitle: string;
  fullSummary: string;
  details?: string[];
  image: string;
  badge: string;
  operator?: string;
  timeLabel?: string;
  durationOrPrice: string;
  gearNote?: string;
  seasons: SeasonId[];
  timeBuckets?: Exclude<PlannerTimeBucket, "any">[];
  difficulty?: Exclude<PlannerDifficulty, "any">;
  difficultyLabel?: "Easy" | "Moderate" | "Challenging";
  guided: boolean;
  selfGuided: boolean;
  snowshoe: boolean;
  ski: boolean;
  onFoot: boolean;
  isStf: boolean;
  noCarNeeded: boolean;
  isFree: boolean;
  hikeId?: string;
  mapPinId?: string;
  targetTab: MainTabId;
  targetExploreSub?: ExploreSubTabId;
  externalUrl?: string;
  bookingLabel?: string;
  phone?: string;
  secondaryLinks?: { label: string; url: string }[];
  searchText: string;
}

export function normalizeSearchText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ALL_SEASONS: SeasonId[] = ["winter", "spring", "summer", "autumn"];

function hasWord(text: string, words: string[]): boolean {
  const norm = normalizeSearchText(text);
  return words.some((w) => norm.includes(w));
}

function mapHikeDifficulty(
  d: "Very Easy" | "Easy" | "Moderate" | "Challenging"
): {
  difficulty: Exclude<PlannerDifficulty, "any">;
  label: "Easy" | "Moderate" | "Challenging";
} {
  if (d === "Very Easy" || d === "Easy") {
    return { difficulty: "easy", label: "Easy" };
  }
  if (d === "Moderate") {
    return { difficulty: "moderate", label: "Moderate" };
  }
  return { difficulty: "hard", label: "Challenging" };
}

function mapHikeTimeBuckets(
  under2h: boolean,
  duration: string
): Exclude<PlannerTimeBucket, "any">[] {
  if (under2h) return ["short"];
  const d = duration.toLowerCase();
  if (
    d.includes("4–") ||
    d.includes("5") ||
    d.includes("6") ||
    d.includes("full")
  ) {
    return ["long"];
  }
  return ["medium"];
}

function mapActivityTimeAndDifficulty(id: string): {
  timeBuckets: Exclude<PlannerTimeBucket, "any">[];
  difficulty: Exclude<PlannerDifficulty, "any">;
  difficultyLabel: "Easy" | "Moderate" | "Challenging";
} {
  switch (id) {
    case "sauna-ice-plunge":
      return {
        timeBuckets: ["short"],
        difficulty: "easy",
        difficultyLabel: "Easy",
      };
    case "snowshoe-safari":
    case "northern-lights-tours":
    case "aurora-sky-station":
    case "husky-sledding":
    case "ice-fishing":
    case "midnight-sun-lake":
      return {
        timeBuckets: ["medium"],
        difficulty: "easy",
        difficultyLabel: "Easy",
      };
    case "stf-ski-lessons":
      return {
        timeBuckets: ["medium", "long"],
        difficulty: "easy",
        difficultyLabel: "Easy",
      };
    case "ice-climbing":
    case "snowmobiling":
      return {
        timeBuckets: ["medium"],
        difficulty: "moderate",
        difficultyLabel: "Moderate",
      };
    case "sami-culture-tours":
      return {
        timeBuckets: ["long"],
        difficulty: "easy",
        difficultyLabel: "Easy",
      };
    case "summer-guided-hike":
      return {
        timeBuckets: ["medium", "long"],
        difficulty: "moderate",
        difficultyLabel: "Moderate",
      };
    default:
      return {
        timeBuckets: ["medium"],
        difficulty: "moderate",
        difficultyLabel: "Moderate",
      };
  }
}

export function buildPlannerCatalog(activeSeason: SeasonId): PlannerItem[] {
  const items: PlannerItem[] = [];
  const isSnow = activeSeason === "winter" || activeSeason === "spring";

  // 1. All 11 Hikes & Trails (Activities)
  for (const h of HIKES) {
    const seasonGear = h.gearBySeason[activeSeason] ?? h.winterNote;
    const combinedGear = `${h.winterNote} ${Object.values(h.gearBySeason).join(" ")}`;
    const snowshoe = hasWord(combinedGear, ["snowshoe", "snowshoes"]);
    const ski = hasWord(combinedGear, ["ski", "skis", "touring"]);
    const isStf =
      h.hub === "turiststation" ||
      hasWord(`${h.trailhead} ${h.localTip} ${h.summary}`, ["stf", "naturum"]);
    const title = isSnow && h.winterName ? h.winterName : h.name;
    const diff = mapHikeDifficulty(h.difficulty);
    const timeBuckets = mapHikeTimeBuckets(h.under2h, h.duration);

    items.push({
      id: `hike-${h.id}`,
      rawId: h.id,
      section: "activities",
      activityKinds: ["hikes"],
      title,
      subtitle: h.subtitle,
      fullSummary: h.summary,
      details: h.highlights,
      image: getSeasonalPhoto(h.image, activeSeason, h.seasonalImages),
      badge: `Self-guided · ${h.distanceKm}`,
      operator: isStf ? "Starts at STF Turiststation" : h.trailhead,
      timeLabel: h.duration,
      durationOrPrice: `${h.distanceKm} · +${h.elevationGainM} m · Free`,
      gearNote: `${seasonGear} ${h.localTip}`,
      seasons: h.seasons,
      timeBuckets,
      difficulty: diff.difficulty,
      difficultyLabel: diff.label,
      guided: false,
      selfGuided: true,
      snowshoe,
      ski,
      onFoot: true,
      isStf,
      noCarNeeded: h.noCarNeeded,
      isFree: true,
      hikeId: h.id,
      mapPinId: h.mapPointId,
      targetTab: "explore",
      targetExploreSub: "hikes",
      searchText: normalizeSearchText(
        [
          h.name,
          h.winterName ?? "",
          h.subtitle,
          h.tag,
          h.trailhead,
          h.difficulty,
          diff.label,
          h.duration,
          h.summary,
          h.localTip,
          h.winterNote,
          combinedGear,
          h.highlights.join(" "),
          h.seasons.join(" "),
          "hike trail walk self-guided free gpx",
          isStf ? "stf turiststation" : "",
          snowshoe ? "snowshoe snowshoes" : "",
          ski ? "ski skiing touring" : "",
        ].join(" ")
      ),
    });
  }

  // 2. Guided Tours, Lessons & Experiences (Activities)
  for (const act of ACTIVITIES) {
    const raw = `${act.name} ${act.provider ?? ""} ${act.summary} ${act.insiderTip}`;
    const isStf = hasWord(raw, [
      "stf",
      "fjallboden",
      "turiststation",
      "sky station",
    ]);
    const snowshoe = hasWord(raw, ["snowshoe", "snowshoes"]);
    const ski = hasWord(raw, ["ski", "skiing", "touring", "turskidakning"]);
    const isHikeActivity =
      act.id === "snowshoe-safari" || act.id === "summer-guided-hike";
    const isSkiActivity = act.id === "stf-ski-lessons";
    const isSaunaOrLift =
      act.id === "sauna-ice-plunge" || act.id === "aurora-sky-station";
    const isFreeOption = hasWord(act.priceGuide, ["free", "included"]);
    const td = mapActivityTimeAndDifficulty(act.id);

    const activityKinds: Exclude<PlannerActivityKind, "all">[] = ["tours"];
    if (isHikeActivity) activityKinds.push("hikes");
    if (isSkiActivity) activityKinds.push("ski");

    const mapPinId =
      act.id === "aurora-sky-station"
        ? "map-aurora-skystation"
        : act.id === "sauna-ice-plunge"
          ? "map-aurora-shore"
          : act.id === "northern-lights-tours"
            ? "map-aurora-shore"
            : isStf
              ? "map-stf"
              : undefined;

    items.push({
      id: `act-${act.id}`,
      rawId: act.id,
      section: "activities",
      activityKinds,
      title: act.name,
      subtitle: act.provider ?? act.summary,
      fullSummary: act.summary,
      image: getSeasonalPhoto(act.image, activeSeason, act.seasonalImages),
      badge: isSaunaOrLift ? "Experience" : "Guided",
      operator: act.provider,
      timeLabel: act.duration,
      durationOrPrice: act.priceGuide,
      gearNote: act.insiderTip,
      seasons: act.seasons,
      timeBuckets: td.timeBuckets,
      difficulty: td.difficulty,
      difficultyLabel: td.difficultyLabel,
      guided: !isSaunaOrLift,
      selfGuided:
        isSaunaOrLift || hasWord(raw, ["rent", "independently", "rental"]),
      snowshoe,
      ski,
      onFoot:
        isHikeActivity ||
        act.id === "northern-lights-tours" ||
        act.id === "ice-climbing" ||
        act.id === "sami-culture-tours",
      isStf,
      noCarNeeded: act.noCarNeeded,
      isFree: isFreeOption,
      mapPinId,
      targetTab: "explore",
      targetExploreSub: "activities",
      externalUrl: act.bookingUrl,
      bookingLabel: act.bookingUrl ? "Book / Website" : undefined,
      searchText: normalizeSearchText(
        [
          act.name,
          act.category,
          act.provider ?? "",
          act.summary,
          act.insiderTip,
          act.priceGuide,
          act.duration,
          td.difficultyLabel,
          act.seasons.join(" "),
          "tour activity experience guided",
          isHikeActivity ? "hike trail walk" : "",
          isSkiActivity ? "ski lesson" : "",
          isStf ? "stf" : "",
        ].join(" ")
      ),
    });
  }

  // 3. Ski Options (Activities)
  for (const s of SKI_OPTIONS) {
    const raw = `${s.name} ${s.style} ${s.location} ${s.summary} ${s.tip}`;
    const isStf = hasWord(raw, ["stf", "fjallboden", "nuolja"]);
    const isHard = s.id === "nuolja-offpiste" || s.id === "riksgransen";
    const isEasy = s.id === "abisko-xc";
    const difficulty: Exclude<PlannerDifficulty, "any"> = isHard
      ? "hard"
      : isEasy
        ? "easy"
        : "moderate";
    const difficultyLabel: "Easy" | "Moderate" | "Challenging" = isHard
      ? "Challenging"
      : isEasy
        ? "Easy"
        : "Moderate";
    const timeBuckets: Exclude<PlannerTimeBucket, "any">[] =
      s.id === "abisko-xc"
        ? ["short", "medium"]
        : s.id === "riksgransen"
          ? ["long"]
          : ["medium", "long"];

    items.push({
      id: `ski-${s.id}`,
      rawId: s.id,
      section: "activities",
      activityKinds: ["ski"],
      title: s.name,
      subtitle: `${s.style} · ${s.level}`,
      fullSummary: s.summary,
      image: getSeasonalPhoto(s.image, activeSeason, s.seasonalImages),
      badge: `Ski · ${s.style}`,
      operator: isStf ? "STF Abisko · Shop Fjällboden" : s.location,
      timeLabel: s.id === "abisko-xc" ? "1.5 – 3 h" : "Half / Full day",
      durationOrPrice: s.seasonWindow,
      gearNote: s.tip,
      seasons: s.seasons,
      timeBuckets,
      difficulty,
      difficultyLabel,
      guided: hasWord(raw, ["guide", "lesson"]),
      selfGuided: true,
      snowshoe: false,
      ski: true,
      onFoot: false,
      isStf,
      noCarNeeded: true,
      isFree: s.id === "abisko-xc",
      mapPinId:
        s.id === "bjorkliden-resort"
          ? "map-bjorkliden-lifts"
          : s.id === "nuolja-offpiste"
            ? "map-nuolja-lift"
            : s.id === "riksgransen"
              ? "map-riksgransen-ski"
              : "map-fjallboden",
      targetTab: "explore",
      targetExploreSub: "ski",
      externalUrl: s.link?.url,
      bookingLabel: s.link?.label,
      searchText: normalizeSearchText(
        [
          s.name,
          s.style,
          s.location,
          s.level,
          difficultyLabel,
          s.summary,
          s.tip,
          s.seasons.join(" "),
          "ski skiing snow winter spring",
          isStf ? "stf" : "",
        ].join(" ")
      ),
    });
  }

  // 4. Stays & STF Mountain Huts (NO difficulty / NO activity duration!)
  for (const st of STAY_PLACES) {
    const isStf = hasWord(`${st.name} ${st.summary} ${st.type}`, ["stf"]);
    items.push({
      id: `stay-${st.id}`,
      rawId: st.id,
      section: "stay-eat",
      activityKinds: [],
      stayEatKind: "stay",
      hasSauna: st.hasSauna,
      hasKitchen: st.hasKitchen,
      title: st.name,
      subtitle: `${st.type} · ${st.hubLabel}`,
      fullSummary: st.summary,
      image: getSeasonalPhoto(st.image, activeSeason, st.seasonalImages),
      badge: st.isMountainHut
        ? `STF Mountain Hut · ${st.elevationM ?? ""} m`
        : `Stay · ${st.priceTier}`,
      operator: st.seasonOpen ?? st.walkToTrain,
      durationOrPrice: [
        st.beds ? st.beds.split("·")[0].trim() : "",
        st.hasSauna ? "Sauna" : "",
        st.hasRestaurant ? "Dining" : "",
        st.hasKitchen ? "Kitchen" : "",
      ]
        .filter(Boolean)
        .join(" · "),
      gearNote: st.bestFor,
      seasons: ALL_SEASONS,
      guided: false,
      selfGuided: true,
      snowshoe: false,
      ski: false,
      onFoot: false,
      isStf,
      noCarNeeded: true,
      isFree: false,
      mapPinId: st.mapPointId,
      targetTab: "explore",
      targetExploreSub: "stay",
      externalUrl: st.url,
      bookingLabel: st.isMountainHut ? "STF Cabin / Book" : "Book / Website",
      searchText: normalizeSearchText(
        [
          st.name,
          st.type,
          st.hubLabel,
          st.vibe,
          st.summary,
          st.bestFor,
          st.beds ?? "",
          st.seasonOpen ?? "",
          "stay hotel hostel cabin lodge sleep accommodation",
          st.isMountainHut ? "hut fjallstuga stuga mountain hut backcountry kungsleden" : "",
          st.hasSauna ? "sauna" : "",
          st.hasKitchen ? "kitchen self-catering" : "",
          st.hasRestaurant ? "restaurant dinner waffles" : "",
          isStf ? "stf" : "",
        ].join(" ")
      ),
    });
  }

  // 5. Dining, Cafés & Groceries (NO difficulty / NO activity duration!)
  for (const eat of EAT_PLACES) {
    const isStf = hasWord(`${eat.name} ${eat.hubLabel} ${eat.summary}`, [
      "stf",
      "turiststation",
      "sky station",
      "fjallboden",
    ]);
    const isGrocery = eat.kind === "Grocery";
    const isGearShop = eat.kind === "Gear & Trail Food";

    const mapPinId =
      eat.mapPointId ??
      (eat.id === "restaurant-lapporten"
        ? "map-rest-lapporten"
        : eat.id === "shop-fjallboden"
          ? "map-fjallboden"
          : undefined);

    const officialUrl =
      eat.id === "brasserie-fjallkoket"
        ? "https://abiskomountainlodge.se/"
        : eat.id === "restaurant-lapporten"
          ? "https://bjorkliden.com/en/"
          : isStf
            ? "https://www.swedishtouristassociation.com/facilities/stf-abisko-turiststation/"
            : undefined;

    items.push({
      id: `eat-${eat.id}`,
      rawId: eat.id,
      section: isGearShop ? "gear" : "stay-eat",
      activityKinds: [],
      stayEatKind: isGrocery ? "grocery" : "eat",
      title: eat.name,
      subtitle: `${eat.kind} · ${eat.hubLabel}`,
      fullSummary: eat.summary,
      image: getSeasonalPhoto(eat.image, activeSeason, eat.seasonalImages),
      badge: `${eat.kind} · ${eat.booking}`,
      operator: eat.hoursNote,
      durationOrPrice: `${eat.hubLabel} · ${eat.booking}`,
      gearNote: eat.mustKnow,
      seasons: ALL_SEASONS,
      guided: false,
      selfGuided: true,
      snowshoe: isGearShop,
      ski: isGearShop,
      onFoot: false,
      isStf,
      noCarNeeded: true,
      isFree: false,
      mapPinId,
      targetTab: "explore",
      targetExploreSub: "eat",
      externalUrl: officialUrl,
      bookingLabel: officialUrl ? "Website / Menu" : undefined,
      searchText: normalizeSearchText(
        [
          eat.name,
          eat.kind,
          eat.hubLabel,
          eat.booking,
          eat.summary,
          eat.mustKnow,
          "eat food dinner lunch breakfast fika coffee restaurant grocery",
          isGearShop ? "rent rental gear snowshoe skis boots spikes" : "",
          isStf ? "stf" : "",
        ].join(" ")
      ),
    });
  }

  // 6. Transport & Ticket Booking (Dedicated Transport section — NO difficulty!)
  for (const t of TRANSPORT_OPTIONS) {
    items.push({
      id: `travel-${t.id}`,
      rawId: t.id,
      section: "transport",
      activityKinds: [],
      transportCategory: t.category,
      transportRoutes: t.routes,
      title: t.title,
      subtitle: `${t.mode} · ${t.duration}`,
      fullSummary: t.summary,
      details: t.details,
      image: getSeasonalPhoto(
        t.category === "train"
          ? "./images/place-stf.jpg"
          : "./images/place-abisko-village.jpg",
        activeSeason
      ),
      badge: t.mode,
      operator: t.priceHint ?? t.frequency,
      durationOrPrice: t.duration,
      gearNote: t.bookingTip,
      seasons: ALL_SEASONS,
      guided: false,
      selfGuided: true,
      snowshoe: false,
      ski: false,
      onFoot: false,
      isStf: hasWord(`${t.summary} ${t.details.join(" ")}`, [
        "stf",
        "turiststation",
      ]),
      noCarNeeded: t.category !== "other",
      isFree: false,
      mapPinId:
        t.category === "train"
          ? "map-train-stf"
          : t.category === "bus"
            ? "map-bus-fuel-ostra"
            : undefined,
      targetTab: "explore",
      targetExploreSub: "transport",
      externalUrl: t.bookingCta.url,
      bookingLabel: t.bookingCta.label,
      phone: t.phone,
      secondaryLinks: t.links,
      searchText: normalizeSearchText(
        [
          t.title,
          t.mode,
          t.category,
          t.routes.join(" "),
          t.summary,
          t.bookingTip,
          t.details.join(" "),
          "travel transport ticket book train bus shuttle taxi transfer airport kiruna narvik stockholm bjorkliden riksgransen",
        ].join(" ")
      ),
    });
  }

  // 7. Gear Rentals (Dedicated Gear section — NO difficulty!)
  for (const g of GEAR_RENTALS) {
    const isStf = hasWord(`${g.name} ${g.hub}`, ["stf", "fjallboden"]);
    const snowshoe = hasWord(`${g.items} ${g.tip}`, ["snowshoe"]);
    const ski = hasWord(`${g.items} ${g.tip}`, ["ski"]);
    items.push({
      id: `gear-${g.id}`,
      rawId: g.id,
      section: "gear",
      activityKinds: [],
      title: g.name,
      subtitle: g.items,
      fullSummary: g.items,
      image: isStf
        ? "./images/eat-fjallboden.jpg"
        : "./images/stay-mountain-lodge.jpg",
      badge: `Gear Rental · ${g.who}`,
      operator: g.hub,
      durationOrPrice: `${g.hub} · ${g.who}`,
      gearNote: g.tip,
      seasons: ALL_SEASONS,
      guided: false,
      selfGuided: true,
      snowshoe,
      ski,
      onFoot: false,
      isStf,
      noCarNeeded: true,
      isFree: false,
      mapPinId: isStf ? "map-fjallboden" : "map-lodge",
      targetTab: "explore",
      targetExploreSub: "seasons",
      externalUrl: g.url,
      bookingLabel: g.url ? "Rental Website" : undefined,
      searchText: normalizeSearchText(
        [
          g.name,
          g.hub,
          g.who,
          g.items,
          g.tip,
          "gear rent rental equipment boots spikes crampons overalls snowshoes skis",
          isStf ? "stf" : "",
        ].join(" ")
      ),
    });
  }

  return items;
}
