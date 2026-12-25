import type { SeasonId } from "./types";

export interface SeasonProfile {
  id: SeasonId;
  name: string;
  shortName: string;
  months: string;
  tagline: string;
  typicalTempC: string;
  daylight: string;
  auroraChance: "Prime" | "Strong" | "Fading" | "None (Too Bright)";
  vibe: string;
  whatToExpect: string[];
  bestActivities: string[];
  watchOut: string;
  packingHighlights: string[];
}

export const SEASONS: SeasonProfile[] = [
  {
    id: "polar-night",
    name: "Polar Night",
    shortName: "Polar Night",
    months: "Dec – Jan",
    tagline: "Pastel Arctic twilight, deep stillness & prime aurora skies",
    typicalTempC: "-10°C to -25°C",
    daylight: "0h direct sun · Blue/pink twilight 10:00–13:30",
    auroraChance: "Prime",
    vibe: "Dreamlike blue-hour landscapes and long dark windows where Northern Lights can appear as early as 16:00.",
    whatToExpect: [
      "The sun stays just below the horizon from early Dec to early Jan, painting Lapporten in glowing rose and cobalt.",
      "Lake Torneträsk usually freezes over in late December — ice ridges start forming along the shore.",
      "Long dark nights give 14+ hours of aurora potential whenever the Blue Hole clears.",
    ],
    bestActivities: [
      "Aurora Sky Station & lake shore aurora walks",
      "Snowshoe walks to Stornabben or Njakajaure",
      "Dog sledding, ice climbing & Arctic sauna",
    ],
    watchOut:
      "Extreme cold snaps (-25°C to -30°C) happen fast. Keep phone batteries warm in an inner pocket and bring a headlamp even at 14:30.",
    packingHighlights: [
      "Merino wool base + fleece mid + thick down parka",
      "Insulated winter boots (1 size up for wool socks)",
      "Mittens over thin liner gloves + chemical hand warmers",
      "Headlamp with red-light mode + power bank",
    ],
  },
  {
    id: "arctic-winter",
    name: "Arctic Winter Light",
    shortName: "Winter",
    months: "Feb – Mar",
    tagline: "Crisp golden sun returns, peak snowpack & vibrant aurora nights",
    typicalTempC: "-6°C to -18°C",
    daylight: "6h → 13h daylight · Bright snow reflections",
    auroraChance: "Prime",
    vibe: "Abisko's peak winter sweet spot: sunny powder days for skiing and hikes, followed by pitch-black starry nights.",
    whatToExpect: [
      "Full winter snowpack locks in across the valley; Lake Torneträsk is solid for ice fishing and cross-country skiing.",
      "Daytime Aurora Sky Station chairlift opens mid-February for panoramic rides and Nuolja off-piste.",
      "March equinox geomagnetic activity often brings vivid, fast-moving aurora curtains.",
    ],
    bestActivities: [
      "Nuolja off-piste & Björkliden/Riksgränsen skiing",
      "Cross-country trails, husky tours & ice fishing",
      "Stornabben winter sunset & evening aurora hunts",
    ],
    watchOut:
      "Peak international season — dinner tables at Brasserie Fjällköket & Restaurant Kungsleden and Sky Station tickets sell out weeks ahead.",
    packingHighlights: [
      "Sunglasses or ski goggles (snow glare is intense!)",
      "Windproof outer shell + warm down layer for evening",
      "Microspikes/ice cleats for packed village & canyon paths",
      "SPF lip balm & face cream (cold dry wind)",
    ],
  },
  {
    id: "spring-winter",
    name: "Spring-Winter (Vårvinter)",
    shortName: "Spring-Winter",
    months: "Apr – May",
    tagline: "Endless sunny snow days, spring skiing & quiet mountain thaw",
    typicalTempC: "-5°C to +6°C",
    daylight: "15h → 24h daylight · Midnight Sun starts late May",
    auroraChance: "Fading",
    vibe: "Scandinavians' favorite secret season: sun-baked snow in April, legendary spring skiing at Riksgränsen, then rapid snowmelt in late May.",
    whatToExpect: [
      "April offers warm afternoon sun on solid snow — perfect for long ski tours and picnic breaks on frozen lakes.",
      "Northern Lights fade out around mid-April as nights grow too bright.",
      "Mid-to-late May is shoulder thaw season: melting trails, slushy snow, and temporary breaks in some guided tours.",
    ],
    bestActivities: [
      "Spring freeride & midnight-sun skiing at Riksgränsen",
      "Sunny cross-country skiing & snowshoeing (April)",
      "Bird migration & rushing snowmelt in Abisko Canyon (May)",
    ],
    watchOut:
      "Lake ice softens in May — stay off Torneträsk ice once spring melt begins. Waterproof boots are essential in late May.",
    packingHighlights: [
      "UV400 sunglasses + sunscreen (strong snow reflection)",
      "Breathable layers you can shed in sunny weather",
      "Waterproof hiking boots & gaiters for May thaw",
    ],
  },
  {
    id: "midnight-sun",
    name: "Midnight Sun Summer",
    shortName: "Summer",
    months: "Jun – Aug",
    tagline: "24-hour golden light, alpine wildflowers & legendary hiking trails",
    typicalTempC: "+8°C to +18°C",
    daylight: "24h continuous daylight (late May – mid Jul)",
    auroraChance: "None (Too Bright)",
    vibe: "Hike at midnight in warm golden light with emerald canyons, crystal glacial lakes, and rare Arctic orchids.",
    whatToExpect: [
      "The sun never sets from late May to mid-July — take the evening chairlift up Njullá to watch the Midnight Sun over Torneträsk.",
      "High mountain trails (Trollsjön, Kungsleden, Lapporten) usually open snow-free from late June onward.",
      "Weather shifts rapidly in the mountains: +18°C sunshine can turn to +4°C wind and rain within an hour.",
    ],
    bestActivities: [
      "Kungsleden, Trollsjön, Njullá & Lapporten hikes",
      "Easy lake walks: Stornabben, Njakajaure & Silverfallet",
      "Midnight Sun chairlift & Lake Torneträsk swimming/sauna",
    ],
    watchOut:
      "Mosquitoes peak from late June through July in sheltered birch forest — carry repellent and a lightweight head net!",
    packingHighlights: [
      "Sturdy waterproof hiking boots & wool hiking socks",
      "Wind/rain shell jacket + warm fleece (even in July)",
      "Mosquito repellent & head net + sleep mask for 24h sun",
      "Refillable bottle (most mountain streams are drinkable!)",
    ],
  },
  {
    id: "golden-autumn",
    name: "Golden Autumn (Ruska)",
    shortName: "Autumn",
    months: "Sep – Oct",
    tagline: "Fiery crimson tundra, zero mosquitoes & aurora reflected on water",
    typicalTempC: "-2°C to +10°C",
    daylight: "14h → 7h · Crisp dark nights return",
    auroraChance: "Strong",
    vibe: "Photographers' absolute dream: flaming red and gold mountain birch by day, and mirror-like Northern Lights reflecting on unfrozen Lake Torneträsk by night.",
    whatToExpect: [
      "Peak Ruska foliage hits around mid-September; mosquitoes disappear after the first frost.",
      "Unfrozen Lake Torneträsk & Lake Njakajaure create double-aurora reflections impossible in mid-winter.",
      "First snow dustings coat Lapporten and Njullá by late September / October.",
    ],
    bestActivities: [
      "Autumn foliage walks: Njakajaure, Stornabben & Abisko Canyon",
      "Aurora photography over unfrozen Lake Torneträsk",
      "Quiet Kungsleden & Kårsafallen day hikes",
    ],
    watchOut:
      "Check STF opening hours after late September — Bistro Storstugan merges into Restaurant Kungsleden and daytime chairlift closes until winter.",
    packingHighlights: [
      "Warm down jacket & beanie for chilly aurora evenings",
      "Waterproof hiking boots for frosty/wet boardwalks",
      "Headlamp + tripod for Torneträsk aurora reflections",
    ],
  },
  {
    id: "early-winter",
    name: "Early Winter",
    shortName: "Early Winter",
    months: "Nov",
    tagline: "Quiet village, first snowfall & dark skies before peak crowds",
    typicalTempC: "-3°C to -14°C",
    daylight: "5h → 1h · Fast transition toward Polar Night",
    auroraChance: "Strong",
    vibe: "Peaceful, uncrowded Abisko with long dark nights for aurora hunting while winter snow slowly builds.",
    whatToExpect: [
      "Dark skies arrive early in the afternoon and Aurora Sky Station evening openings are underway.",
      "Snow cover varies week to week — some years are deep white, others have thin frost and icy paths.",
      "Quiet shoulder period before December's holiday rush.",
    ],
    bestActivities: [
      "Uncrowded aurora viewing from Stornabben & Torneträsk shore",
      "Crisp canyon & shoreline walks (bring microspikes!)",
      "Cozy sauna evenings & slow photography days",
    ],
    watchOut:
      "Snowmobiling, skiing, and some husky tours depend on early snow depth. Ice cleats (broddar) are lifesavers on icy village trails.",
    packingHighlights: [
      "Slip-on ice cleats / microspikes (crucial in Nov!)",
      "Full winter insulation for standing still under aurora",
      "Headlamp (dusk starts by 14:00)",
    ],
  },
];

export function detectSeasonForDate(date: Date): SeasonId {
  const month = date.getMonth() + 1; // 1-12
  if (month === 12 || month === 1) return "polar-night";
  if (month === 2 || month === 3) return "arctic-winter";
  if (month === 4 || month === 5) return "spring-winter";
  if (month >= 6 && month <= 8) return "midnight-sun";
  if (month === 9 || month === 10) return "golden-autumn";
  return "early-winter";
}

export function getSeasonProfile(id: SeasonId): SeasonProfile {
  return SEASONS.find((s) => s.id === id) ?? SEASONS[0];
}

export function getLayeringAdvice(feelsLikeC: number, seasonId: SeasonId): {
  headline: string;
  layers: string;
} {
  if (feelsLikeC <= -18) {
    return {
      headline: "Deep Arctic Cold",
      layers:
        "Heavy merino wool base, thick fleece/wool mid-layer, windproof down parka, insulated boots, mittens & face buff.",
    };
  }
  if (feelsLikeC <= -6) {
    return {
      headline: "Crisp Winter Conditions",
      layers:
        "Merino base layer, warm mid-layer, wind-blocking winter jacket, beanie, warm gloves & grippy winter boots.",
    };
  }
  if (feelsLikeC <= 3) {
    return {
      headline: "Chilly & Icy / Thaw",
      layers:
        "Thermal base, breathable fleece, waterproof wind shell, and grippy boots (pack ice cleats if paths are frozen).",
    };
  }
  if (seasonId === "midnight-sun") {
    return {
      headline: "Arctic Summer Layers",
      layers:
        "Breathable hiking shirt + packable fleece & rain shell for ridge wind. Add mosquito repellent in sheltered forest.",
    };
  }
  return {
    headline: "Cool Sub-Arctic Air",
    layers:
      "Light wool base + windproof shell for walking, plus a warm down jacket in your pack for dusk or lake breezes.",
  };
}
