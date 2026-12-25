export type NatureTopicId =
  | "animals"
  | "flowers"
  | "mountains"
  | "water"
  | "aurora"
  | "sami"
  | "rules";

export interface ArcticAnimal {
  id: string;
  name: string;
  swedishName: string;
  samiName: string;
  image: string;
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

export interface AuroraNatureTopic {
  id: string;
  title: string;
  tag: string;
  body: string;
}

export interface ArcticFlower {
  name: string;
  latinName: string;
  swedishName: string;
  image: string;
  bloom: string;
  where: string;
  note: string;
}

export interface WaterFeature {
  name: string;
  samiName?: string;
  image: string;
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
    image: "./images/nature-wildlife.jpg",
    group: "Mammals",
    season: "Year-round · Best Autumn & Winter",
    habitat: "Birch forest around Lake Njakajaure, Abisko Canyon & E10 at dusk",
    note: "Abisko's quiet mountain birch woods are prime winter browsing grounds. Keep at least 50 m distance — calm moose can charge if startled.",
  },
  {
    id: "reindeer",
    name: "Reindeer",
    swedishName: "Ren",
    samiName: "Boazu",
    image: "./images/nature-reindeer.jpg",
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
    image: "./images/animal-arctic-fox.jpg",
    group: "Mammals",
    season: "Year-round (rare)",
    habitat: "High open alpine tundra above the 600 m birch treeline",
    note: "Strictly protected and endangered in Scandinavia; turns snowy white in winter and brown-grey in summer. Observe only from afar with binoculars.",
  },
  {
    id: "ptarmigan",
    name: "Willow Ptarmigan",
    swedishName: "Dalripa",
    samiName: "Rievssat",
    image: "./images/nature-ptarmigan.jpg",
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
    image: "./images/animal-golden-eagle.jpg",
    group: "Birds",
    season: "Year-round",
    habitat: "Thermal updrafts along Mt. Njullá, Canyon cliffs & Lapporten",
    note: "Wingspan over 2 meters — scan the ridge silhouettes above Abisko Canyon on crisp, breezy mornings.",
  },
  {
    id: "arctic-char",
    name: "Arctic Char",
    swedishName: "Fjällröding",
    samiName: "Rávdu",
    image: "./images/animal-arctic-char.jpg",
    group: "Lake",
    season: "Ice fishing Feb–Apr · Open water Summer",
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
    title: "Caledonian Overthrust & Dolomite Marble",
    stat: "~400M yrs",
    summary:
      "When ancient continents Laurentia and Baltica collided, immense tectonic nappes (sheets of ancient seafloor shale, schist, and lime-rich dolomite marble) were pushed hundreds of kilometers eastward over hard Precambrian granite. That calcium-rich bedrock — clearly visible at Marmorbrottet (Marble Quarry) — is why Abisko hosts over 400 alpine plant species and rare Arctic orchids.",
  },
  {
    title: "Ice Age Glaciers, Lapporten & Torneträsk",
    stat: "U-Valley",
    summary:
      "During repeated Ice Ages, ice sheets over 2 km thick flowed across the Scandes, carving textbook U-shaped glacial troughs like Lapporten (Čuonjávággi) and scouring out the 70 km-long, 168 m-deep tectonic-glacial basin of Lake Torneträsk. Moraine ridges, erratic boulders, and raised shoreline terraces from ice-dammed glacial lakes still trace the ice retreat ~9,500 years ago.",
  },
  {
    title: "Abiskojåkka Canyon & Kärkevagge Boulders",
    stat: "Geomorphology",
    summary:
      "Once the glacier melted, raging meltwater sliced the 20 m-deep Abiskojåkka Canyon straight down through layered slate and marble, building a wide braided delta into Torneträsk. West of Abisko, Kärkevagge ('Valley of Stones', leading to Trollsjön) is one of Europe's classic geomorphology sites — famous for post-glacial rockslides, freeze-thaw solifluction lobes, and rock weathering.",
  },
  {
    title: "Stordalen Permafrost & Palsa Mires",
    stat: "Since 1913",
    summary:
      "10 km east of Abisko Östra lies the Stordalen palsa mire — peat mounds lifted by perennial ice lenses (discontinuous permafrost). Monitored continuously for over a century by the Abisko Scientific Research Station (ANS), its gradual thawing has made Abisko one of the world's most studied sub-Arctic climate laboratories.",
  },
  {
    title: "The Blue Hole Rain Shadow",
    stat: "~300 mm/yr",
    summary:
      "Moist Atlantic air sweeps east from Norway and is forced upward over the 1,500 m Scandes peaks, dumping heavy snow on Riksgränsen (>1,000 mm/yr). As that air descends over Abisko and Lake Torneträsk, it warms and dries — leaving Sweden's driest valley and a recurring oval of clear dark sky.",
  },
];

export const AURORA_NATURE_TOPICS: AuroraNatureTopic[] = [
  {
    id: "aurora-science",
    title: "How Aurora Forms (100–300 km Above Us)",
    tag: "Physics",
    body: "Charged particles stream from the Sun as solar wind at 350–800 km/s. When the interplanetary magnetic field (Bz) points south, Earth's magnetosphere funnels electrons down toward the polar ovals (~68° N — right over Abisko). Collisions with oxygen at ~100 km glow emerald green; higher-altitude oxygen above 200 km glows rare crimson, while fast storms excite nitrogen into dancing pink and violet lower fringes.",
  },
  {
    id: "aurora-blue-hole",
    title: "Why Abisko's 'Blue Hole' Is Famous",
    tag: "Microclimate",
    body: "Abisko sits right inside the auroral oval AND in a dramatic mountain rain shadow. Moist Atlantic clouds dump snow on the Norwegian coast and Riksgränsen, then break apart as air descends over Lake Torneträsk — giving Abisko more clear winter nights than almost anywhere else in the Arctic.",
  },
  {
    id: "aurora-sami-legends",
    title: "Guovssahasat — Sámi Legends & Respect",
    tag: "Sámi Folklore",
    body: "In Northern Sámi, the aurora is called Guovssahasat — 'the light you can hear'. Traditional Sámi stories hold that the lights carry the energy of departed souls and demand quiet respect. Elders warned never to whistle, shout, or wave white cloth at the aurora, lest it swoop down and carry you away. In Old Norse myth, the shimmering arcs were seen as the Bifröst rainbow bridge or reflections off the Valkyries' shields.",
  },
];

export const ARCTIC_FLORA: ArcticFlower[] = [
  {
    name: "Lapland Rhododendron",
    latinName: "Rhododendron lapponicum",
    swedishName: "Lapsk alpros",
    image: "./images/nature-flowers.jpg",
    bloom: "Mid-June",
    where: "Lime-rich dry ridges on Mt. Njullá (Blomsterbacken) & Ridonjira",
    note: "Abisko's botanical crown jewel — a miniature 5–15 cm evergreen shrub bursting with fragrant violet-pink blooms right after snowmelt.",
  },
  {
    name: "Mountain Avens",
    latinName: "Dryas octopetala",
    swedishName: "Fjällsippa",
    image: "./images/flower-mountain-avens.jpg",
    bloom: "June – July",
    where: "Wind-swept alpine ridges & rocky slopes above 600 m",
    note: "Creamy 8-petaled white flowers whose feathery seed heads gave their name to the Ice Age 'Younger Dryas' climate era.",
  },
  {
    name: "Rare Arctic Orchids",
    latinName: "Dactylorhiza lapponica",
    swedishName: "Fjällorkidéer",
    image: "./images/flower-arctic-orchid.jpg",
    bloom: "Late June – July",
    where: "Calcareous meadows on Mt. Njullá, Ridonjira & Njakajaure bogs",
    note: "Abisko's limestone-rich soil supports over a dozen wild orchid species — one of the main reasons the National Park was protected in 1909.",
  },
  {
    name: "Purple Saxifrage",
    latinName: "Saxifraga oppositifolia",
    swedishName: "Purpurbräcka",
    image: "./images/flower-saxifrage.jpg",
    bloom: "Late May – June",
    where: "Gravel banks, rocky cliffs & snowmelt edges",
    note: "One of the earliest flowers to bloom in the Arctic, carpeting bare slate in vivid magenta cushions while snow drifts linger nearby.",
  },
  {
    name: "Cloudberry",
    latinName: "Rubus chamaemorus",
    swedishName: "Hjortron",
    image: "./images/nature-cloudberry.jpg",
    bloom: "Flower Jun · Berry Aug",
    where: "Moist alpine bogs & boardwalk edges near Njakajaure",
    note: "Known as 'Lapland's Gold' — visitors ARE allowed to pick ripe berries inside the National Park (never pick flowers!).",
  },
  {
    name: "Mountain Birch & Ruska Tundra",
    latinName: "Betula pubescens / Betula nana",
    swedishName: "Fjällbjörk & Dvärgbjörk",
    image: "./images/flower-birch.jpg",
    bloom: "Ruska peak mid-Sep",
    where: "Valley floor up to ~600 m treeline, then dwarf shrubs across tundra",
    note: "Twisted snow-bent birches form Abisko's sheltered forest; in September, mountain birch turns luminous gold while dwarf birch ignites in crimson.",
  },
];

export const TORNETRASK_STATS = [
  { label: "Length", value: "70 km" },
  { label: "Max Depth", value: "168 m" },
  { label: "Area", value: "332 km²" },
  { label: "Elevation", value: "341 m" },
];

export const WATER_FEATURES: WaterFeature[] = [
  {
    name: "Lake Torneträsk",
    samiName: "Duortnosjávri",
    image: "./images/nature-tornetrask.jpg",
    stat: "2nd deepest in Sweden",
    summary:
      "A 17.1 km³ glacial basin (51 m average depth) monitored since 1904. Its deep thermal mass delays freezing until late December — creating mirror autumn aurora reflections before locking under solid ice until June.",
  },
  {
    name: "Abiskojåkka Canyon & Delta",
    samiName: "Ábeskoeatnu",
    image: "./images/nature-canyon.jpg",
    stat: "20 m gorge",
    summary:
      "After the last Ice Age, meltwater sliced a 20-meter canyon straight through soft calcareous slate and pale dolomite marble, carrying glacial sediment out to a wide braided delta in Torneträsk.",
  },
  {
    name: "Lake Abiskojaure & Njakajaure",
    samiName: "Ábeskojávri · Njáhkájávri",
    image: "./images/place-abiskojaure.jpg",
    stat: "Glacial valley lakes",
    summary:
      "Abiskojaure feeds the roaring Abiskojåkka river along the Kungsleden trail, while sheltered Lake Njakajaure sits quietly in the mountain birch forest just 2.5 km from STF.",
  },
  {
    name: "Trollsjön (Lake Rissajaure)",
    samiName: "Rissájávri",
    image: "./images/place-trollsjon.jpg",
    stat: "34 m clarity",
    summary:
      "Sweden's clearest lake — a nutrient-poor glacial tarn in the Kärkevagge boulder valley where you can see the lakebed 34 meters down through crystal turquoise meltwater.",
  },
];

export const SAMI_EIGHT_SEASONS: SamiSeason[] = [
  { sami: "Dálvi", english: "Winter", months: "Dec – Feb", reindeerNote: "Deep snow & Polar Night; reindeer dig through powder for ground lichen in winter forests." },
  { sami: "Giđđadálvi", english: "Spring-Winter", months: "Mar – Apr", reindeerNote: "Bright sun returns; herders guide pregnant cows west up into peaceful mountain valleys." },
  { sami: "Giđđa", english: "Spring", months: "May", reindeerNote: "Calving season in quiet high mountains — keep extra distance and dogs strictly leashed." },
  { sami: "Giđđageassi", english: "Spring-Summer", months: "June", reindeerNote: "Midnight Sun & lush shoots; reindeer graze fresh alpine tundra." },
  { sami: "Geassi", english: "Summer", months: "July", reindeerNote: "Calf marking & high snow patches where reindeer escape heat and mosquitoes." },
  { sami: "Čakčageassi", english: "Autumn-Summer", months: "August", reindeerNote: "First cool evenings; reindeer build fat reserves on mushrooms and tundra shrubs." },
  { sami: "Čakča", english: "Autumn", months: "Sep – Oct", reindeerNote: "Ruska foliage & reindeer rutting season across the golden fells." },
  { sami: "Čakčadálvi", english: "Autumn-Winter", months: "November", reindeerNote: "First snow & frozen lakes; herds gather and migrate east toward winter lichen forests." },
];

export const SAMI_TRADITIONS: SamiTradition[] = [
  {
    title: "Gabna & Laevas Samebyar",
    samiTerm: "Sápmi",
    summary:
      "The Sámi are Europe's only recognized Indigenous people. Abisko (Ábeskovvu) sits inside the active reindeer-herding territories of Gabna and Laevas communities — a living cultural landscape.",
  },
  {
    title: "Goahti & Lávvu Architecture",
    samiTerm: "Goahti",
    summary:
      "Traditional curved-timber, turf, or canvas dwellings engineered for Arctic winds, centered around an open hearth (árran) for warmth, stories, smoked reindeer, and gáhkku flatbread.",
  },
  {
    title: "Joik & Duodji Craft",
    samiTerm: "Juoigan · Duodji",
    summary:
      "Joik is one of Europe's oldest vocal traditions — evoking the living essence of a person, animal, or mountain. Duodji crafts functional art from birch burl, reindeer antler, leather, and pewter.",
  },
  {
    title: "Paddus Sacred Site (Sieidi)",
    samiTerm: "Sieidi",
    summary:
      "High above Abisko Östra overlooking Lapporten stands Paddus, a historic Sámi sacrificial rock. Visit with quiet respect, never build cairns, and leave every stone undisturbed.",
  },
];
