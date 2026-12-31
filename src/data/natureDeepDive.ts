import type { SeasonId } from "@/lib/types";

export type NatureTopicId =
  | "animals"
  | "flowers"
  | "mountains"
  | "water"
  | "aurora"
  | "sami"
  | "history"
  | "seasons"
  | "rules";

export type ArcticAnimalTrackType =
  | "moose"
  | "reindeer"
  | "arctic-fox"
  | "ptarmigan"
  | "golden-eagle"
  | "arctic-char";

export interface ArcticAnimal {
  id: string;
  name: string;
  swedishName: string;
  samiName: string;
  image: string;
  group: "Mammals" | "Birds" | "Lake";
  season: string;
  seasonTag: Record<SeasonId, string>;
  seasonNote: Record<SeasonId, string>;
  habitat: string;
  note: string;
  size: string;
  diet: string;
  bestTime: string;
  trackType: ArcticAnimalTrackType;
  trackTitle: string;
  trackSize: string;
  trackDescription: string;
  howToSpot: string;
  respectTip: string;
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
  id: string;
  name: string;
  latinName: string;
  swedishName: string;
  image: string;
  winterImage?: string;
  bloom: string;
  seasons: SeasonId[];
  seasonTag: Record<SeasonId, string>;
  seasonStatus: Record<SeasonId, string>;
  where: string;
  note: string;
  height: string;
  protection: string;
  funFact: string;
}

export interface WaterFeature {
  name: string;
  samiName?: string;
  image: string;
  stat: string;
  seasonTag: Record<SeasonId, string>;
  seasonState: Record<SeasonId, string>;
  summary: string;
}

export interface SamiSeason {
  sami: string;
  english: string;
  months: string;
  seasons: SeasonId[];
  reindeerNote: string;
}

export interface SamiTradition {
  title: string;
  samiTerm: string;
  summary: string;
}

export const SEASON_WILDLIFE_INTRO: Record<SeasonId, string> = {
  winter:
    "Abisko's rain shadow keeps snow seldom deep — helping moose thrive all winter. Watch fresh snow for moose, lynx, mountain hare, small rodent, and white willow grouse tracks, and spot white-throated dippers diving into open canyon whirlpools.",
  spring:
    "Returning sun awakens the fells — reindeer migrate west to calve on patches of snowless ground (keep distance) and ice fishing peaks on Torneträsk.",
  summer:
    "24-hour daylight brings singing nesting birds, reindeer on high snow patches, and clear alpine tarns alive with Arctic char.",
  autumn:
    "Crisp golden birch woods — prime season for spotting moose at dusk, reindeer in rut, and ptarmigan turning white.",
};

export const SEASON_FLORA_INTRO: Record<SeasonId, string> = {
  winter:
    "Most alpine flowers rest under an insulating snow blanket — look for frost-rimed mountain birches, cliff lichens, and hardy evergreen crowberry heath.",
  spring:
    "Snowmelt wakes the tundra fast — late May brings the first purple saxifrage cushions along bare slate and swelling mountain birch buds.",
  summer:
    "Peak Arctic bloom — Abisko's lime-rich dolomite soil turns Mt. Njullá and Ridonjira into Scandinavia's richest alpine flower garden.",
  autumn:
    "Peak Ruska — mountain birch glows gold, dwarf birch ignites crimson, and wild cloudberries and crowberries ripen across the tundra.",
};

export const SEASON_WATER_INTRO: Record<SeasonId, string> = {
  winter:
    "Lake Torneträsk locks under solid winter ice (Jan–May), while Abiskojåkka Canyon sculpts blue frozen waterfalls — underneath the canyon ice water still flows, so river ice is never safe.",
  spring:
    "Long sun softens lake ice near inlets and rivers — always verify ice thickness before spring-winter lake skiing, and stay off river mouths as May melt begins.",
  summer:
    "Torneträsk breaks free of ice in June, Abiskojåkka roars with turquoise meltwater, and Trollsjön gleams with 34 m visibility.",
  autumn:
    "Deep Lake Torneträsk stays open well into December — famous for glassy reflections of Ruska ridges and early Northern Lights.",
};

export const ARCTIC_ANIMALS: ArcticAnimal[] = [
  {
    id: "moose",
    name: "Moose (Elk)",
    swedishName: "Älg",
    samiName: "Sarvva",
    image: "./images/nature-wildlife.jpg",
    group: "Mammals",
    season: "Year-round · Best Autumn & Winter",
    seasonTag: {
      winter: "Active at dusk",
      spring: "Calving in birch woods",
      summer: "Near valley lakes",
      autumn: "Prime dusk sightings",
    },
    seasonNote: {
      winter: "Thriving in Abisko's shallow snow cover around Njakajaure & E10",
      spring: "Calving in quiet birch woods — give mothers extra space",
      summer: "Feeding on fresh willow & birch shoots near valley lakes",
      autumn: "Rutting season in golden birch forest — most active at dusk",
    },
    habitat: "Birch forest around Lake Njakajaure, Abisko Canyon & E10 at dusk",
    note: "Europe's largest land mammal thrives unusually well in Abisko because the rain shadow keeps snow seldom deep — letting moose browse willow and mountain birch twigs without burning huge energy wading through drifts. Their long stilt-like legs easily clear wind-crusted snow, and hollow winter hairs trap warm air even at −30°C. Bulls shed their wide antlers in late winter and regrow a fresh velvet-covered set each summer.",
    size: "1.7–2.1 m shoulder · up to 500 kg",
    diet: "Birch twigs, willow shoots, aquatic plants",
    bestTime: "Dawn & dusk",
    trackType: "moose",
    trackTitle: "Moose track in snow",
    trackSize: "12–16 cm",
    trackDescription: "Large, pointed heart-shaped cloven hooves with deep stride. In soft snow, two rear dewclaws leave distinct oval dots behind the main print.",
    howToSpot: "Look for freshly snapped birch tips at shoulder height, piles of dark oval pellets, and calm dark silhouettes pausing between white birch trunks along the quiet trail to Lake Njakajaure.",
    respectTip: "Keep at least 30–50 m distance (more if a cow is with her calf). Never follow a moose that turns its ears back or stops chewing — step quietly aside and let it move off.",
  },
  {
    id: "ptarmigan",
    name: "Willow Grouse (Ptarmigan)",
    swedishName: "Dalripa",
    samiName: "Rievssat",
    image: "./images/nature-ptarmigan.jpg",
    group: "Birds",
    season: "Year-round",
    seasonTag: {
      winter: "Snow-white winter coat",
      spring: "Changing coat",
      summer: "Mottled brown plumage",
      autumn: "Turning white",
    },
    seasonNote: {
      winter: "Pure snow-white plumage + feathered feet that act like natural snowshoes",
      spring: "Moulting into speckled brown as snow patches melt",
      summer: "Mottled brown camouflage with chicks across tundra heath",
      autumn: "Growing white winter feathers ahead of first October snow",
    },
    habitat: "Birch forest around STF, Njakajaure & Stornabben",
    note: "Willow grouse (Lagopus lagopus) are masters of Arctic disguise, moulting twice a year from mottled tundra-brown in summer to pure snow-white in winter — leaving only their black tail tips and dark eyes visible. Thick feathers grow right over their toes to act like natural snowshoes. On bitter nights they dive headfirst into soft powder to sleep inside an insulated snow cave where temperatures stay far warmer than the air outside.",
    size: "35–43 cm · ~550 g",
    diet: "Birch buds, willow twigs, berries & insects",
    bestTime: "Bright midday",
    trackType: "ptarmigan",
    trackTitle: "Grouse snow track",
    trackSize: "4–5 cm",
    trackDescription: "Neat winding chain of 3 fanned toes with feathered edges that soften the print. Often leads to small snow roost holes or wing-brush marks.",
    howToSpot: "Listen for the male's dry, chuckling 'kerr-kerr-kerr' call in the birch woods. On sunny winter days, scan edges of willow thickets where white birds crouch motionless until you are close.",
    respectTip: "If you accidentally flush a grouse from its snow burrow, move on calmly rather than chasing it for a closer photo — sudden flights waste vital winter calories.",
  },
  {
    id: "reindeer",
    name: "Reindeer",
    swedishName: "Ren",
    samiName: "Boazu",
    image: "./images/nature-reindeer.jpg",
    group: "Mammals",
    season: "Spring – Autumn (some in Winter)",
    seasonTag: {
      winter: "Small groups on ridges",
      spring: "Calving season",
      summer: "High snow patches",
      autumn: "Rut on golden fells",
    },
    seasonNote: {
      winter: "Most herds winter in eastern forests; small groups stay on ridges",
      spring: "Migrating west into high valleys to calve — keep dogs leashed",
      summer: "Grazing high snow patches on Mt. Njullá & Lapporten to dodge bugs",
      autumn: "Rutting across golden Ruska fells before November migration",
    },
    habitat: "Alpine slopes, Lapporten ridges, Torneträsk shore & E10 roadside",
    note: "Unlike wild North American caribou, every reindeer in Sweden is semi-domesticated and belongs to Sámi herding communities — around Abisko, Gabna and Laevas Sameby. Reindeer are uniquely adapted to the Arctic: both males and females grow antlers, their hollow coat hairs insulate efficiently, and their broad concave hooves spread weight on snow and turn sharp-edged to dig down to buried ground lichen. Even their eyes shift from gold in summer to deep blue in winter to gather dim twilight.",
    size: "0.9–1.2 m shoulder · 70–150 kg",
    diet: "Reindeer lichen (Cladonia), sedges, fungi",
    bestTime: "All day on open fells",
    trackType: "reindeer",
    trackTitle: "Reindeer hoof print",
    trackSize: "8–11 cm",
    trackDescription: "Wide, rounded crescent-shaped halves that splay like natural snowshoes — noticeably rounder and broader than a moose's pointed print.",
    howToSpot: "Look for shallow dug-out craters in wind-swept snow where reindeer paw for lichen, or listen for the soft clicking sound their ankle tendons make as they walk. In summer they gather on remaining snowfields high above treeline to escape mosquitoes.",
    respectTip: "Reindeer are working livestock and easily stressed — especially pregnant cows in spring. Keep a wide calm berth, never walk toward or surround a herd, keep dogs strictly leashed, and slow down along the E10.",
  },
  {
    id: "golden-eagle",
    name: "Golden Eagle",
    swedishName: "Kungsörn",
    samiName: "Goaskin",
    image: "./images/animal-golden-eagle.jpg",
    group: "Birds",
    season: "Year-round",
    seasonTag: {
      winter: "Along canyon ridges",
      spring: "Nesting on cliffs",
      summer: "Soaring above treeline",
      autumn: "Riding ridge updrafts",
    },
    seasonNote: {
      winter: "Patrolling clear cold ridgelines above Canyon & Lapporten",
      spring: "Nesting on steep alpine cliffs — scan morning ridge thermals",
      summer: "Soaring over open tundra valleys above the 600 m treeline",
      autumn: "Riding crisp autumn updrafts along Mt. Njullá cliffs",
    },
    habitat: "Thermal updrafts along Mt. Njullá, Canyon cliffs & Lapporten",
    note: "One of Scandinavia's most impressive predators, the golden eagle nests on remote ledges in the Scandes and remains around Abisko all year. Its broad dark-brown wings (named for the golden sheen on the nape of its neck) can span over 2.2 meters, allowing it to glide effortlessly for miles along ridge updrafts without a single wingbeat. Sharp telescopic eyesight lets it spot a white willow grouse or hare against snow from hundreds of meters above.",
    size: "190–225 cm wingspan",
    diet: "Mountain hares, grouse, lemmings, carrion",
    bestTime: "Clear windy mornings",
    trackType: "golden-eagle",
    trackTitle: "Flight silhouette",
    trackSize: "~210 cm span",
    trackDescription: "Rarely leaves tracks on snow — look up for long straight wings held in a shallow upward 'V' (dihedral) gliding along cliff updrafts.",
    howToSpot: "Watch the skyline above Abisko Canyon, Mt. Njullá, and Lapporten cliffs when crisp wind lifts off the slopes. Unlike ravens, a golden eagle has a much broader, plank-like wing profile and holds its wings in a gentle shallow 'V' while soaring.",
    respectTip: "Eagle nesting cliffs are strictly sensitive in late winter and spring (Feb–Jul). Observe exclusively with binoculars from marked valley trails and never fly drones anywhere near the park.",
  },
  {
    id: "arctic-fox",
    name: "Arctic Fox",
    swedishName: "Fjällräv",
    samiName: "Njálla",
    image: "./images/animal-arctic-fox.jpg",
    group: "Mammals",
    season: "Year-round (rare)",
    seasonTag: {
      winter: "Rare · high tundra",
      spring: "Shedding white coat",
      summer: "Brown-grey coat",
      autumn: "White coat returns",
    },
    seasonNote: {
      winter: "Thick snow-white winter coat on windswept high tundra (rare)",
      spring: "Shedding white fur on high alpine slopes above treeline",
      summer: "Brown-grey summer coat hunting lemmings in high mountains",
      autumn: "Growing dense white coat as Arctic frost returns",
    },
    habitat: "High open alpine tundra above the 600 m birch treeline",
    note: "Scandinavia's smallest native dog and one of Sweden's most endangered mammals, the Arctic fox lives strictly on the windswept alpine tundra above treeline. Its rounded ears, short muzzle, and fluffy tail conserve heat so efficiently that it doesn't even start shivering until around −40°C. Numbers swing sharply with the 3–4 year lemming cycle — conservation programs in the Swedish mountains carefully monitor dens and support the population against expanding red foxes.",
    size: "50–60 cm body · 3–5 kg",
    diet: "Lemmings, voles, birds & winter carrion",
    bestTime: "Quiet tundra mornings",
    trackType: "arctic-fox",
    trackTitle: "Arctic fox paw print",
    trackSize: "4–5.5 cm",
    trackDescription: "Compact rounded oval with 4 toe pads. In winter, thick insulating fur covers the sole, leaving a slightly blurred straight-line trail across open snow.",
    howToSpot: "Sightings are genuinely rare and unforgettable — usually above 600 m on high rocky plateaus along Kungsleden or Kårsavagge. Look for a tiny, low, remarkably fluffy white (winter) or slate-brown (summer) silhouette trotting in a straight line across the ridge.",
    respectTip: "Never approach a den, leave food scraps, or follow fresh fox tracks. If you are lucky enough to spot one, stay still, keep quiet, and enjoy the moment through binoculars or a zoom lens.",
  },
  {
    id: "arctic-char",
    name: "Arctic Char",
    swedishName: "Fjällröding",
    samiName: "Rávdu",
    image: "./images/animal-arctic-char.jpg",
    group: "Lake",
    season: "Ice fishing Feb–Apr · Open water Summer",
    seasonTag: {
      winter: "Under lake ice",
      spring: "Ice-fishing season",
      summer: "Cold open water",
      autumn: "Spawning shallows",
    },
    seasonNote: {
      winter: "Deep beneath Torneträsk ice (guided ice fishing starts late Feb)",
      spring: "Peak sunlit ice-fishing season on Torneträsk (Mar–Apr)",
      summer: "Open-water fishing in icy glacial streams & Torneträsk",
      autumn: "Spawning in cold rocky shallows before winter freeze-up",
    },
    habitat: "Cold, oxygen-rich depths of Lake Torneträsk & alpine tarns",
    note: "A true Ice Age survivor, Arctic char is the northernmost freshwater fish on Earth and has inhabited Lake Torneträsk's cold, crystal-clear depths ever since glaciers retreated ~9,500 years ago. It thrives in ultra-pure, oxygen-rich mountain water where few other fish can compete. During the autumn spawning season, males develop vivid coral-orange bellies and white-edged fins — making it both a biological emblem of Swedish Lapland and a prized traditional dish at local kitchens.",
    size: "30–55 cm typical",
    diet: "Plankton, aquatic insects & small fish",
    bestTime: "Mar–Apr ice · Jul–Aug",
    trackType: "arctic-char",
    trackTitle: "Profile & depth zone",
    trackSize: "5–40 m depth",
    trackDescription: "Spot the slender, dark-backed silhouette with pale spots and glowing coral-orange belly in clear cold water or beneath Torneträsk's spring ice.",
    howToSpot: "From June through September, look down from quiet shoreline rocks in calm bays when the water is glassy. In late winter and spring (Feb–Apr), guided ice-fishing trips on Lake Torneträsk bring you right over the deep basins where char cruise.",
    respectTip: "Fishing rules are strict around Abisko: special permits (fiskekort) are required outside protected zones, and local catch limits protect slow-growing alpine populations. Always check rules at STF or Naturum first.",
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
    id: "mountain-birch",
    name: "Mountain Birch & Dwarf Birch",
    latinName: "Betula pubescens / Betula nana",
    swedishName: "Fjällbjörk & Dvärgbjörk",
    image: "./images/flower-birch.jpg",
    winterImage: "./images/flora-birch-winter.jpg",
    bloom: "Year-round · Ruska Sep",
    seasons: ["winter", "spring", "summer", "autumn"],
    seasonTag: {
      winter: "Sculptural winter trunks",
      spring: "Buds swelling in May",
      summer: "Green valley canopy",
      autumn: "Golden Ruska glow",
    },
    seasonStatus: {
      winter: "Frost-coated sculptural trunks bending under winter snowpack",
      spring: "Swelling sticky buds awakening as snow retreats in May",
      summer: "Bright green valley canopy up to the ~600 m Arctic treeline",
      autumn: "Luminous golden birch woods & crimson dwarf birch tundra",
    },
    where: "Valley floor around STF, Njakajaure & slopes up to 600 m",
    note: "Abisko's twisted mountain birches survive extreme cold by storing energy in deep root networks and flexing under heavy snow loads. Never break even dead branches inside the National Park.",
    height: "2–8 m (dwarf birch 20–50 cm)",
    protection: "Protected in park — don't break branches",
    funFact: "Every 10–12 years, autumnal moth caterpillars defoliate parts of the valley — and the resilient birches regrow from their roots.",
  },
  {
    id: "reindeer-lichen",
    name: "Reindeer Lichen & Map Lichen",
    latinName: "Cladonia rangiferina / Rhizocarpon",
    swedishName: "Renlav & Kartlav",
    image: "./images/flora-lichen.jpg",
    bloom: "Visible year-round",
    seasons: ["winter", "spring", "summer", "autumn"],
    seasonTag: {
      winter: "Winter reindeer food",
      spring: "Exposed on ridges",
      summer: "Silver tundra mats",
      autumn: "Crisp against Ruska",
    },
    seasonStatus: {
      winter: "Exposed on wind-swept ridges — vital winter food for reindeer",
      spring: "Absorbing early snowmelt moisture across rocky slopes",
      summer: "Pale spongy mats & yellow-green crust patterns on boulders",
      autumn: "Crisp silver carpets glowing against crimson autumn heath",
    },
    where: "Wind-swept alpine ridges, boulders & dry birch forest floor",
    note: "Lichens are a symbiosis of fungus and algae that grow just millimeters per year — some crust lichens on Kärkevagge boulders are centuries old. Reindeer dig through winter snow to graze Cladonia.",
    height: "3–10 cm (crusts flat on rock)",
    protection: "Fragile — stay on trails",
    funFact: "A single dry step on crisp lichen breaks years of slow growth; stay on worn paths and boardwalks whenever possible.",
  },
  {
    id: "crowberry-heath",
    name: "Crowberry & Evergreen Heath",
    latinName: "Empetrum nigrum",
    swedishName: "Kråkbär",
    image: "./images/flora-crowberry.jpg",
    bloom: "Evergreen · Berries Aug–May",
    seasons: ["winter", "spring", "summer", "autumn"],
    seasonTag: {
      winter: "Evergreen under snow",
      spring: "Sweet thawed berries",
      summer: "Dark-green tundra mat",
      autumn: "Ripe black berries",
    },
    seasonStatus: {
      winter: "Evergreen needles & frozen berries insulated beneath snow",
      spring: "Overwintered frost-sweetened berries emerge on first bare patches",
      summer: "Dense dark-green needle carpets covering dry tundra ridges",
      autumn: "Laden with glossy black juicy berries (legal to pick!)",
    },
    where: "Dry mountain heath along Stornabben, Njakajaure & Kungsleden",
    note: "One of Abisko's toughest evergreen dwarf shrubs. Snow acts as a thermal blanket keeping the subnivean ground near 0°C even when winter air hits −25°C; its berries survive winter frozen and taste sweeter after thaw.",
    height: "10–25 cm mat",
    protection: "Berries legal to pick",
    funFact: "Crowberry leaves release natural compounds into the soil that slow competing plants, helping it dominate dry Arctic ridges.",
  },
  {
    id: "purple-saxifrage",
    name: "Purple Saxifrage",
    latinName: "Saxifraga oppositifolia",
    swedishName: "Purpurbräcka",
    image: "./images/flower-saxifrage.jpg",
    bloom: "Late May – June",
    seasons: ["spring", "summer"],
    seasonTag: {
      winter: "Dormant under snow",
      spring: "First spring bloom",
      summer: "Snow-edge blooms",
      autumn: "Green cushion resting",
    },
    seasonStatus: {
      winter: "Dormant cushion tucked under alpine snow",
      spring: "First flower of Arctic spring — magenta blooms on bare slate",
      summer: "Blooming on high cool snowmelt edges into early July",
      autumn: "Compact green cushion preparing buds for next spring",
    },
    where: "Gravel banks, rocky canyon cliffs & melting snow edges",
    note: "One of the earliest flowers to bloom in the entire Arctic — carpeting bare lime-rich slate and canyon ledges in vivid magenta cushions while snowdrifts linger right beside it. Growing tightly against the rock shields it from icy wind and lets it blossom weeks before most alpine species even sprout.",
    height: "3–8 cm cushion",
    protection: "Protected — admire only",
    funFact: "Its tight low cushion traps solar heat up to 10°C warmer than the surrounding air so bees can visit early in spring.",
  },
  {
    id: "lapland-rhododendron",
    name: "Lapland Rhododendron",
    latinName: "Rhododendron lapponicum",
    swedishName: "Lapsk alpros",
    image: "./images/nature-flowers.jpg",
    bloom: "Mid-June",
    seasons: ["summer"],
    seasonTag: {
      winter: "Dormant alpine shrub",
      spring: "Buds waiting for thaw",
      summer: "Peak bloom · mid-June",
      autumn: "Hardening for winter",
    },
    seasonStatus: {
      winter: "Tiny evergreen shrub dormant beneath alpine snow",
      spring: "Tight flower buds waiting for June snowmelt",
      summer: "In bloom — fragrant violet-pink carpets on Mt. Njullá",
      autumn: "Leathery evergreen leaves hardening for Arctic winter",
    },
    where: "Lime-rich dry ridges on Mt. Njullá (Blomsterbacken) & Ridonjira",
    note: "Abisko's botanical crown jewel — a miniature 5–15 cm evergreen shrub bursting with fragrant violet-pink blooms right after snowmelt. It depends on the rare calcium-rich dolomite bedrock on Mt. Njullá, which is why Abisko hosts one of Scandinavia's most accessible displays of this Arctic specialist.",
    height: "5–15 cm shrub",
    protection: "Strictly protected — never pick",
    funFact: "Unlike tall garden rhododendrons, this Arctic miniature grows slowly along wind-blasted limestone crests and can live for decades.",
  },
  {
    id: "mountain-avens",
    name: "Mountain Avens",
    latinName: "Dryas octopetala",
    swedishName: "Fjällsippa",
    image: "./images/flower-mountain-avens.jpg",
    bloom: "June – July",
    seasons: ["summer"],
    seasonTag: {
      winter: "Dormant woody mat",
      spring: "Emerging on ridges",
      summer: "White 8-petal blooms",
      autumn: "Silver seed heads",
    },
    seasonStatus: {
      winter: "Dormant woody mat beneath wind-packed snow",
      spring: "Emerging on calcareous ridges as snow melts",
      summer: "Creamy 8-petaled white blooms across rocky ridges",
      autumn: "Feathery silver seed heads catching low autumn sun",
    },
    where: "Wind-swept alpine ridges & rocky slopes above 600 m",
    note: "Lapland's provincial flower, forming low woody mats studded with creamy 8-petaled blooms on dry calcium-rich scree above treeline. It thrives where few plants survive thanks to deep taproots and nitrogen-fixing root nodules. Its fossilized leaves even gave the Ice Age 'Younger Dryas' cold period its name.",
    height: "5–12 cm mat",
    protection: "Protected in park — admire only",
    funFact: "Its parabolic white petals rotate slightly to track the Midnight Sun, warming insects that rest inside the bloom.",
  },
  {
    id: "arctic-orchids",
    name: "Rare Arctic Orchids",
    latinName: "Dactylorhiza lapponica",
    swedishName: "Fjällorkidéer",
    image: "./images/flower-arctic-orchid.jpg",
    bloom: "Late June – July",
    seasons: ["summer"],
    seasonTag: {
      winter: "Tubers under frost",
      spring: "First spring shoots",
      summer: "Peak meadow bloom",
      autumn: "Dispersing seeds",
    },
    seasonStatus: {
      winter: "Underground tubers sleeping beneath frozen soil",
      spring: "First shoots emerging in late May / June thaw",
      summer: "Peak bloom across calcareous alpine meadows",
      autumn: "Seed pods dispersing fine dust-like seeds",
    },
    where: "Calcareous meadows on Mt. Njullá, Ridonjira & Njakajaure bogs",
    note: "Abisko's lime-rich dolomite soil supports more than a dozen wild orchid species — including the delicate Lapland marsh-orchid and tiny white-flowered alpine species. Protecting this extraordinary sub-Arctic botanical richness was one of the core reasons Abisko became one of Europe's very first national parks in 1909.",
    height: "10–25 cm",
    protection: "Strictly protected — never pick",
    funFact: "Orchid seeds contain no food reserve — they depend on specific soil fungi to germinate and can take years before flowering once.",
  },
  {
    id: "cloudberry",
    name: "Cloudberry",
    latinName: "Rubus chamaemorus",
    swedishName: "Hjortron",
    image: "./images/nature-cloudberry.jpg",
    bloom: "Flower Jun · Berry Aug–Sep",
    seasons: ["summer", "autumn"],
    seasonTag: {
      winter: "Dormant in peat bogs",
      spring: "Fresh leaves sprouting",
      summer: "White flowers · Aug amber",
      autumn: "Ripe golden berries",
    },
    seasonStatus: {
      winter: "Perennial roots dormant under frozen peat bogs",
      spring: "Sprouting fresh crinkled leaves in thawing bogs",
      summer: "Delicate white single flowers in June; berries turning amber in Aug",
      autumn: "Ripe golden 'Lapland Gold' berries — legal to pick in the park!",
    },
    where: "Moist alpine bogs & boardwalk edges near Njakajaure",
    note: "Known across Sweden as 'Lapland's Gold', cloudberries ripen in late summer from firm red-pink drupelets into soft, honey-sweet amber berries packed with vitamin C. They grow exclusively in cool wet peat bogs. Visitors are welcome to pick ripe berries inside Abisko National Park — just stay respectful of wet boardwalk edges and leave flowers untouched.",
    height: "10–20 cm",
    protection: "Ripe berries legal to pick",
    funFact: "Cloudberry plants are male or female — each bog patch needs both to pollinate, and a late June frost can wipe out an entire harvest.",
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
    seasonTag: {
      winter: "Solid winter ice",
      spring: "Softening spring ice",
      summer: "Open glacial water",
      autumn: "Mirror aurora water",
    },
    seasonState: {
      winter: "Freezes late Dec–Jan; thick solid ice Feb–Apr",
      spring: "Bright snow-covered ice — avoid river mouths as thaw begins",
      summer: "Ice breaks up in June; crystal-cold open glacial water",
      autumn: "Ice-free into Dec — mirror reflections for early aurora",
    },
    summary:
      "A 17.1 km³ glacial basin (51 m average depth) monitored since 1904. Its deep thermal mass delays freezing until late December — creating mirror autumn aurora reflections before locking under solid ice until June.",
  },
  {
    name: "Abiskojåkka Canyon & Delta",
    samiName: "Ábeskoeatnu",
    image: "./images/nature-canyon.jpg",
    stat: "20 m gorge",
    seasonTag: {
      winter: "Blue frozen icefalls",
      spring: "May snowmelt surge",
      summer: "Roaring rapids",
      autumn: "Golden birch gorge",
    },
    seasonState: {
      winter: "Sculpted blue icefalls & snow bridges (stay behind railings)",
      spring: "Thundering snowmelt surge breaking up canyon ice in May",
      summer: "Roaring turquoise glacial rapids & braided delta channels",
      autumn: "Crisp clear water framed by golden birch cliffs",
    },
    summary:
      "After the last Ice Age, meltwater sliced a 20-meter canyon straight through soft calcareous slate and pale dolomite marble, carrying glacial sediment out to a wide braided delta in Torneträsk.",
  },
  {
    name: "Lake Abiskojaure & Njakajaure",
    samiName: "Ábeskojávri · Njáhkájávri",
    image: "./images/place-abiskojaure.jpg",
    stat: "Glacial valley lakes",
    seasonTag: {
      winter: "Frozen winter basins",
      spring: "Marked ski trails",
      summer: "Calm turquoise lakes",
      autumn: "Dusk moose habitat",
    },
    seasonState: {
      winter: "Frozen quiet winter basins along the ski & snowshoe routes",
      spring: "Sunlit frozen lake flats — follow marked winter trail poles",
      summer: "Calm turquoise valley lakes surrounded by birch & willow",
      autumn: "Golden birch reflections & peaceful moose habitat at dusk",
    },
    summary:
      "Abiskojaure feeds the roaring Abiskojåkka river along the Kungsleden trail, while sheltered Lake Njakajaure sits quietly in the mountain birch forest just 2.5 km from STF.",
  },
  {
    name: "Trollsjön (Lake Rissajaure)",
    samiName: "Rissájávri",
    image: "./images/place-trollsjon.jpg",
    stat: "34 m clarity",
    seasonTag: {
      winter: "Buried in snow",
      spring: "Ice-bound tarn",
      summer: "34 m crystal clarity",
      autumn: "Emerald clarity",
    },
    seasonState: {
      winter: "Frozen solid & buried under meters of avalanche-prone snow",
      spring: "Ice-bound high alpine tarn — summer/autumn hike only",
      summer: "Ice melts late Jun/Jul revealing Sweden's clearest lake (34 m)",
      autumn: "Crisp emerald clarity before early October freeze-up",
    },
    summary:
      "Sweden's clearest lake — a nutrient-poor glacial tarn in the Kärkevagge boulder valley where you can see the lakebed 34 meters down through crystal turquoise meltwater.",
  },
];

export const SAMI_EIGHT_SEASONS: SamiSeason[] = [
  {
    sami: "Dálvi",
    english: "Winter",
    months: "Dec – Feb",
    seasons: ["winter"],
    reindeerNote: "Deep snow & Polar Night; reindeer dig through powder for ground lichen in winter forests.",
  },
  {
    sami: "Giđđadálvi",
    english: "Spring-Winter",
    months: "Mar – Apr",
    seasons: ["spring"],
    reindeerNote: "Bright sun returns; herders guide pregnant cows west up into peaceful mountain valleys.",
  },
  {
    sami: "Giđđa",
    english: "Spring",
    months: "May",
    seasons: ["spring"],
    reindeerNote: "Calving season in quiet high mountains — keep extra distance and dogs strictly leashed.",
  },
  {
    sami: "Giđđageassi",
    english: "Spring-Summer",
    months: "June",
    seasons: ["summer"],
    reindeerNote: "Midnight Sun & lush shoots; reindeer graze fresh alpine tundra.",
  },
  {
    sami: "Geassi",
    english: "Summer",
    months: "July",
    seasons: ["summer"],
    reindeerNote: "Calf marking & high snow patches where reindeer escape heat and mosquitoes.",
  },
  {
    sami: "Čakčageassi",
    english: "Autumn-Summer",
    months: "August",
    seasons: ["summer", "autumn"],
    reindeerNote: "First cool evenings; reindeer build fat reserves on mushrooms and tundra shrubs.",
  },
  {
    sami: "Čakča",
    english: "Autumn",
    months: "Sep – Oct",
    seasons: ["autumn"],
    reindeerNote: "Ruska foliage & reindeer rutting season across the golden fells.",
  },
  {
    sami: "Čakčadálvi",
    english: "Autumn-Winter",
    months: "November",
    seasons: ["autumn", "winter"],
    reindeerNote: "First snow & frozen lakes; herds gather and migrate east toward winter lichen forests.",
  },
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

export interface NationalParkLandmark {
  id: string;
  tag: string;
  title: string;
  image: string;
  summary: string;
}

export const ABISKO_PARK_STATS: { value: string; label: string }[] = [
  { value: "1909", label: "Founded" },
  { value: "77 km²", label: "Area" },
  { value: "1,169 m", label: "Mt. Njullá" },
  { value: "Free", label: "Naturum" },
];

export const ABISKO_PARK_LANDMARKS: NationalParkLandmark[] = [
  {
    id: "naturum",
    tag: "Visitor Center · Free",
    title: "naturum Abisko",
    image: "./images/place-abisko-park.jpg",
    summary:
      "The official gateway to Abisko National Park with hands-on exhibits on Sámi culture, Arctic wildlife, Lapporten geology, and helpful rangers sharing daily trail & snow advice.",
  },
  {
    id: "kungsleden-start",
    tag: "Since 1902 · Mile 0",
    title: "Kungsleden Portal & STF",
    image: "./images/place-stf.jpg",
    summary:
      "Just after the Malmbanan railway arrived in 1902, Svenska Turistföreningen (STF) opened Abisko Turiststation — today Mile 0 of the 440 km King's Trail winding south through Swedish Lapland.",
  },
  {
    id: "canyon-gorge",
    tag: "20 m Marble Gorge",
    title: "Abiskojåkka Canyon",
    image: "./images/nature-canyon.jpg",
    summary:
      "Carved by post-Ice-Age meltwater straight through layered slate and pale dolomite marble, featuring viewing bridges, frozen turquoise winter ice falls, and a historic 1900 rail tunnel.",
  },
  {
    id: "njulla-flora",
    tag: "Rich Alpine Flora",
    title: "Mt. Njullá & Ridonjira",
    image: "./images/place-njulla.jpg",
    summary:
      "Lime-rich bedrock nourishes rare Arctic orchids like Lappfela (Lapland Alpine Orchid), Mountain Avens (Lapland's provincial flower), and cushions of purple saxifrage.",
  },
  {
    id: "bird-delta",
    tag: "Closed 1 May – 31 Jul",
    title: "Abiskojåkka Bird Delta",
    image: "./images/nature-tornetrask.jpg",
    summary:
      "Where emerald river channels fan into Lake Torneträsk — a vital Arctic nesting sanctuary for waders, Arctic terns, and golden plovers each spring and early summer.",
  },
];

