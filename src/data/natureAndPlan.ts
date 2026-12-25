export interface ParkRule {
  id: string;
  title: string;
  allowed: boolean;
  detail: string;
}

export interface WildlifeSpecies {
  name: string;
  localName: string;
  where: string;
  bestSeason: string;
  note: string;
}

export interface TransportOption {
  id: string;
  mode: string;
  title: string;
  duration: string;
  frequency: string;
  summary: string;
  bookingTip: string;
  links: { label: string; url: string }[];
}

export interface PackingItem {
  id: string;
  label: string;
  group: "Cold & Winter" | "Summer & Autumn" | "Always Essential";
  note: string;
}

export const PARK_RULES: ParkRule[] = [
  {
    id: "no-drones",
    title: "No Drones in National Park",
    allowed: false,
    detail:
      "Flying drones is strictly forbidden inside Abisko National Park to protect wildlife and mountain peace.",
  },
  {
    id: "camping",
    title: "Tent Only at Designated Sites",
    allowed: false,
    detail:
      "Unlike general Swedish Allemansrätten, wild camping is banned in the park. Use Nissunjåkka, Abiskojaure, or the STF campsite.",
  },
  {
    id: "campfires",
    title: "Fires Only at Official Fireplaces",
    allowed: false,
    detail:
      "No open fires on the ground and never break branches off birch trees (even dead wood). Camp stoves are allowed.",
  },
  {
    id: "flora",
    title: "Leave Flowers, Rocks & Fossils",
    allowed: false,
    detail:
      "Picking flowers, lichens, or collecting stones is prohibited (you may pick berries & edible mushrooms).",
  },
  {
    id: "dogs",
    title: "Dogs Always on a Leash",
    allowed: false,
    detail:
      "Dogs must remain leashed year-round to protect reindeer herds and ground-nesting Arctic birds.",
  },
  {
    id: "snowmobiles",
    title: "No Snowmobiles Inside Park",
    allowed: false,
    detail:
      "Motorized snowmobiles are forbidden in Abisko National Park — guided tours run east of Abisko Östra.",
  },
  {
    id: "water",
    title: "Drink Fresh Mountain Streams",
    allowed: true,
    detail:
      "Fast-flowing clear alpine streams and Lake Torneträsk water away from huts are naturally pure and crisp.",
  },
  {
    id: "trails",
    title: "Roam Freely on Foot or Skis",
    allowed: true,
    detail:
      "Enjoy trails, viewpoints, photography, and berry picking responsibly — pack out every wrapper.",
  },
];

export const WILDLIFE: WildlifeSpecies[] = [
  {
    name: "Moose (Elk)",
    localName: "Älg",
    where: "Birch forest around Njakajaure, Canyon & along E10 at dusk",
    bestSeason: "Year-round (especially autumn & winter)",
    note: "Keep 50+ meters distance — moose look calm but can charge if cornered.",
  },
  {
    name: "Reindeer",
    localName: "Ren",
    where: "Mountain slopes, Torneträsk shore & E10 highway",
    bestSeason: "Spring through Autumn (some year-round)",
    note: "All reindeer are semi-domesticated and owned by Gabna & Laevas Sámi villages. Never chase, feed, or block them.",
  },
  {
    name: "Arctic Fox",
    localName: "Fjällräv",
    where: "High alpine tundra above tree line (rare!)",
    bestSeason: "Summer & Winter",
    note: "Endangered and protected — observe only through binoculars from afar.",
  },
  {
    name: "Willow Ptarmigan",
    localName: "Dalripa",
    where: "Snowy birch forest near STF & Stornabben",
    bestSeason: "Winter (pure white plumage) & Summer (mottled brown)",
    note: "Listen for their distinctive wooden cackling call in quiet winter birch woods.",
  },
  {
    name: "Golden Eagle",
    localName: "Kungsörn",
    where: "Soaring along Mt. Njullá & Lapporten ridges",
    bestSeason: "Year-round",
    note: "Look up along thermals over the canyon cliffs on clear mornings.",
  },
];

export const TRANSPORT_OPTIONS: TransportOption[] = [
  {
    id: "train",
    mode: "Train",
    title: "SJ Night Train & Vy Arctic Train",
    duration: "17h from Stockholm · 1h 15m from Kiruna · 1h 30m from Narvik",
    frequency: "2–3 trains daily in each direction",
    summary:
      "The most scenic and reliable way to reach Abisko. Direct overnight sleeper Train 94 runs Stockholm → Kiruna → Abisko → Narvik, and daytime Arctic Trains connect Kiruna and Norway's fjords.",
    bookingTip:
      "Double-check your stop before booking: 'Abisko Östra' (village, Guesthouse, Mountain Lodge, supermarket) vs. 'Abisko Turiststation' (STF & Sky Station).",
    links: [
      { label: "SJ.se (Sweden)", url: "https://www.sj.se/en" },
      { label: "Vy.se (Arctic Train)", url: "https://www.vy.se/en" },
    ],
  },
  {
    id: "flight-kiruna",
    mode: "Plane + Transfer",
    title: "Kiruna Airport (KRN) → Abisko",
    duration: "1h 20m – 1h 35m drive (100 km along E10)",
    frequency: "Daily SAS / Norwegian flights from Stockholm (ARN)",
    summary:
      "Closest airport to Abisko. Connect via pre-booked airport shuttle transfer (Visit Abisko / Kiruna Buss), rental car, taxi, or shuttle into Kiruna + Arctic Train.",
    bookingTip:
      "Pre-book airport transfer shuttles at least 48h ahead — there are no spontaneous walk-up buses waiting at Kiruna Airport for Abisko.",
    links: [
      { label: "Kiruna Airport (Swedavia)", url: "https://www.swedavia.com/kiruna/" },
      { label: "Länstrafiken Bus 91", url: "https://lanstrafikennorrbotten.se/" },
    ],
  },
  {
    id: "flight-narvik",
    mode: "Norway Option",
    title: "Harstad/Narvik Evenes Airport (EVE)",
    duration: "2h 15m – 2h 45m via Narvik & E10",
    frequency: "Flights from Oslo + scenic Arctic Train from Narvik",
    summary:
      "A great alternative if combining Abisko with Lofoten or Tromsø. Take the airport bus to Narvik, then ride the spectacular Ofoten Railway right into Abisko.",
    bookingTip:
      "No border control hassle inside Schengen, though remember Norway uses NOK and Sweden uses SEK (cards accepted everywhere!).",
    links: [{ label: "Arctic Train Narvik", url: "https://www.vy.se/en" }],
  },
  {
    id: "car-e10",
    mode: "Car / E10",
    title: "Driving the E10 Arctic Highway",
    duration: "1h 15m from Kiruna · 1h 10m from Narvik",
    frequency: "Open year-round (watch storm closures near Riksgränsen)",
    summary:
      "Spectacular highway hugging Lake Torneträsk. Winter tires are legally required Dec 1 – Mar 31 (studded tires strongly recommended for icy snowpack).",
    bookingTip:
      "Watch constantly for reindeer & moose on the road, fuel up in Kiruna or Abisko Östra (automated card pump), and check Trafikverket before crossing toward Norway in winter gales.",
    links: [
      { label: "Trafikverket Road Status", url: "https://www.trafikverket.se/trafikinformation/vag/" },
    ],
  },
];

export const PACKING_ITEMS: PackingItem[] = [
  {
    id: "pack-wool-base",
    label: "Merino wool base layer (top & bottoms)",
    group: "Cold & Winter",
    note: "Avoid cotton — it traps sweat and chills you fast.",
  },
  {
    id: "pack-down",
    label: "Windproof down parka + fleece mid-layer",
    group: "Cold & Winter",
    note: "Standing still for aurora feels 10°C colder than walking.",
  },
  {
    id: "pack-boots",
    label: "Insulated winter boots + thick wool socks",
    group: "Cold & Winter",
    note: "Leave toe wiggle room — tight boots cut circulation.",
  },
  {
    id: "pack-mittens",
    label: "Warm mittens + thin touchscreen liner gloves",
    group: "Cold & Winter",
    note: "Mittens beat fingered gloves in -20°C.",
  },
  {
    id: "pack-microspikes",
    label: "Slip-on ice cleats / microspikes (broddar)",
    group: "Cold & Winter",
    note: "Lifesaver on icy village paths & Stornabben in Nov–Apr.",
  },
  {
    id: "pack-headlamp",
    label: "Headlamp (ideally with red-light mode)",
    group: "Always Essential",
    note: "Essential from October through March — sunset comes early.",
  },
  {
    id: "pack-powerbank",
    label: "Power bank + short cable (keep in inner pocket)",
    group: "Always Essential",
    note: "Sub-zero cold drains phone batteries in 20 minutes.",
  },
  {
    id: "pack-thermos",
    label: "Insulated thermos / refillable bottle",
    group: "Always Essential",
    note: "Hot tea on a lake shore or cold alpine stream water in summer.",
  },
  {
    id: "pack-shell",
    label: "Waterproof wind shell & sturdy hiking boots",
    group: "Summer & Autumn",
    note: "Mountain rain & wind arrive fast even on sunny July days.",
  },
  {
    id: "pack-mosquito",
    label: "Mosquito repellent & lightweight head net",
    group: "Summer & Autumn",
    note: "Essential late June – July in sheltered birch forests.",
  },
  {
    id: "pack-sleepmask",
    label: "Sleep mask & UV400 sunglasses",
    group: "Summer & Autumn",
    note: "For 24-hour Midnight Sun brightness (and spring snow glare!).",
  },
];

export interface GearRentalSpot {
  id: string;
  name: string;
  who: string;
  hub: string;
  items: string;
  tip: string;
  url?: string;
}

export interface PracticalTip {
  id: string;
  title: string;
  tag: string;
  detail: string;
}

export const GEAR_RENTALS: GearRentalSpot[] = [
  {
    id: "rent-stf",
    name: "STF Shop Fjällboden & Rental",
    who: "Open to everyone",
    hub: "Abisko Turiststation",
    items:
      "Nordic touring skis, cross-country skis, snowshoes, winter overalls & boots, poles, pulka sleds, summer tents, sleeping bags & Trangia stoves.",
    tip: "Pre-book by email (abisko.butik@stfturist.se) at least a week ahead in high season — popular sizes sell out. Even offers one-way Kungsleden rental (drop off in Nikkaluokta). STF members get 15% off.",
    url: "https://www.swedishtouristassociation.com/facilities/stf-abisko-turiststation/shop/",
  },
  {
    id: "rent-aml",
    name: "Abisko Mountain Lodge (AML)",
    who: "Lodge & tour guests",
    hub: "Abisko Östra",
    items:
      "Warm expedition winter suits, boots, snowshoes, ski-touring gear & avalanche safety kits (transceiver, shovel, probe) for lodge guests and guided tours.",
    tip: "Ask at reception or when booking your stay/backcountry guide — ideal if staying in Abisko Östra without carrying heavy winter gear.",
    url: "https://abiskomountainlodge.se/",
  },
  {
    id: "rent-guesthouse",
    name: "Abisko Guesthouse & Activities",
    who: "Guests & tour bookings",
    hub: "Abisko Östra",
    items:
      "Thermal snowsuits, insulated Arctic boots, snowshoes, and slip-on microspikes (broddar).",
    tip: "Conveniently right next to GF Supermarket — thermal overalls and boots are automatically included on their guided snowmobile, husky & aurora tours.",
    url: "https://abiskoguesthouse.com/",
  },
  {
    id: "rent-tours",
    name: "Guided Tours (Gear Usually Included)",
    who: "Tour participants",
    hub: "Valley-wide",
    items:
      "Expedition overalls, Arctic boots, helmets, crampons & ice axes (ice climbing), and tripods (aurora photo tours).",
    tip: "Always check what your booked tour includes before paying separately to rent a snowsuit for the same day.",
  },
];

export const PRACTICAL_TIPS: PracticalTip[] = [
  {
    id: "tip-cashless",
    title: "Card Only — No ATM in Abisko",
    tag: "Money",
    detail:
      "Sweden is nearly 100% cashless. Visa, Mastercard, and Apple/Google Pay work everywhere (trains, STF, GF Supermarket, restaurants). There is no ATM in Abisko.",
  },
  {
    id: "tip-pharmacy",
    title: "No Pharmacy — Pre-Order Pickup Only",
    tag: "Health & Mail",
    detail:
      "Bring any personal prescription medication with you. GF Supermarket acts as an Apoteket, PostNord, and Systembolaget pickup agent (ombud) for online orders placed days ahead; nearest walk-in pharmacy & outdoor gear shops are in Kiruna (95 km).",
  },
  {
    id: "tip-batteries",
    title: "Cold Kills Phone Batteries Fast",
    tag: "Sub-Zero Tech",
    detail:
      "Below −15°C, phones can drop from 60% to 0% in minutes. Keep your phone and a small power bank inside an inner coat pocket close to body heat.",
  },
  {
    id: "tip-dryroom",
    title: "Use Lodge Drying Rooms (Torkrum)",
    tag: "Local Habit",
    detail:
      "STF, lodges, and mountain cabins have heated drying rooms. Shake snow off boots outside and hang gloves, shells, and liners overnight so everything starts warm and dry.",
  },
  {
    id: "tip-tapwater",
    title: "Crystal-Clear Tap & Stream Water",
    tag: "Water",
    detail:
      "Tap water in Abisko is pure Arctic mountain water — bring a reusable bottle or thermos instead of buying plastic bottles. In summer, fast-flowing alpine streams above trails are generally drinkable.",
  },
];

