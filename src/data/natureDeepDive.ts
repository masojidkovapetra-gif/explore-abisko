export type NatureTopicId =
  | "animals"
  | "mountains"
  | "flowers"
  | "water"
  | "sami"
  | "rules";

export interface ArcticAnimal {
  id: string;
  name: string;
  swedishName: string;
  samiName: string;
  group: "Mammals" | "Birds" | "Lake";
  season: string;
  habitat: string;
  note: string;
}

export interface MountainPeak {
  name: string;
  samiName: string;
  elevation: string;
  highlight: string;
}

export interface GeoTopic {
  title: string;
  stat: string;
  summary: string;
}

export interface ArcticFlower {
  name: string;
  latinName: string;
  swedishName: string;
  bloom: string;
  where: string;
  note: string;
}

export interface WaterFeature {
  name: string;
  samiName?: string;
  stat: string;
  summary: string;
}

export interface SamiSeason {
  sami: string;
  english: string;
  months: string;
  reindeerNote: string;
}

export interface SamiTradition {
  title: string;
  samiTerm: string;
  summary: string;
}

export const ARCTIC_ANIMALS: ArcticAnimal[] = [
  {
    id: "moose",
    name: "Moose (Elk)",
    swedishName: "Älg",
    samiName: "Sarvva",
    group: "Mammals",
    season: "Year-round (best Autumn & Winter)",
    habitat: "Birch forest around Lake Njakajaure, Abisko Canyon & along the E10 at dusk",
    note: "Abisko's quiet mountain birch woods are prime winter browsing grounds. Keep at least 50 m distance — calm moose can charge if startled.",
  },
  {
    id: "reindeer",
    name: "Reindeer",
    swedishName: "Ren",
    samiName: "Boazu",
    group: "Mammals",
    season: "Spring – Autumn (some in Winter)",
    habitat: "Alpine slopes, Lapporten ridges, Torneträsk shore & E10 roadside",
    note: "All reindeer in Sweden are semi-domesticated and owned by Sámi herders (Gabna & Laevas communities here). Never chase, surround, or feed them.",
  },
  {
    id: "arctic-fox",
    name: "Arctic Fox",
    swedishName: "Fjällräv",
    samiName: "Njálla",
    group: "Mammals",
    season: "Year-round (rare)",
    habitat: "High open alpine tundra above the 600 m birch treeline",
    note: "Strictly protected and endangered in Scandinavia; turns snowy white in winter and brown-grey in summer. Observe only from afar with binoculars.",
  },
  {
    id: "wolverine",
    name: "Wolverine",
    swedishName: "Järv",
    samiName: "Geatki",
    group: "Mammals",
    season: "Winter tracks in deep snow",
    habitat: "Remote boulder valleys & alpine plateaus around Kårsavagge",
    note: "Elusive Arctic predator rarely seen directly, though its broad snowshoe-like tracks occasionally cross high backcountry ski trails.",
  },
  {
    id: "lynx",
    name: "Eurasian Lynx",
    swedishName: "Lodjur",
    samiName: "Albbas",
    group: "Mammals",
    season: "Year-round (very elusive)",
    habitat: "Steep rocky birch slopes along Torneträsk & Nissunjåkka",
    note: "Northern Europe's largest wild cat; solitary and silent, leaving rounded cat tracks in fresh winter snow.",
  },
  {
    id: "ptarmigan",
    name: "Willow Ptarmigan",
    swedishName: "Dalripa",
    samiName: "Rievssat",
    group: "Birds",
    season: "Year-round",
    habitat: "Birch forest around STF, Njakajaure & Stornabben",
    note: "Camouflages in pure snow-white feathers all winter (only black tail tips show) and mottled russet-brown in summer. Listen for its wooden cackling call.",
  },
  {
    id: "golden-eagle",
    name: "Golden Eagle",
    swedishName: "Kungsörn",
    samiName: "Goaskin",
    group: "Birds",
    season: "Year-round",
    habitat: "Thermal updrafts along Mt. Njullá, Canyon cliffs & Lapporten",
    note: "Wingspan over 2 meters — scan the ridge silhouettes above Abisko Canyon on crisp, breezy mornings.",
  },
  {
    id: "siberian-jay",
    name: "Siberian Jay",
    swedishName: "Lavskrika",
    samiName: "Guovssat",
    group: "Birds",
    season: "Year-round",
    habitat: "Old-growth pine pockets along Kårsafallen & Kungsleden",
    note: "Curious, rust-winged forest bird that often lands quietly beside resting hikers (please keep snacks to yourself).",
  },
  {
    id: "arctic-char",
    name: "Arctic Char",
    swedishName: "Fjällröding",
    samiName: "Rávdu",
    group: "Lake",
    season: "Ice fishing Feb–Apr · Open water summer",
    habitat: "Cold, oxygen-rich depths of Lake Torneträsk & alpine tarns",
    note: "Relict Ice Age salmonid famous for its vivid coral-orange belly and delicate Arctic flavor (fishing permits required outside park limits).",
  },
];

export const MOUNTAIN_PEAKS: MountainPeak[] = [
  {
    name: "Nissuntjårro",
    samiName: "Nissončorru",
    elevation: "1,738 m",
    highlight: "Right-hand (south) wall framing Lapporten and highest peak directly above Abisko.",
  },
  {
    name: "Tjuonatjåkka",
    samiName: "Čuonjáčohkka",
    elevation: "1,554 m",
    highlight: "Left-hand (east) summit of Lapporten's iconic U-shaped glacial silhouette.",
  },
  {
    name: "Slåttatjåkka",
    samiName: "Šloahttáčohkka",
    elevation: "1,191 m",
    highlight: "Neighboring alpine ridge right behind Mt. Njullá, prized for backcountry ski touring.",
  },
  {
    name: "Mt. Njullá",
    samiName: "Njullá",
    elevation: "1,169 m",
    highlight: "Home to Aurora Sky Station (900 m), Nuolja off-piste, and the flower-rich Ridonjira slope.",
  },
];

export const GEOGRAPHY_TOPICS: GeoTopic[] = [
  {
    title: "Caledonian Overthrust & Marble",
    stat: "~400M yrs",
    summary:
      "Abisko's mountains formed when ancient continents collided, pushing lime-rich marine shales and dolomite marble (visible at Marmorbrottet) on top of hard Precambrian granite — creating fertile soil for rare Arctic flowers.",
  },
  {
    title: "Lapporten (Čuonjávággi) Glacial Valley",
    stat: "U-Valley",
    summary:
      "Carved by immense Ice Age glaciers flowing north toward Lake Torneträsk, creating Sweden's most recognizable mountain gateway between Nissuntjårro and Tjuonatjåkka.",
  },
  {
    title: "The Blue Hole Rain Shadow",
    stat: "~300 mm/yr",
    summary:
      "Moist Atlantic air dumps heavy snow and rain on Norway's coastal peaks and Riksgränsen (>1,000 mm/yr), then descends warm and dry over Abisko — making it Sweden's driest valley and Europe's best aurora window.",
  },
  {
    title: "Stordalen Permafrost Mire",
    stat: "Since 1913",
    summary:
      "Just 10 km east of Abisko Östra lies a world-famous sub-Arctic palsa mire with thawing permafrost domes, studied continuously by the Abisko Scientific Research Station (ANS) for over a century.",
  },
];

export const ARCTIC_FLORA: ArcticFlower[] = [
  {
    name: "Lapland Rhododendron",
    latinName: "Rhododendron lapponicum",
    swedishName: "Lapsk alpros",
    bloom: "Mid-June",
    where: "Lime-rich dry ridges on Mt. Njullá (Blomsterbacken) & Ridonjira",
    note: "Abisko's botanical crown jewel — a miniature 5–15 cm evergreen shrub bursting with fragrant violet-pink blooms right after snowmelt.",
  },
  {
    name: "Mountain Avens",
    latinName: "Dryas octopetala",
    swedishName: "Fjällsippa",
    bloom: "June – July",
    where: "Wind-swept alpine ridges & rocky slopes above 600 m",
    note: "Creamy 8-petaled white flowers whose feathery seed heads gave their name to the Ice Age 'Younger Dryas' climate era.",
  },
  {
    name: "Rare Arctic Orchids",
    latinName: "Dactylorhiza & Gymnadenia spp.",
    swedishName: "Fjällorkidéer",
    bloom: "Late June – July",
    where: "Calcareous meadows on Mt. Njullá, Ridonjira & Njakajaure bogs",
    note: "Abisko's limestone-rich soil supports over a dozen wild orchid species — one of the main reasons the National Park was protected in 1909.",
  },
  {
    name: "Purple Saxifrage",
    latinName: "Saxifraga oppositifolia",
    swedishName: "Purpurbräcka",
    bloom: "Late May – June",
    where: "Gravel banks, rocky cliffs & snowmelt edges",
    note: "One of the earliest flowers to bloom in the Arctic, carpeting bare slate in vivid magenta cushions while snow drifts linger nearby.",
  },
  {
    name: "Cloudberry",
    latinName: "Rubus chamaemorus",
    swedishName: "Hjortron",
    bloom: "White flower Jun · Amber berry Aug",
    where: "Moist alpine bogs & boardwalk edges near Njakajaure",
    note: "Known as 'Lapland's Gold' — visitors ARE allowed to pick ripe berries inside the National Park (never pick flowers!).",
  },
  {
    name: "Mountain Birch & Dwarf Birch",
    latinName: "Betula pubescens / Betula nana",
    swedishName: "Fjällbjörk & Dvärgbjörk",
    bloom: "Ruska peak mid-September",
    where: "Valley floor up to ~600 m treeline, then dwarf shrubs across the tundra",
    note: "Twisted snow-bent birches form Abisko's sheltered forest; in September, mountain birch turns luminous gold while dwarf birch & bearberry ignite in crimson.",
  },
];

export const TORNETRASK_STATS = [
  { label: "Length", value: "70 km" },
  { label: "Max Depth", value: "168 m" },
  { label: "Surface Area", value: "332 km²" },
  { label: "Elevation", value: "341 m" },
];

export const WATER_FEATURES: WaterFeature[] = [
  {
    name: "Lake Torneträsk",
    samiName: "Duortnosjávri",
    stat: "2nd deepest in Sweden",
    summary:
      "A 17.1 km³ glacial basin (51 m average depth) monitored continuously since 1904. Because of its immense deep-water heat capacity, it freezes late — often late December — creating dramatic autumn aurora reflections before locking under solid ice until June.",
  },
  {
    name: "Abiskojåkka Canyon & Delta",
    samiName: "Ábeskoeatnu",
    stat: "20 m gorge",
    summary:
      "After the last Ice Age, meltwater sliced a 20-meter vertical canyon straight through soft calcareous slate and pale dolomite marble, carrying glacial sediment out to form a wide braided bird-rich delta in Torneträsk.",
  },
  {
    name: "Torne River Outflow",
    samiName: "Duortnoseatnu",
    stat: "Wild & undammed",
    summary:
      "Lake Torneträsk drains southeast into the mighty Torne River — one of Europe's largest completely unregulated, free-flowing wild rivers, journeying 520 km to the Gulf of Bothnia.",
  },
  {
    name: "Alpine Lakes: Njakajaure & Trollsjön",
    samiName: "Njáhkájávri · Rissájávri",
    stat: "Up to 34 m clarity",
    summary:
      "Surrounded by dozens of crystal tarns — from sheltered birch-ringed Lake Njakajaure (5 km loop from STF) to nutrient-poor glacial Trollsjön, Sweden's clearest lake with 34 m underwater visibility.",
  },
];

export const SAMI_EIGHT_SEASONS: SamiSeason[] = [
  {
    sami: "Dálvi",
    english: "Winter",
    months: "Dec – Feb",
    reindeerNote: "Deep snow & Polar Night; reindeer dig through powder for ground lichen in winter forest lands.",
  },
  {
    sami: "Giđđadálvi",
    english: "Spring-Winter",
    months: "Mar – Apr",
    reindeerNote: "Bright sun returns; herders guide pregnant cows west from forests back up into peaceful mountain valleys.",
  },
  {
    sami: "Giđđa",
    english: "Spring",
    months: "May",
    reindeerNote: "Calving season in quiet high mountains — keep extra distance from herds and dogs strictly leashed.",
  },
  {
    sami: "Giđđageassi",
    english: "Spring-Summer",
    months: "June",
    reindeerNote: "Midnight Sun & lush green shoots; reindeer graze fresh alpine tundra.",
  },
  {
    sami: "Geassi",
    english: "Summer",
    months: "July",
    reindeerNote: "Calf marking (earmarks) & high snow patches where reindeer escape heat and mosquitoes.",
  },
  {
    sami: "Čakčageassi",
    english: "Autumn-Summer",
    months: "August",
    reindeerNote: "First cool evenings, berries ripen & reindeer build fat reserves on mushrooms and shrubs.",
  },
  {
    sami: "Čakča",
    english: "Autumn",
    months: "Sep – Oct",
    reindeerNote: "Ruska foliage & reindeer rutting season across the golden fells.",
  },
  {
    sami: "Čakčadálvi",
    english: "Autumn-Winter",
    months: "November",
    reindeerNote: "First snow & frozen lakes; herds gather and migrate east toward sheltered winter lichen forests.",
  },
];

export const SAMI_TRADITIONS: SamiTradition[] = [
  {
    title: "Gabna & Laevas Samebyar",
    samiTerm: "Sápmi",
    summary:
      "The Sámi are Europe's only recognized Indigenous people. Abisko (Ábeskovvu) sits inside the active reindeer-herding territories of Gabna and Laevas communities — not a museum, but a living cultural landscape.",
  },
  {
    title: "Goahti & Lávvu Architecture",
    samiTerm: "Goahti",
    summary:
      "Traditional curved-timber, turf, or canvas dwellings engineered for Arctic winds and nomadic mountain life, centered around an open hearth (árran) for warmth, stories, and smoked reindeer or gáhkku flatbread.",
  },
  {
    title: "Joik & Duodji Craft",
    samiTerm: "Juoigan · Duodji",
    summary:
      "Joik is one of Europe's oldest vocal traditions — you don't sing 'about' a mountain, animal, or friend, you joik their living essence. Duodji crafts functional art from birch burl, reindeer antler, leather, and spun pewter.",
  },
  {
    title: "Paddus Sacred Site (Sieidi)",
    samiTerm: "Sieidi",
    summary:
      "High above Abisko Östra overlooking Lapporten stands Paddus, a historic Sámi sacrificial rock. Visit with quiet respect, never build cairns, and leave every stone undisturbed.",
  },
];
