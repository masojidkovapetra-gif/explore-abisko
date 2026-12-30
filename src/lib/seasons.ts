import type { SeasonId } from "./types";

export interface SeasonProfile {
  id: SeasonId;
  name: string;
  shortName: string;
  months: string;
  tagline: string;
  typicalTempC: string;
  daylight: string;
  auroraChance: "Prime" | "Strong" | "Fading" | "None (Midnight Sun)";
  heroImage: string;
  heroAlt: string;
  vibe: string;
  whatToExpect: string[];
  bestActivities: string[];
  watchOut: string;
  packingHighlights: string[];
}

export const SEASONS: SeasonProfile[] = [
  {
    id: "winter",
    name: "Arctic Winter",
    shortName: "Winter",
    months: "Nov – Mar",
    tagline: "Polar Night pastels, deep snow & prime Northern Lights",
    typicalTempC: "-8°C to -25°C",
    daylight: "Blue-hour twilight (Dec–Jan) → bright snow sun (Feb–Mar)",
    auroraChance: "Prime",
    heroImage: "./images/season-winter.jpg",
    heroAlt:
      "Frozen Lake Torneträsk, frosted birch trees, and pastel rose-cobalt twilight behind Lapporten in winter",
    vibe: "Long starry nights under Abisko's famous Blue Hole, pastel rose horizons over Lapporten, and crisp powder snow.",
    whatToExpect: [
      "Dec–Jan brings Polar Night: dreamlike pink and cobalt twilight around midday and 14+ hours of dark aurora skies.",
      "Feb–Mar brings back crisp golden sunshine on deep winter snowpack — ideal for skiing, snowshoeing, and evening aurora hunts.",
      "Lake Torneträsk freezes solidly from late December through winter, creating sculpted ice ridges along the shore.",
    ],
    bestActivities: [
      "Aurora Sky Station & lake shore aurora walks",
      "Stornabben & Njakajaure winter snowshoe loops",
      "Husky safaris, Nuolja off-piste, ice climbing & sauna",
    ],
    watchOut:
      "Cold snaps hit -25°C quickly and peak Feb–Mar dinner tables & Sky Station tickets sell out weeks ahead. Keep phones in an inner pocket.",
    packingHighlights: [
      "Merino wool base + fleece mid + windproof down parka",
      "Insulated winter boots + warm mittens & liner gloves",
      "Microspikes/ice cleats for packed village & canyon trails",
      "Headlamp with red-light mode + inner-pocket power bank",
    ],
  },
  {
    id: "spring",
    name: "Arctic Spring (Vårvinter)",
    shortName: "Spring",
    months: "Apr – May",
    tagline: "Sun-drenched snow, glacial skies & midnight-sun spring skiing",
    typicalTempC: "-5°C to +7°C",
    daylight: "15h → 24h daylight · Endless bright snow reflections",
    auroraChance: "Fading",
    heroImage: "./images/season-spring.jpg",
    heroAlt:
      "Sunlit white snow slopes, turquoise ice-edge water on Lake Torneträsk, and glacial blue skies over Lapporten in spring",
    vibe: "Scandinavians' favorite secret season: dazzling blue skies and warm sun on snow in April, legendary spring skiing at Riksgränsen, and roaring canyon snowmelt in May.",
    whatToExpect: [
      "April delivers long, sun-soaked days over solid snow — perfect for cross-country ski picnics and lakeside sun.",
      "Northern Lights fade out around mid-April as the Arctic sky grows bright well past midnight.",
      "May transitions dramatically into spring thaw: rushing turquoise waterfalls in Abisko Canyon and migrating Arctic birds.",
    ],
    bestActivities: [
      "Riksgränsen spring freeride & midnight-sun skiing",
      "Sunny cross-country skiing & Björkliden slopes (April)",
      "Abisko Canyon & Silverfallet snowmelt walks (May)",
    ],
    watchOut:
      "Snow glare is intense — wear UV400 sunglasses and sunscreen. Stay off softening lake ice once May melt begins.",
    packingHighlights: [
      "UV400 sunglasses / ski goggles + high-SPF sunscreen",
      "Breathable layers you can unzip in warm afternoon sun",
      "Waterproof hiking boots for slushy late-May trails",
    ],
  },
  {
    id: "summer",
    name: "Midnight Sun Summer",
    shortName: "Summer",
    months: "Jun – Aug",
    tagline: "24-hour golden light, emerald birch valleys & crystal lakes",
    typicalTempC: "+8°C to +18°C",
    daylight: "24h continuous daylight (late May – mid Jul)",
    auroraChance: "None (Midnight Sun)",
    heroImage: "./images/season-summer.jpg",
    heroAlt:
      "Lush green mountain birch forest, wildflowers, and sunlit sapphire Lake Torneträsk facing Lapporten in summer",
    vibe: "Hike at midnight in soft golden sunshine through wildflower meadows, turquoise glacial canyons, and clear mountain lakes.",
    whatToExpect: [
      "The sun never sets from late May to mid-July — ride the evening chairlift up Mt. Njullá for Midnight Sun views.",
      "High trails (Kungsleden, Trollsjön, Mt. Njullá, Lapporten) open snow-free from late June through August.",
      "Mountain weather changes quickly: +18°C valley sunshine can turn into +5°C ridge wind and rain within an hour.",
    ],
    bestActivities: [
      "Small hikes & lakes: Stornabben, Njakajaure & Abisko Canyon",
      "Bucket-list hikes: Trollsjön, Kungsleden, Kårsafallen & Njullá",
      "Midnight Sun chairlift, kayaking & refreshing lake sauna",
    ],
    watchOut:
      "Mosquitoes peak from late June through July in calm birch forest — pack repellent and a lightweight head net!",
    packingHighlights: [
      "Sturdy waterproof hiking boots & wool hiking socks",
      "Wind/rain shell jacket + packable warm fleece",
      "Mosquito repellent, head net & sleep mask for 24h sun",
      "Refillable bottle (most clear mountain streams are drinkable)",
    ],
  },
  {
    id: "autumn",
    name: "Golden Autumn (Ruska)",
    shortName: "Autumn",
    months: "Sep – Oct",
    tagline: "Blazing crimson tundra, crisp air & aurora reflected on water",
    typicalTempC: "-2°C to +10°C",
    daylight: "14h → 7h · Crisp starry aurora nights return",
    auroraChance: "Strong",
    heroImage: "./images/season-autumn.jpg",
    heroAlt:
      "Crimson and golden birch tundra along mirror-calm Lake Torneträsk reflecting snow-dusted Lapporten peaks in autumn",
    vibe: "Photographers' ultimate season: flaming crimson and amber birch hills by day, zero mosquitoes, and mirror-like Northern Lights on unfrozen Lake Torneträsk by night.",
    whatToExpect: [
      "Peak Ruska foliage erupts around mid-September; first frost clears out summer mosquitoes completely.",
      "Unfrozen Lake Torneträsk and Lake Njakajaure reflect dancing green aurora across calm dark water.",
      "Fresh snow dustings crown Lapporten and Njullá by late September and October, while crowds stay peaceful.",
    ],
    bestActivities: [
      "Foliage walks: Lake Njakajaure, Stornabben & Nissunjåkka",
      "Aurora reflections along unfrozen Torneträsk shoreline",
      "Quiet autumn Kungsleden & Kårsafallen day hikes",
    ],
    watchOut:
      "Check STF seasonal transitions after late September — Bistro Storstugan merges into Restaurant Kungsleden and daytime chairlift pauses until winter.",
    packingHighlights: [
      "Warm packable down jacket, beanie & gloves for aurora nights",
      "Waterproof boots for frosty morning boardwalks",
      "Headlamp + lightweight tripod for lake reflection photos",
    ],
  },
];

export function detectSeasonForDate(date: Date): SeasonId {
  const month = date.getMonth() + 1; // 1-12
  if (month === 11 || month === 12 || month <= 3) return "winter";
  if (month === 4 || month === 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

export function getSeasonProfile(id: SeasonId): SeasonProfile {
  return SEASONS.find((s) => s.id === id) ?? SEASONS[0];
}

export function getLayeringAdvice(
  feelsLikeC: number,
  seasonId: SeasonId
): {
  headline: string;
  shortHint: string;
  layers: string;
} {
  if (feelsLikeC <= -18) {
    return {
      headline: "Deep Arctic Cold",
      shortHint: "Heavy wool + down parka",
      layers:
        "Heavy merino wool base, thick fleece/wool mid-layer, windproof down parka, insulated boots, mittens & face buff.",
    };
  }
  if (feelsLikeC <= -6) {
    return {
      headline: "Warm Winter Layers",
      shortHint: "Merino + parka + spikes",
      layers:
        "Merino base layer, warm mid-layer, wind-blocking winter jacket, beanie, warm gloves & grippy winter boots.",
    };
  }
  if (feelsLikeC <= 3) {
    return {
      headline:
        seasonId === "winter" || seasonId === "spring"
          ? "Winter Layers & Cleats"
          : "Warm Shell & Grip",
      shortHint:
        seasonId === "winter" || seasonId === "spring"
          ? "Tap for outfit & spikes"
          : "Thermal base + wind shell",
      layers:
        "Thermal merino base, breathable fleece, waterproof wind shell, and grippy winter boots (pack microspikes for icy paths).",
    };
  }
  if (seasonId === "summer") {
    return {
      headline: "Light Fjäll Layers",
      shortHint: "Wind shell + hiking boots",
      layers:
        "Breathable hiking shirt + packable fleece & rain shell for ridge wind. Add mosquito repellent in sheltered forest.",
    };
  }
  return {
    headline: "Crisp Sub-Arctic Air",
    shortHint: "Wool layer + wind shell",
    layers:
      "Light wool base + windproof shell for walking, plus a warm down jacket in your pack for dusk or lake breezes.",
  };
}
