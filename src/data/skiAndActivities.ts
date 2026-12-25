import type { ActivityItem, SkiOption } from "@/lib/types";

export const SKI_OPTIONS: SkiOption[] = [
  {
    id: "nuolja-offpiste",
    name: "Nuolja Off-Piste (Abisko)",
    style: "Off-Piste",
    location: "Mt. Njullá · STF Turiststation chairlift",
    distanceFromAbisko: "Right in Abisko (walk to lift)",
    seasonWindow: "Mid-Feb – Late Apr",
    seasons: ["arctic-winter", "spring-winter"],
    level: "Advanced freeride only · No groomed pistes",
    avalancheGear: true,
    summary:
      "One of Scandinavia's most legendary lift-accessed backcountry playgrounds. Ride the 2-seat chairlift up 500 vertical meters to untouched Arctic powder bowls and birch-glade descents.",
    tip: "Transceiver, shovel, and probe are mandatory — hire a certified local mountain guide (Abisko Mountain Lodge or STF) for your first day.",
  },
  {
    id: "abisko-xc",
    name: "Abisko Cross-Country & Lake Touring",
    style: "Cross-Country",
    location: "STF Turiststation, Abisko Canyon & Kungsleden",
    distanceFromAbisko: "0 km (rent skis at STF Fjällboden)",
    seasonWindow: "Jan – Late Apr",
    seasons: ["polar-night", "arctic-winter", "spring-winter"],
    level: "Beginner to Intermediate",
    avalancheGear: false,
    summary:
      "Glide silently through snow-draped birch forests along groomed valley loops (3 km – 10 km) or take metal-edged touring skis south along the winter-marked Kungsleden toward Abiskojaure.",
    tip: "In Feb–Apr, cross-country skiing across the birch valley in crisp sunshine with Lapporten ahead is pure magic.",
  },
  {
    id: "bjorkliden-resort",
    name: "Björkliden Fjällby Ski Resort",
    style: "Downhill Resort",
    location: "Björkliden (10 min west via E10 or train)",
    distanceFromAbisko: "9 km west",
    seasonWindow: "Mid-Feb – Early May",
    seasons: ["arctic-winter", "spring-winter"],
    level: "All levels · Family-friendly groomed pistes",
    avalancheGear: false,
    summary:
      "Sweden's third-highest vertical drop (538 m) with 23 groomed slopes, kid-friendly green runs, and panoramic views straight across Lake Torneträsk to Lapporten on every descent.",
    tip: "One lift pass covers both Björkliden and Riksgränsen — a ski bus connects the two resorts during peak season.",
    link: { label: "Björkliden Slopes", url: "https://bjorkliden.com/en/" },
  },
  {
    id: "riksgransen",
    name: "Riksgränsen (Spring & Midnight Sun Ski)",
    style: "Spring Freeride",
    location: "Swedish-Norwegian border (30 min west)",
    distanceFromAbisko: "34 km west (train stops right at the lifts!)",
    seasonWindow: "Late Feb – Late May",
    seasons: ["arctic-winter", "spring-winter"],
    level: "Intermediate to Expert · Famous spring slush & powder",
    avalancheGear: false,
    summary:
      "World-famous Arctic ski resort right on the Norwegian border receiving massive Atlantic snowfall. In May, ski under the Midnight Sun with lifts running late into the evening!",
    tip: "Take the morning train from Abisko Östra or Turiststation directly to Riksgränsen station and ski straight back down to the platform.",
    link: { label: "Riksgränsen Info", url: "https://riksgransen.se/en/" },
  },
];

export const ACTIVITIES: ActivityItem[] = [
  {
    id: "aurora-sky-station",
    name: "STF Aurora Sky Station Chairlift",
    category: "Year-Round",
    hub: "turiststation",
    duration: "2 – 4 h",
    seasons: [
      "polar-night",
      "arctic-winter",
      "spring-winter",
      "midnight-sun",
      "golden-autumn",
      "early-winter",
    ],
    bookAhead: true,
    noCarNeeded: true,
    familyFriendly: true,
    summary:
      "20-minute open chairlift rising to 900 m on Mt. Njullá. Open evenings in winter for Northern Lights, daytime Feb–Apr for winter views, and Jun–Sep for hiking & Midnight Sun.",
    insiderTip:
      "Evening winter aurora tickets include warm expedition overalls — book weeks ahead and remember the lift pauses in high winds.",
    priceGuide: "Day ~350 SEK · Aurora Evening ~1,195 SEK",
  },
  {
    id: "husky-sledding",
    name: "Arctic Dog Sledding (Husky Safari)",
    category: "Winter",
    hub: "ostra",
    duration: "2 – 4 h",
    seasons: ["polar-night", "arctic-winter", "spring-winter"],
    bookAhead: true,
    noCarNeeded: true,
    familyFriendly: true,
    summary:
      "Mush your own team of eager Alaskan huskies (or ride cozy in the guide's sled) across quiet snowy tundra trails outside the National Park boundaries.",
    insiderTip:
      "Most local operators pick you up right at your lodge in Abisko Östra or Turiststation and lend arctic boots & thermal suits.",
    priceGuide: "~1,900 – 2,900 SEK",
  },
  {
    id: "sauna-ice-plunge",
    name: "Wood-Fired Sauna & Torneträsk Plunge",
    category: "Year-Round",
    hub: "turiststation",
    duration: "1.5 – 2 h",
    seasons: [
      "polar-night",
      "arctic-winter",
      "spring-winter",
      "midnight-sun",
      "golden-autumn",
      "early-winter",
    ],
    bookAhead: true,
    noCarNeeded: true,
    familyFriendly: true,
    summary:
      "Warm up in a steaming wood-fired Nordic sauna overlooking Lake Torneträsk, then brave a quick plunge into crystal-clear Arctic water (or roll in fresh powder snow!).",
    insiderTip:
      "STF Turiststation has a public sauna included for guests, and Abisko Guesthouse & Mountain Lodge offer private sauna bookings.",
    priceGuide: "Included for guests or ~250–600 SEK private",
  },
  {
    id: "ice-climbing",
    name: "Frozen Waterfall Ice Climbing",
    category: "Winter",
    hub: "turiststation",
    duration: "3 – 4 h",
    seasons: ["polar-night", "arctic-winter", "spring-winter"],
    bookAhead: true,
    noCarNeeded: true,
    familyFriendly: false,
    summary:
      "Beginner-friendly guided climbs on shimmering blue frozen waterfalls inside Abisko Canyon using crampons, ice axes, and top-rope belays.",
    insiderTip:
      "No prior climbing experience needed — all technical gear is provided by certified guides (Abisko Mountain Lodge / Lights Over Lapland).",
    priceGuide: "~1,600 – 2,200 SEK",
  },
  {
    id: "ice-fishing",
    name: "Arctic Char Ice Fishing on Torneträsk",
    category: "Winter",
    hub: "ostra",
    duration: "3 h",
    seasons: ["arctic-winter", "spring-winter"],
    bookAhead: false,
    noCarNeeded: true,
    familyFriendly: true,
    summary:
      "Drill a hole through a meter of crystal-clear Torneträsk ice, sit on a reindeer hide with hot lingonberry juice, and jig for wild Arctic char.",
    insiderTip:
      "Especially relaxing in sunny March and April when the frozen lake feels like an endless white desert.",
    priceGuide: "~1,100 – 1,500 SEK guided",
  },
  {
    id: "snowshoe-safari",
    name: "Guided Snowshoeing in National Park",
    category: "Winter",
    hub: "turiststation",
    duration: "2.5 – 3 h",
    seasons: ["polar-night", "arctic-winter", "spring-winter"],
    bookAhead: false,
    noCarNeeded: true,
    familyFriendly: true,
    summary:
      "Step off the packed paths into deep untouched powder to track moose, arctic hare, and ptarmigan through silent snow-laden mountain birch forests.",
    insiderTip:
      "You can also rent snowshoes independently at STF Shop Fjällboden or Abisko Guesthouse for Stornabben and Njakajaure.",
    priceGuide: "Rental ~250 SEK · Guided ~1,100 SEK",
  },
  {
    id: "snowmobiling",
    name: "Snowmobile Excursion (Outside Park)",
    category: "Winter",
    hub: "ostra",
    duration: "2 – 4 h",
    seasons: ["polar-night", "arctic-winter", "spring-winter"],
    bookAhead: true,
    noCarNeeded: true,
    familyFriendly: false,
    summary:
      "Ride out along designated mountain trails east of Abisko Östra into wide-open Arctic valleys and frozen highland lakes.",
    insiderTip:
      "Snowmobiles are strictly prohibited inside Abisko National Park, so all guided tours launch from the Abisko Östra corridor. Valid driver's license required to drive.",
    priceGuide: "~1,600 – 2,500 SEK",
  },
  {
    id: "midnight-sun-lake",
    name: "Midnight Sun & Lake Torneträsk Kayaking / Boat",
    category: "Summer",
    hub: "turiststation",
    duration: "2 – 3 h",
    seasons: ["midnight-sun", "golden-autumn"],
    bookAhead: false,
    noCarNeeded: true,
    familyFriendly: true,
    summary:
      "Paddle calm morning bays or take a boat shuttle across Lake Torneträsk under golden 24-hour summer light or crisp autumn skies.",
    insiderTip:
      "Water temperature stays around 4–8°C even in July — always wear a drysuit/life vest and stay close to shore in case valley winds pick up.",
    priceGuide: "Rental ~400 SEK · Guided ~1,200 SEK",
  },
];
