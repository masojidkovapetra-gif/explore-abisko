import type { ExploreSubTabId, MainTabId, SeasonId } from "@/lib/types";
import { HIKES } from "./hikes";
import { ACTIVITIES, SKI_OPTIONS } from "./skiAndActivities";
import { EAT_PLACES, STAY_PLACES } from "./stayAndEat";
import { GEAR_RENTALS, TRANSPORT_OPTIONS } from "./natureAndPlan";

export type PlannerCategory =
  | "all"
  | "hikes"
  | "tours"
  | "ski"
  | "stay-eat"
  | "gear-travel";

export type PlannerTimeBucket = "any" | "short" | "medium" | "long";
export type PlannerDifficulty = "any" | "easy" | "moderate" | "hard";
export type PlannerGuidance = "any" | "guided" | "self-guided";
export type PlannerGearMode = "any" | "snowshoe" | "ski" | "foot";

export interface PlannerItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
  operator?: string;
  timeLabel: string;
  durationOrPrice: string;
  gearNote?: string;
  seasons: SeasonId[];
  categories: Exclude<PlannerCategory, "all">[];
  isActivity: boolean;
  timeBuckets: Exclude<PlannerTimeBucket, "any">[];
  difficulty: Exclude<PlannerDifficulty, "any">;
  difficultyLabel: "Easy" | "Moderate" | "Challenging";
  guided: boolean;
  selfGuided: boolean;
  snowshoe: boolean;
  ski: boolean;
  onFoot: boolean;
  isStf: boolean;
  noCarNeeded: boolean;
  isFree: boolean;
  mapPinId?: string;
  targetTab: MainTabId;
  targetExploreSub?: ExploreSubTabId;
  externalUrl?: string;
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
): { difficulty: Exclude<PlannerDifficulty, "any">; label: "Easy" | "Moderate" | "Challenging" } {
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
  if (d.includes("4–") || d.includes("5") || d.includes("6") || d.includes("full")) {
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
      return { timeBuckets: ["short"], difficulty: "easy", difficultyLabel: "Easy" };
    case "snowshoe-safari":
      return { timeBuckets: ["medium"], difficulty: "easy", difficultyLabel: "Easy" };
    case "stf-ski-lessons":
      return {
        timeBuckets: ["medium", "long"],
        difficulty: "easy",
        difficultyLabel: "Easy",
      };
    case "northern-lights-tours":
      return { timeBuckets: ["medium"], difficulty: "easy", difficultyLabel: "Easy" };
    case "aurora-sky-station":
      return { timeBuckets: ["medium"], difficulty: "easy", difficultyLabel: "Easy" };
    case "husky-sledding":
      return { timeBuckets: ["medium"], difficulty: "easy", difficultyLabel: "Easy" };
    case "ice-fishing":
      return { timeBuckets: ["medium"], difficulty: "easy", difficultyLabel: "Easy" };
    case "midnight-sun-lake":
      return { timeBuckets: ["medium"], difficulty: "easy", difficultyLabel: "Easy" };
    case "ice-climbing":
      return {
        timeBuckets: ["medium"],
        difficulty: "moderate",
        difficultyLabel: "Moderate",
      };
    case "snowmobiling":
      return {
        timeBuckets: ["medium"],
        difficulty: "moderate",
        difficultyLabel: "Moderate",
      };
    case "sami-culture-tours":
      return { timeBuckets: ["long"], difficulty: "easy", difficultyLabel: "Easy" };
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

  // 1. All 11 Hikes & Trails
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
      title,
      subtitle: h.subtitle,
      image: h.image,
      badge: `Self-guided · ${h.distanceKm}`,
      operator: isStf ? "Starts at STF Turiststation" : h.trailhead,
      timeLabel: h.duration,
      durationOrPrice: `${h.distanceKm} · Free`,
      gearNote: seasonGear,
      seasons: h.seasons,
      categories: ["hikes"],
      isActivity: true,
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

  // 2. Guided Tours, Lessons & Experiences
  for (const act of ACTIVITIES) {
    const raw = `${act.name} ${act.provider ?? ""} ${act.summary} ${act.insiderTip}`;
    const isStf = hasWord(raw, ["stf", "fjallboden", "turiststation", "sky station"]);
    const snowshoe = hasWord(raw, ["snowshoe", "snowshoes"]);
    const ski = hasWord(raw, ["ski", "skiing", "touring", "turskidakning"]);
    const isHikeActivity =
      act.id === "snowshoe-safari" || act.id === "summer-guided-hike";
    const isSkiActivity = act.id === "stf-ski-lessons";
    const isSaunaOrLift =
      act.id === "sauna-ice-plunge" || act.id === "aurora-sky-station";
    const isFreeOption = hasWord(act.priceGuide, ["free", "included"]);
    const td = mapActivityTimeAndDifficulty(act.id);

    const categories: Exclude<PlannerCategory, "all">[] = ["tours"];
    if (isHikeActivity) categories.push("hikes");
    if (isSkiActivity) categories.push("ski");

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
      title: act.name,
      subtitle: act.summary,
      image: act.image,
      badge: isSaunaOrLift ? "Experience" : "Guided",
      operator: act.provider,
      timeLabel: act.duration,
      durationOrPrice: act.priceGuide,
      gearNote: act.insiderTip,
      seasons: act.seasons,
      categories,
      isActivity: true,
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

  // 3. Ski Options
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
      title: s.name,
      subtitle: `${s.style} · ${s.level}`,
      image: s.image,
      badge: `Ski · ${s.style}`,
      operator: isStf ? "STF Abisko · Shop Fjällboden" : s.location,
      timeLabel: s.id === "abisko-xc" ? "1.5 – 3 h" : "Half / Full day",
      durationOrPrice: s.seasonWindow,
      gearNote: s.tip,
      seasons: s.seasons,
      categories: ["ski"],
      isActivity: true,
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

  // 4. Stays
  for (const st of STAY_PLACES) {
    const isStf = hasWord(`${st.name} ${st.summary}`, ["stf"]);
    items.push({
      id: `stay-${st.id}`,
      title: st.name,
      subtitle: `${st.type} · ${st.hubLabel}`,
      image: st.image,
      badge: `Stay · ${st.priceTier}`,
      operator: st.walkToTrain,
      timeLabel: "Overnight",
      durationOrPrice: [
        st.hasSauna ? "Sauna" : "",
        st.hasRestaurant ? "Dining" : "",
        st.hasKitchen ? "Kitchen" : "",
      ]
        .filter(Boolean)
        .join(" · "),
      gearNote: st.bestFor,
      seasons: ALL_SEASONS,
      categories: ["stay-eat"],
      isActivity: false,
      timeBuckets: ["long"],
      difficulty: "easy",
      difficultyLabel: "Easy",
      guided: false,
      selfGuided: true,
      snowshoe: false,
      ski: st.hub === "bjorkliden" || isStf,
      onFoot: true,
      isStf,
      noCarNeeded: true,
      isFree: false,
      mapPinId: st.mapPointId,
      targetTab: "explore",
      targetExploreSub: "stay",
      externalUrl: st.url,
      searchText: normalizeSearchText(
        [
          st.name,
          st.type,
          st.hubLabel,
          st.vibe,
          st.summary,
          st.bestFor,
          "stay hotel hostel cabin lodge sleep accommodation",
          st.hasSauna ? "sauna" : "",
          st.hasKitchen ? "kitchen self-catering" : "",
          st.hasRestaurant ? "restaurant dinner" : "",
          isStf ? "stf" : "",
        ].join(" ")
      ),
    });
  }

  // 5. Dining, Cafés & Groceries
  for (const eat of EAT_PLACES) {
    const isStf = hasWord(`${eat.name} ${eat.hubLabel} ${eat.summary}`, [
      "stf",
      "turiststation",
      "sky station",
      "fjallboden",
    ]);
    const hasGearRental = eat.kind === "Gear & Trail Food";
    const categories: Exclude<PlannerCategory, "all">[] = ["stay-eat"];
    if (hasGearRental) categories.push("gear-travel");

    const mapPinId =
      eat.mapPointId ??
      (eat.id === "restaurant-lapporten"
        ? "map-rest-lapporten"
        : eat.id === "shop-fjallboden"
          ? "map-fjallboden"
          : undefined);

    items.push({
      id: `eat-${eat.id}`,
      title: eat.name,
      subtitle: `${eat.kind} · ${eat.hubLabel}`,
      image: eat.image,
      badge: `${eat.kind} · ${eat.booking}`,
      operator: eat.hoursNote,
      timeLabel: "< 2 h",
      durationOrPrice: eat.booking,
      gearNote: eat.mustKnow,
      seasons: ALL_SEASONS,
      categories,
      isActivity: false,
      timeBuckets: ["short"],
      difficulty: "easy",
      difficultyLabel: "Easy",
      guided: false,
      selfGuided: true,
      snowshoe: hasGearRental,
      ski: hasGearRental,
      onFoot: true,
      isStf,
      noCarNeeded: true,
      isFree: false,
      mapPinId,
      targetTab: "explore",
      targetExploreSub: "eat",
      searchText: normalizeSearchText(
        [
          eat.name,
          eat.kind,
          eat.hubLabel,
          eat.booking,
          eat.summary,
          eat.mustKnow,
          "eat food dinner lunch breakfast fika coffee restaurant grocery",
          hasGearRental ? "rent rental gear snowshoe skis boots spikes" : "",
          isStf ? "stf" : "",
        ].join(" ")
      ),
    });
  }

  // 6. Gear Rentals & Key Transport
  for (const g of GEAR_RENTALS) {
    const isStf = hasWord(`${g.name} ${g.hub}`, ["stf", "fjallboden"]);
    const snowshoe = hasWord(`${g.items} ${g.tip}`, ["snowshoe"]);
    const ski = hasWord(`${g.items} ${g.tip}`, ["ski"]);
    items.push({
      id: `gear-${g.id}`,
      title: g.name,
      subtitle: g.items,
      image: isStf
        ? "./images/eat-fjallboden.jpg"
        : "./images/stay-mountain-lodge.jpg",
      badge: `Gear Rental · ${g.who}`,
      operator: g.hub,
      timeLabel: "Quick pickup",
      durationOrPrice: g.who,
      gearNote: g.tip,
      seasons: ALL_SEASONS,
      categories: ["gear-travel"],
      isActivity: false,
      timeBuckets: ["short"],
      difficulty: "easy",
      difficultyLabel: "Easy",
      guided: false,
      selfGuided: true,
      snowshoe,
      ski,
      onFoot: true,
      isStf,
      noCarNeeded: true,
      isFree: false,
      mapPinId: isStf ? "map-fjallboden" : "map-lodge",
      targetTab: "explore",
      targetExploreSub: "seasons",
      externalUrl: g.url,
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

  for (const t of TRANSPORT_OPTIONS) {
    items.push({
      id: `travel-${t.id}`,
      title: t.title,
      subtitle: `${t.mode} · ${t.duration}`,
      image:
        t.category === "train"
          ? "./images/place-stf.jpg"
          : "./images/place-abisko-village.jpg",
      badge: `Travel · ${t.mode}`,
      operator: t.priceHint ?? t.frequency,
      timeLabel: t.duration,
      durationOrPrice: t.frequency,
      gearNote: t.bookingTip,
      seasons: ALL_SEASONS,
      categories: ["gear-travel"],
      isActivity: false,
      timeBuckets: ["short", "medium"],
      difficulty: "easy",
      difficultyLabel: "Easy",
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
      externalUrl: t.links[0]?.url,
      searchText: normalizeSearchText(
        [
          t.title,
          t.mode,
          t.category,
          t.summary,
          t.bookingTip,
          t.details.join(" "),
          "travel transport train bus shuttle taxi transfer airport kiruna narvik stockholm",
        ].join(" ")
      ),
    });
  }

  return items;
}
