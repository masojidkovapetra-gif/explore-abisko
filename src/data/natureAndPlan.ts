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

export type TransportCategory = "train" | "bus" | "taxi" | "other";

export type TransportRouteId =
  | "kiruna-airport"
  | "stockholm"
  | "narvik"
  | "local";

export interface TransportOption {
  id: string;
  category: TransportCategory;
  routes: TransportRouteId[];
  mode: string;
  title: string;
  duration: string;
  frequency: string;
  priceHint?: string;
  summary: string;
  details: string[];
  bookingTip: string;
  bookingCta: { label: string; url: string };
  phone?: string;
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
    id: "camping",
    title: "Tent Only at 3 Designated Campgrounds",
    allowed: false,
    detail:
      "You must not pitch a tent except at the 3 official campgrounds: STF Tourist Station, Nissonjohka (4 km on Kungsleden), and the Abiskojaure cabins.",
  },
  {
    id: "campfires",
    title: "Fires Only at Designated Fireplaces",
    allowed: false,
    detail:
      "You must not light a fire or use a grill except at a designated fireplace. Using a camp stove IS permitted.",
  },
  {
    id: "no-drones",
    title: "No Starting or Landing a Drone",
    allowed: false,
    detail:
      "Starting or landing a drone is strictly prohibited anywhere inside Abisko National Park.",
  },
  {
    id: "dogs",
    title: "Strict Dog Rules (Leash Dates & Trails)",
    allowed: false,
    detail:
      "Dogs are generally prohibited, EXCEPT a dog on a leash may be brought anywhere in the park between 1 January and 30 April, and at all times of year on roads, marked trails, and immediately around STF Tourist Station & Abiskojaure cabins.",
  },
  {
    id: "delta-closed",
    title: "Abiskojåkka Delta Closed 1 May – 31 July",
    allowed: false,
    detail:
      "You must not enter the Abiskojåkka Delta between 1 May and 31 July to protect nesting Arctic birds.",
  },
  {
    id: "flora",
    title: "No Picking Plants or Damaging Trees",
    allowed: false,
    detail:
      "Do not pick or dig up plants, or damage living/dead trees, bushes, objects, or land. Edible berries and mushrooms MAY be picked.",
  },
  {
    id: "wildlife-fishing",
    title: "No Fishing, Hunting or Disturbing Wildlife",
    allowed: false,
    detail:
      "You must not fish, hunt, kill, capture animals, or remove eggs or nests. Keep a calm, safe distance from moose and reindeer.",
  },
  {
    id: "snowmobiles",
    title: "No Motorised Vehicles Off-Road",
    allowed: false,
    detail:
      "Do not ride or use motorised vehicles off roads or official snowmobile trails. Special regulations & permits apply to dog sleds, groups, and organised activities (sverigesnationalparker.se).",
  },
  {
    id: "water",
    title: "Camp Stoves, Berries & Mountain Streams",
    allowed: true,
    detail:
      "Camp stoves are permitted, edible berries & mushrooms may be picked, and clear alpine streams away from huts are crisp and drinkable.",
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
    id: "train-night",
    category: "train",
    routes: ["stockholm", "narvik"],
    mode: "Night Train",
    title: "SJ Night Train (Stockholm ⇄ Abisko ⇄ Narvik)",
    duration: "~17h from Stockholm C / Arlanda",
    frequency: "Daily direct overnight sleeper (Trains 94 & 93, no change at Boden since Dec 2026)",
    priceHint: "Book early",
    summary:
      "The classic Arctic railway journey across Sweden into Lapland. Direct sleeper Train 94 departs Stockholm C in the evening (also stops at Arlanda C) and arrives in Abisko the next morning — with through service restored from Dec 13, 2026.",
    details: [
      "Choose between reclining seats, 6-bed couchettes, 2/3-bed sleepers, or 1st-class private compartments with shower.",
      "Stops at both Abisko Östra and Abisko Turiststation — pick the right stop on your ticket.",
      "Check SJ.se before summer travel: planned track maintenance on Malmbanan can occasionally affect schedules or require a replacement bus.",
    ],
    bookingTip:
      "Book 2–3 months ahead for Dec–Mar aurora season. Booking your whole route on one SJ ticket includes SJ's travel guarantee if delays happen.",
    bookingCta: { label: "Book on SJ.se", url: "https://www.sj.se/en" },
    links: [
      { label: "SJ.se Timetables & Tickets", url: "https://www.sj.se/en" },
    ],
  },
  {
    id: "train-arctic",
    category: "train",
    routes: ["kiruna-airport", "narvik", "local"],
    mode: "Regional Train",
    title: "Arctic Circle Train (Kiruna ⇄ Abisko ⇄ Narvik)",
    duration: "1h 15m Kiruna · 10m Björkliden · 30m Riksgränsen · 1h 30m Narvik",
    frequency: "2–3 trains daily each way",
    priceHint: "From ~90 SEK",
    summary:
      "Daytime regional and scenic trains linking Kiruna, Abisko, Björkliden, Riksgränsen, and Norway's Ofoten Line down to Narvik fjord.",
    details: [
      "Easy car-free day trips: 10 min to Björkliden ski slopes, 30 min to Riksgränsen, or 1.5h down the steep fjord cliffs to Narvik.",
      "No ticket booths or machines at Abisko stations — buy your ticket in the SJ or Vy app before boarding.",
      "Sit on the right side heading north (left heading south) for the best Lake Torneträsk & fjord views.",
    ],
    bookingTip:
      "Heavy iron-ore freight shares this single-track line (Malmbanan) — allow a generous buffer before flights out of Kiruna.",
    bookingCta: { label: "Book on SJ.se", url: "https://www.sj.se/en" },
    links: [
      { label: "SJ.se (Sweden)", url: "https://www.sj.se/en" },
      { label: "Vy.se (Ofoten Line)", url: "https://www.vy.se/en" },
    ],
  },
  {
    id: "bus-91",
    category: "bus",
    routes: ["kiruna-airport", "local", "narvik"],
    mode: "Public Bus",
    title: "Länstrafiken Norrbotten — Bus Line 91",
    duration: "1h 25m Kiruna ⇄ Abisko · continues to Björkliden & Riksgränsen",
    frequency: "1–2 daily (seasonal timetable)",
    priceHint: "~150–250 SEK",
    summary:
      "Affordable regional public coach running along the E10 between Kiruna bus station, Kiruna Airport (select runs), Abisko Östra, Abisko Turiststation, Björkliden, and Riksgränsen.",
    details: [
      "Buy tickets in the Länstrafiken Norrbotten app or tap a contactless card directly on the bus.",
      "Great budget option between Abisko Östra, Turiststation, and Björkliden when times line up.",
      "To continue into Narvik (Norway) by bus, change at Riksgränsen to the Norwegian connecting bus.",
    ],
    bookingTip:
      "Line 91 runs on a strict public timetable and cannot wait for delayed flights. Always verify the seasonal schedule before relying on it.",
    bookingCta: {
      label: "Timetable & Tickets",
      url: "https://lanstrafikennorrbotten.se/",
    },
    links: [
      {
        label: "Länstrafiken Norrbotten",
        url: "https://lanstrafikennorrbotten.se/",
      },
    ],
  },
  {
    id: "bus-shuttle",
    category: "bus",
    routes: ["kiruna-airport", "local"],
    mode: "Airport Shuttle",
    title: "Visit Abisko & Abisko Transfers (KRN ⇄ Abisko)",
    duration: "1h 20m – 1h 35m door-to-door",
    frequency: "Daily · timed to SAS & Norwegian flights",
    priceHint: "~350–600 SEK",
    summary:
      "Shared transfer coaches and minibuses synced with Kiruna Airport (KRN) flights, dropping you directly at STF Turiststation, Abisko Guesthouse, AML, and Björkliden.",
    details: [
      "Visit Abisko (Abisko Bus) and Abisko / Kiruna Transfers also connect Abisko with Kiruna city center and ICEHOTEL in Jukkasjärvi.",
      "Drivers monitor incoming flights and meet passengers outside Kiruna Airport arrivals.",
      "Space for large suitcases and ski bags — mention ski gear when booking.",
    ],
    bookingTip:
      "Pre-book online at least 48 hours ahead — there are no spontaneous walk-up buses waiting at Kiruna Airport for Abisko.",
    bookingCta: { label: "Book Shuttle", url: "https://www.visitabisko.com/" },
    links: [
      { label: "Visit Abisko Bus", url: "https://www.visitabisko.com/" },
      { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
    ],
  },
  {
    id: "bus-kiruna-airport",
    category: "bus",
    routes: ["kiruna-airport"],
    mode: "Connecting Bus",
    title: "Kiruna Flygbussen & Nikkaluoktaexpressen",
    duration: "15m KRN → Kiruna · 1h 15m Kiruna → Nikkaluokta",
    frequency: "Every regular flight (Flygbussen)",
    priceHint: "Card on board",
    summary:
      "Useful if you fly into Kiruna and connect to the train in town — or if you're finishing a Kungsleden trek in Nikkaluokta.",
    details: [
      "Kiruna Flygbussen meets every regular flight between Kiruna Airport and Kiruna center (no pre-booking needed; pay by card on board).",
      "From Kiruna center, take the free station shuttle or a short taxi to Kiruna Railway Station for the Arctic Train to Abisko.",
      "Nikkaluoktaexpressen runs spring–autumn between Nikkaluokta, Kiruna Airport, and Kiruna (ideal for Kungsleden thru-hikers).",
    ],
    bookingTip:
      "There is no ATM or currency exchange at Kiruna Airport — keep a contactless card or Apple/Google Pay ready.",
    bookingCta: {
      label: "Bus Info & Tickets",
      url: "https://www.swedavia.com/kiruna/bus/",
    },
    links: [
      {
        label: "Swedavia Kiruna Buses",
        url: "https://www.swedavia.com/kiruna/bus/",
      },
      {
        label: "Nikkaluoktaexpressen",
        url: "https://nikkaluoktaexpressen.se/",
      },
    ],
  },
  {
    id: "taxi-airport",
    category: "taxi",
    routes: ["kiruna-airport", "narvik", "local"],
    mode: "Private Taxi",
    title: "Pre-Booked Taxis (Kiruna, Airport & Narvik)",
    duration: "1h 15m from Kiruna/KRN · 1h 10m from Narvik",
    frequency: "24/7 by advance booking",
    priceHint: "~2,400–2,800 SEK / car",
    summary:
      "There is no Uber, Bolt, or street taxi stand in Abisko — all taxis must be pre-booked via phone, website, or WhatsApp, usually at a fixed price per vehicle.",
    details: [
      "Ideal for groups of 3–8 splitting a fixed-rate car or minivan, late-night arrivals, or bulky ski/camera luggage.",
      "Fixed rates Kiruna/KRN ⇄ Abisko typically run ~2,400–2,800 SEK (1–4 pax) or ~2,800–3,200 SEK (5–8 seat van).",
      "Key providers: Abisko / Kiruna Transfers (+46 70 592 31 04), Visit Abisko (+46 980 268 390), Flygtaxi (+46 8 120 920 00), and local Kiruna taxis (e.g. Aurora Taxi Kiruna +46 73 672 65 63).",
    ],
    bookingTip:
      "Always agree on a fixed price before departure and mention your flight number plus any ski bags or child seats.",
    bookingCta: { label: "Book Taxi", url: "https://abiskotransfers.se/" },
    phone: "+46705923104",
    links: [
      { label: "Abisko Transfers", url: "https://abiskotransfers.se/" },
      { label: "Swedavia Kiruna Taxi", url: "https://www.swedavia.com/kiruna/taxi/" },
    ],
  },
  {
    id: "taxi-local",
    category: "taxi",
    routes: ["local"],
    mode: "Local Hops",
    title: "Getting Between Abisko Östra, STF & Björkliden",
    duration: "5m drive · 3m train · 25m walk (Östra ⇄ STF)",
    frequency: "On demand via lodges / train",
    priceHint: "Ask reception",
    summary:
      "Moving around the valley without a car is easy once you know the short local links between Abisko Östra village, STF Turiststation, and Björkliden (8 km).",
    details: [
      "Walking Östra ⇄ STF takes 25–30 min along the cleared path beside E10 — wear a headlamp, reflector, and microspikes in winter.",
      "For heavy luggage or −20°C cold, ask STF, Abisko Mountain Lodge, or Abisko Guesthouse reception to arrange a short local transfer or taxi.",
      "Between Abisko and Björkliden (8 km west), the train takes just 10 minutes — or check Bus 91 and local shuttle pickups.",
    ],
    bookingTip:
      "Many guided winter tours include free hotel pickup across both Abisko Östra and Turiststation — confirm your pickup point when booking.",
    bookingCta: {
      label: "Book Local Transfer",
      url: "https://www.visitabisko.com/",
    },
    links: [
      { label: "Visit Abisko Local Transfer", url: "https://www.visitabisko.com/" },
    ],
  },
  {
    id: "flight-airports",
    category: "other",
    routes: ["stockholm", "kiruna-airport", "narvik"],
    mode: "Flights",
    title: "Kiruna (KRN) & Harstad/Narvik Evenes (EVE)",
    duration: "1h 30m flight from Stockholm → KRN · 1h 45m Oslo → EVE",
    frequency: "Daily SAS & Norwegian flights",
    summary:
      "Two Arctic airports serve Abisko: Kiruna (Sweden, 100 km east) is closest and easiest; Evenes (Norway, 145 km west) is great when combining Abisko with Lofoten or Tromsø.",
    details: [
      "Kiruna (KRN): Connect via pre-booked shuttle bus, taxi, rental car, or Flygbussen + Arctic Train.",
      "Evenes (EVE): Take Flybussen to Narvik (1h), then ride the spectacular Ofoten Railway right into Abisko (1h 30m).",
      "Seamless Schengen border between Sweden and Norway (bring passport/national ID; cards work in both SEK and NOK).",
    ],
    bookingTip:
      "Book airport transfers at the same time as your flight — winter flights sell out shuttles fast.",
    bookingCta: { label: "Kiruna Airport", url: "https://www.swedavia.com/kiruna/" },
    links: [
      { label: "Kiruna Airport (KRN)", url: "https://www.swedavia.com/kiruna/" },
      { label: "Evenes Airport (EVE)", url: "https://www.avinor.no/en/airport/harstad-narvik/" },
      { label: "SAS Flights", url: "https://www.flysas.com/" },
    ],
  },
  {
    id: "car-e10",
    category: "other",
    routes: ["kiruna-airport", "narvik", "local"],
    mode: "Driving E10",
    title: "Driving the E10 Arctic Highway",
    duration: "1h 15m from Kiruna · 1h 10m from Narvik",
    frequency: "Open year-round (watch storm closures)",
    summary:
      "One of Scandinavia's most dramatic mountain roads, hugging Lake Torneträsk from Kiruna to the Norwegian fjords.",
    details: [
      "Winter tires are legally required Dec 1 – Mar 31; studded tires are strongly recommended on packed Arctic snow and black ice.",
      "Reindeer and moose frequently stand on the road — slow down at dusk, dawn, and blind curves.",
      "Automated card-only fuel station in Abisko Östra; check Trafikverket for winter convoy driving or storm closures near Riksgränsen.",
    ],
    bookingTip:
      "Most visitors don't need a car inside Abisko — trains, tours, and trails are right at your doorstep.",
    bookingCta: {
      label: "Live Road Status",
      url: "https://www.trafikverket.se/trafikinformation/vag/",
    },
    links: [
      {
        label: "Trafikverket Road Status",
        url: "https://www.trafikverket.se/trafikinformation/vag/",
      },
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
    id: "tip-river-lake-ice",
    title: "River Ice Is Unsafe & Check Torneträsk Ice",
    tag: "Ice Safety",
    detail:
      "Even when Abiskojåkka canyon looks frozen over, a strong current flows underneath — river ice and snow bridges are NOT safe. Before spring-winter skiing on Lake Torneträsk, always check locally at STF or Naturum that lake ice is solid.",
  },
  {
    id: "tip-mountain-map",
    title: "Bring a Proper Mountain Map for Longer Tours",
    tag: "Navigation",
    detail:
      "Park brochures only cover short valley tours. For longer backcountry ski or hiking routes, carry a proper topographic mountain map (Fjällkartan BD6) and compass. Official park guidance: sverigesnationalparker.se & kirunalapland.se.",
  },
  {
    id: "tip-early-dark",
    title: "Deep Snow & Early Darkness (Nov – Feb)",
    tag: "Winter Timing",
    detail:
      "From November to February darkness arrives early and trails can have deep snow. Carry a headlamp even on afternoon walks — or use the lit 3 km Navvy Trail footpath (with E10 tunnel) between STF National Park and Abisko village.",
  },
  {
    id: "tip-tapwater",
    title: "Crystal-Clear Tap & Stream Water",
    tag: "Water",
    detail:
      "Tap water in Abisko is pure Arctic mountain water — bring a reusable bottle or thermos instead of buying plastic bottles. In summer, fast-flowing alpine streams above trails are generally drinkable.",
  },
];

