import type {
  AuroraSubTabId,
  ExploreSubTabId,
  MapPin,
  SeasonId,
} from "@/lib/types";
import type { NatureTopicId } from "./natureDeepDive";
import { getSeasonalPhoto } from "@/lib/seasons";
import { HIKES } from "./hikes";
import { EAT_PLACES, STAY_PLACES } from "./stayAndEat";
import { SKI_OPTIONS } from "./skiAndActivities";
import { getTrailRouteByHikeId, type TrailRouteLine } from "./trailGpx";

export interface MapDetailBadge {
  label: string;
  tone?: "easy" | "moderate" | "hard" | "accent" | "neutral";
}

export type MapPinInAppLink =
  | { kind: "explore"; sub: ExploreSubTabId; itemId?: string; label: string }
  | { kind: "aurora"; sub: AuroraSubTabId; label: string }
  | { kind: "nature"; topic: NatureTopicId; label: string };

export interface MapPinRichDetail {
  title: string;
  hub: string;
  image?: string;
  badges: MapDetailBadge[];
  about: string;
  note?: string;
  gpxRoute?: TrailRouteLine;
  actionUrl?: string;
  actionLabel?: string;
  inAppLink?: MapPinInAppLink;
}

const SIGHT_AND_EXTRA_DETAILS: Record<
  string,
  Omit<MapPinRichDetail, "title" | "hub">
> = {
  "map-naturum": {
    image: "./images/place-abisko-park.jpg",
    badges: [
      { label: "Free Entry", tone: "easy" },
      { label: "Library & Shop", tone: "neutral" },
      { label: "3-D Park Model", tone: "accent" },
    ],
    about:
      "Abisko National Park's official visitor center with exhibitions, a shop, a library, and rangers giving live route tips. Outside you'll find park info boards and a 3-D terrain model of the national park.",
    note: "Midwinter (1 Dec–13 Feb): Tue, Thu & Sat 14:00–17:00 · Late winter (from 15 Feb): 13:00–17:00 · Autumn (1–26 Sep): Tue–Sat 09:00–17:00.",
    actionUrl: "https://www.sverigesnationalparker.se/en/parks/abisko-national-park",
    actionLabel: "National Park",
  },
  "map-explorer-points": {
    image: "./images/place-abisko-park.jpg",
    badges: [
      { label: "9 Discovery Stops", tone: "accent" },
      { label: "Family Friendly", tone: "easy" },
      { label: "Around STF & Canyon", tone: "neutral" },
    ],
    about:
      "Nine official Abisko National Park Explorer Points scattered around STF, Abisko Canyon, the Torneträsk shore, and the Sami Camp — helping you spot tracks, geology, flora, and Arctic life up close.",
    note: "Pick up a free trail brochure at Naturum Abisko right next door.",
    actionUrl: "https://www.sverigesnationalparker.se/en/parks/abisko-national-park",
    actionLabel: "Sveriges Nationalparker",
  },
  "map-delta-sanctuary": {
    image: "./images/nature-tornetrask.jpg",
    badges: [
      { label: "Closed 1 May – 31 Jul", tone: "hard" },
      { label: "Bird Sanctuary", tone: "accent" },
      { label: "No Entry in Summer", tone: "neutral" },
    ],
    about:
      "Sensitive Arctic wetland where the Abiskojåkka river empties into Lake Torneträsk. Protected breeding ground for migratory birds — strictly closed to all entry from 1 May through 31 July.",
    note: "Observe from the Fågelkullen overlook and the Torneträsk shore trail instead.",
    actionUrl: "https://www.sverigesnationalparker.se/en/parks/abisko-national-park",
    actionLabel: "National Park Rules",
  },
  "map-fjallboden": {
    image: "./images/eat-fjallboden.jpg",
    badges: [
      { label: "Gear Rental", tone: "accent" },
      { label: "Open to all", tone: "easy" },
      { label: "At STF", tone: "neutral" },
    ],
    about:
      "STF's outdoor shop and rental center lending touring skis, snowshoes, winter parkas, insulated boots, pulka sleds, summer tents, and Trangia stoves — plus trail snacks & gas canisters.",
    note: "Daily 08:00–20:00 (10:00–18:00, 28 Sep–13 Dec). Pre-book skis & winter suits ahead in high season.",
    actionUrl:
      "https://www.swedishtouristassociation.com/facilities/stf-abisko-turiststation/shop/",
    actionLabel: "Rental Info",
  },
  "map-samevistet": {
    image: "./images/nature-sami.jpg",
    badges: [
      { label: "Free", tone: "easy" },
      { label: "30 min / 1.5 km", tone: "neutral" },
      { label: "Sámi Heritage", tone: "accent" },
    ],
    about:
      "Reconstruction of a traditional Sámi camp tucked in the birch forest a few hundred metres from the railway station car park, featuring turf goahti huts and elevated wooden food storehouses (njalla).",
    note: "Trail starts on the east side of the railway station car park — open year-round.",
  },
  "map-lapporten-view": {
    image: "./images/season-autumn.jpg",
    badges: [
      { label: "Viewpoint", tone: "accent" },
      { label: "Easy · 6 min", tone: "easy" },
      { label: "Photo Spot", tone: "neutral" },
    ],
    about:
      "Clear open vantage point northeast of STF Turiststation offering an unobstructed view straight into the iconic U-shaped Lapporten (Čuonjávággi) mountain gate.",
    note: "Best light at sunrise, blue hour, or during autumn ruska.",
  },
  "map-utsiktskullen": {
    image: "./images/place-stf.jpg",
    badges: [
      { label: "Viewpoint", tone: "accent" },
      { label: "Easy · 5 min", tone: "easy" },
      { label: "Panorama", tone: "neutral" },
    ],
    about:
      "Small elevated lookout knoll right behind STF Turiststation with sweeping views across Lake Torneträsk, Abiskojåkka delta, and Mt. Njullá.",
    note: "Easy 5-minute stroll — wear microspikes if snowy or icy.",
  },
  "map-rallarmuseet": {
    image: "./images/place-abisko-village.jpg",
    badges: [
      { label: "Museum", tone: "accent" },
      { label: "5 min from STF", tone: "neutral" },
      { label: "History", tone: "neutral" },
    ],
    about:
      "Small local museum near Abiskojåkka telling the dramatic story of the 1900s iron-ore railway builders (Rallare) and WWII Arctic border defense along Malmbanan.",
    note: "Seasonal opening hours — check at STF reception or Naturum.",
  },
  "map-ans-station": {
    image: "./images/place-abisko-village.jpg",
    badges: [
      { label: "Since 1913", tone: "accent" },
      { label: "10 min from Östra", tone: "neutral" },
      { label: "Arctic Science", tone: "neutral" },
    ],
    about:
      "One of the world's oldest Arctic climate and permafrost research stations, operated by the Swedish Polar Research Secretariat with over a century of continuous subarctic records.",
    note: "Active research campus — admire from the public lakeside trail.",
  },
  "map-stf-campsite": {
    image: "./images/place-abisko-park.jpg",
    badges: [
      { label: "Legal Camping", tone: "easy" },
      { label: "Showers & Kitchen", tone: "neutral" },
      { label: "7 min from STF", tone: "neutral" },
    ],
    about:
      "Official National Park tenting and campervan area just east of STF Turiststation with access to heated service house, showers, drying room, and cooking facilities.",
    note: "Wild camping is forbidden inside Abisko National Park outside designated sites.",
    actionUrl:
      "https://www.swedishtouristassociation.com/facilities/stf-abisko-turiststation/",
    actionLabel: "STF Info",
  },
  "map-nuolja-lift": {
    image: "./images/place-njulla.jpg",
    badges: [
      { label: "Chairlift", tone: "accent" },
      { label: "20 min ride", tone: "neutral" },
      { label: "Off-Piste: Challenging", tone: "hard" },
    ],
    about:
      "2-seat open chairlift rising 500 vertical meters up Mt. Njullá to Aurora Sky Station (900 m) — used for winter aurora nights, off-piste freeride powder, and summer Midnight Sun hiking.",
    note: "Avalanche transceiver, shovel & probe mandatory for Nuolja off-piste skiing.",
    actionUrl:
      "https://www.swedishtouristassociation.com/guides/aurora-sky-station/",
    actionLabel: "Lift & Tickets",
  },
  "map-abiskojaure-cabin": {
    image: "./images/place-abiskojaure.jpg",
    badges: [
      { label: "Mountain Cabin", tone: "accent" },
      { label: "4–6 h · 14 km", tone: "moderate" },
      { label: "Wood Sauna", tone: "neutral" },
    ],
    about:
      "Scenic STF wilderness huts beside Lake Abiskojaure marking the end of Kungsleden Stage 1, with cozy wood-heated bunks, lakeside sauna, and a small provisions shop (in season).",
    note: "Seasonal hut hosts (late Feb–Apr & mid-Jun–Sep); emergency room open year-round.",
    actionUrl:
      "https://www.swedishtouristassociation.com/facilities/stf-abiskojaure-mountain-cabin/",
    actionLabel: "STF Cabin",
  },
  "map-laktatjakko-stuga": {
    image: "./images/place-riksgransen.jpg",
    badges: [
      { label: "1,228 m Elevation", tone: "accent" },
      { label: "Challenging · 9 km", tone: "hard" },
      { label: "Famous Waffles", tone: "neutral" },
    ],
    about:
      "Sweden's highest mountain station, nestled in a dramatic alpine saddle above Björkliden — famous for warm cloudberry waffles, cozy rooms, sauna, and guided winter snowcat or ski-touring trips.",
    note: "Check seasonal opening dates (spring ski season & summer) before heading up.",
    actionUrl: "https://laktatjakko.se/en/",
    actionLabel: "Station Info",
  },
  "map-salka-cabin": {
    image: "./images/hut-salka.jpg",
    badges: [
      { label: "835 m Elevation", tone: "accent" },
      { label: "Shop & Sauna", tone: "easy" },
      { label: "60 km from Abisko", tone: "neutral" },
    ],
    about:
      "Lively STF mountain cabin in Tjäktjavagge right south of Tjäktjapasset (1,150 m) — the highest pass on Kungsleden. Wood-fired sauna and a well-stocked provisions shop.",
    actionUrl: "https://www.swedishtouristassociation.com/trails/kungsleden/",
    actionLabel: "STF Info",
  },
  "map-singi-cabin": {
    image: "./images/hut-singi.jpg",
    badges: [
      { label: "720 m Elevation", tone: "accent" },
      { label: "Route Fork", tone: "moderate" },
      { label: "No shop", tone: "neutral" },
    ],
    about:
      "The famous fork on the northern Kungsleden: branch east into Ladtjovagge toward Kebnekaise & Nikkaluokta, or continue south on pure Kungsleden toward Saltoluokta.",
    actionUrl: "https://www.swedishtouristassociation.com/trails/kungsleden/",
    actionLabel: "STF Info",
  },
  "map-kebnekaise-station": {
    image: "./images/hut-kebnekaise.jpg",
    badges: [
      { label: "690 m Elevation", tone: "accent" },
      { label: "Restaurant & Shop", tone: "easy" },
      { label: "86 km from Abisko", tone: "neutral" },
    ],
    about:
      "Full-service STF mountain station beneath Sweden's highest peak, Kebnekaise. Offers dining, sauna, gear rental, and comfortable beds before the final walk to Nikkaluokta.",
    actionUrl: "https://www.swedishtouristassociation.com/trails/kungsleden/",
    actionLabel: "STF Info",
  },
  "map-nikkaluokta": {
    image: "./images/place-nikkaluokta.jpg",
    badges: [
      { label: "470 m Elevation", tone: "accent" },
      { label: "Bus to Kiruna", tone: "easy" },
      { label: "105 km total", tone: "neutral" },
    ],
    about:
      "Sámi mountain village at the end of the classic 1-week Abisko–Nikkaluokta hike. Grab a meal at the café and catch Länstrafiken bus Line 92 straight to Kiruna (~1 h).",
    actionUrl: "https://www.swedishtouristassociation.com/trails/kungsleden/",
    actionLabel: "STF Info",
  },
  "map-kaitumjaure-cabin": {
    image: "./images/hut-kaitumjaure.jpg",
    badges: [
      { label: "580 m Elevation", tone: "accent" },
      { label: "Sauna · No shop", tone: "neutral" },
      { label: "85 km from Abisko", tone: "neutral" },
    ],
    about:
      "Quiet, picturesque STF hut south of Singi overlooking Kaitumjaure valley. Bring your own food — pure wilderness calm away from the Kebnekaise crowds.",
    actionUrl: "https://www.swedishtouristassociation.com/trails/kungsleden/",
    actionLabel: "STF Info",
  },
  "map-teusajaure-cabin": {
    image: "./images/hut-teusajaure.jpg",
    badges: [
      { label: "495 m Elevation", tone: "accent" },
      { label: "Boat crossing", tone: "moderate" },
      { label: "No shop", tone: "neutral" },
    ],
    about:
      "Scenic lakeside cabins beside Lake Teusajaure. Cross to the southern shore by free STF rowboat (leave at least one boat on each side) or book a motorboat crossing.",
    actionUrl: "https://www.swedishtouristassociation.com/trails/kungsleden/",
    actionLabel: "STF Info",
  },
  "map-saltoluokta-station": {
    image: "./images/hut-saltoluokta.jpg",
    badges: [
      { label: "390 m Elevation", tone: "accent" },
      { label: "M/S Langas Boat", tone: "easy" },
      { label: "109 km total", tone: "neutral" },
    ],
    about:
      "Historic timber STF mountain station across Lake Langas. Reached via the Vakkotavare bus to Kebnats pier and a scenic boat ride — renowned for warm hospitality, dining, and sauna.",
    actionUrl: "https://www.swedishtouristassociation.com/trails/kungsleden/",
    actionLabel: "STF Info",
  },
  "map-bjorkliden-lifts": {
    image: "./images/place-bjorkliden.jpg",
    badges: [
      { label: "23 Groomed Slopes", tone: "accent" },
      { label: "All levels", tone: "easy" },
      { label: "Mid-Feb – May", tone: "neutral" },
    ],
    about:
      "Family-friendly Arctic ski resort 9 km west of Abisko with Sweden's third-largest vertical drop (538 m), ski rentals, green runs, and panoramic Lapporten views on every descent.",
    note: "10 min by train from Abisko; lift pass also covers Riksgränsen.",
    actionUrl: "https://bjorkliden.com/en/",
    actionLabel: "Ski Resort",
  },
  "map-riksgransen-ski": {
    image: "./images/place-riksgransen.jpg",
    badges: [
      { label: "Freeride & Resort", tone: "accent" },
      { label: "Moderate – Hard", tone: "hard" },
      { label: "Late Feb – May", tone: "neutral" },
    ],
    about:
      "World-famous Arctic ski resort right on the Swedish-Norwegian border, legendary for deep Atlantic snowpack, off-piste bowls, and late-night Midnight Sun skiing in May.",
    note: "30 min direct train west from Abisko — ski right back to the station.",
    actionUrl: "https://riksgransen.se/en/",
    actionLabel: "Riksgränsen",
  },
  // Extra Eat Pins
  "map-rest-lapporten": {
    image: "./images/eat-lapporten.jpg",
    badges: [
      { label: "Book Ahead", tone: "moderate" },
      { label: "Nordic Dining", tone: "accent" },
      { label: "Hotell Fjället", tone: "neutral" },
    ],
    about:
      "Panoramic Nordic dining room inside Hotell Fjället in Björkliden serving Arctic char, reindeer, and local Swedish dishes with floor-to-ceiling views of Lapporten.",
    note: "Easy 10-min train hop from Abisko; reserve dinner in peak ski season.",
    actionUrl: "https://bjorkliden.com/en/",
    actionLabel: "Restaurant Info",
  },
  "map-snobaren": {
    image: "./images/place-bjorkliden.jpg",
    badges: [
      { label: "Drop-in", tone: "easy" },
      { label: "Slope Café", tone: "accent" },
      { label: "Winter & Spring", tone: "neutral" },
    ],
    about:
      "Cozy slope-side café and après-ski bar at the base of Björkliden ski lifts serving warm waffles, hot chocolate, and light lunches.",
    note: "Open during ski lift operating season (Feb – early May).",
  },
  // Aurora Spots
  "map-aurora-shore": {
    image: "./images/aurora-lapporten.jpg",
    badges: [
      { label: "Easy · 10 min walk", tone: "easy" },
      { label: "North Horizon", tone: "accent" },
      { label: "Very Dark Sky", tone: "neutral" },
    ],
    about:
      "Wide, open lakeshore by the STF wood-fired sauna with a huge unobstructed northern horizon over Lake Torneträsk — one of Abisko's best walk-to Northern Lights spots.",
    note: "Dress for sub-zero wind off the lake; avoid thin ice near river inlets.",
  },
  "map-aurora-marina": {
    image: "./images/aurora-lapporten.jpg",
    badges: [
      { label: "Easy · 10 min walk", tone: "easy" },
      { label: "Open Waterfront", tone: "accent" },
      { label: "From Abisko Östra", tone: "neutral" },
    ],
    about:
      "Quiet dark boat harbor north of Abisko Östra village with wide skies over Torneträsk and Lapporten silhouetted to the southeast.",
    note: "Bring a red-light headlamp and microspikes for the icy path down from the village.",
  },
  "map-aurora-skystation": {
    image: "./images/eat-skystation.jpg",
    badges: [
      { label: "900 m Altitude", tone: "accent" },
      { label: "20 min chairlift", tone: "easy" },
      { label: "Book Ahead", tone: "moderate" },
    ],
    about:
      "Elevated viewing terrace high on Mt. Njullá above low valley haze, with warm expedition overalls included on evening aurora tickets and a cozy café inside.",
    note: "Chairlift pauses in high winds — check STF wind status on the day.",
    actionUrl:
      "https://www.swedishtouristassociation.com/guides/aurora-sky-station/",
    actionLabel: "Sky Station",
  },
  "map-aurora-fagelkullen": {
    image: "./images/nature-tornetrask.jpg",
    badges: [
      { label: "Easy · 12 min walk", tone: "easy" },
      { label: "Wind Shelter", tone: "accent" },
      { label: "Delta Panorama", tone: "neutral" },
    ],
    about:
      "Elevated bird-watching hill and wooden wind shelter overlooking the Abiskojåkka delta — great dark-sky spot away from STF building lights.",
    note: "Carry a warm thermos and sit pad; snowshoes helpful after heavy snowfall.",
  },
  "map-aurora-ravnabben": {
    image: "./images/place-stornabben.jpg",
    badges: [
      { label: "Moderate · 35 min", tone: "moderate" },
      { label: "360° Dark Sky", tone: "accent" },
      { label: "Quiet Ridge", tone: "neutral" },
    ],
    about:
      "Quiet elevated ridge just south of Stornabben with zero village glare and 360-degree views of both the northern sky and Lapporten.",
    note: "Bring microspikes or snowshoes, headlamp, and wind shell.",
  },
  // Transport Pins
  "map-train-stf": {
    image: "./images/place-stf.jpg",
    badges: [
      { label: "SJ & Vy Train", tone: "accent" },
      { label: "2 min to STF", tone: "easy" },
      { label: "No ticket booth", tone: "neutral" },
    ],
    about:
      "Train stop serving STF Abisko Turiststation, Naturum, Kungsleden trailhead, and Nuolja Chairlift. Buy tickets online via SJ or Vy before boarding.",
    note: "2 km west of Abisko Östra — double-check which Abisko stop is on your ticket.",
    actionUrl: "https://www.sj.se/en",
    actionLabel: "Book on SJ.se",
  },
  "map-train-ostra": {
    image: "./images/place-abisko-village.jpg",
    badges: [
      { label: "SJ & Vy Train", tone: "accent" },
      { label: "Village Stop", tone: "easy" },
      { label: "No ticket booth", tone: "neutral" },
    ],
    about:
      "Main village station serving Abisko Östra, Mountain Lodge, Abisko Guesthouse, Abisko.net, and GF Supermarket. Direct trains to Kiruna, Stockholm, Björkliden, and Narvik.",
    note: "Buy tickets in the SJ or Vy app before boarding.",
    actionUrl: "https://www.sj.se/en",
    actionLabel: "Book on SJ.se",
  },
  "map-train-bjorkliden": {
    image: "./images/place-bjorkliden.jpg",
    badges: [
      { label: "SJ & Vy Train", tone: "accent" },
      { label: "10 min from Abisko", tone: "easy" },
      { label: "Ski & Silverfallet", tone: "neutral" },
    ],
    about:
      "Scenic hillside station for Björkliden ski resort, Hotell Fjället, and the 10-minute walk east to Silverfallet waterfall.",
    note: "8-minute uphill walk from platform to Hotell Fjället.",
    actionUrl: "https://www.sj.se/en",
    actionLabel: "Book on SJ.se",
  },
  "map-bus-fuel-ostra": {
    image: "./images/place-abisko-village.jpg",
    badges: [
      { label: "Bus 91 Stop", tone: "accent" },
      { label: "Card-Only Fuel", tone: "neutral" },
      { label: "E10 Highway", tone: "neutral" },
    ],
    about:
      "Länstrafiken Norrbotten Bus 91 stop (Kiruna ⇄ Abisko ⇄ Björkliden ⇄ Riksgränsen) right beside Abisko's only automated 24/7 fuel pump and GF Supermarket.",
    note: "Check seasonal Bus 91 timetables ahead; contactless cards work on the bus and pump.",
    actionUrl: "https://lanstrafikennorrbotten.se/",
    actionLabel: "Bus Timetable",
  },
  "map-train-laktatjakka": {
    image: "./images/place-trollsjon.jpg",
    badges: [
      { label: "SJ & Vy Train", tone: "accent" },
      { label: "20 min W of Abisko", tone: "neutral" },
      { label: "Trollsjön Start", tone: "easy" },
    ],
    about:
      "Remote railway halt right at the entrance to Kärkevagge valley — the direct trailhead for hiking to Sweden's clearest glacial lake, Trollsjön (9.5 km RT).",
    note: "Check return train times carefully before starting the hike.",
    actionUrl: "https://www.sj.se/en",
    actionLabel: "Book on SJ.se",
  },
  "map-train-riksgransen": {
    image: "./images/place-riksgransen.jpg",
    badges: [
      { label: "SJ & Vy Train", tone: "accent" },
      { label: "30 min W of Abisko", tone: "neutral" },
      { label: "Norway Border", tone: "neutral" },
    ],
    about:
      "Ski-to-platform train stop right at Riksgränsen ski resort on the Swedish-Norwegian border — ideal for car-free spring skiing or continuing to Narvik.",
    note: "2-minute walk from the train directly to the ski lifts and hotel.",
    actionUrl: "https://www.sj.se/en",
    actionLabel: "Book on SJ.se",
  },
  "map-heliport": {
    image: "./images/place-abisko-village.jpg",
    badges: [
      { label: "Heliport", tone: "accent" },
      { label: "Pre-book Flights", tone: "moderate" },
      { label: "Abisko Östra", tone: "neutral" },
    ],
    about:
      "Arctic helicopter base south of Abisko Mountain Lodge offering scenic Lapporten flights, Kebnekaise transfers, and spring backcountry heli-skiing drops (outside National Park).",
    note: "Flights are strictly weather-dependent and must be arranged ahead.",
  },
  "map-bjorkliden-golf": {
    image: "./images/bjorkliden-lapporten-summer.jpg",
    badges: [
      { label: "18-Hole Golf", tone: "accent" },
      { label: "Midnight Sun", tone: "easy" },
      { label: "Summer Only", tone: "neutral" },
    ],
    about:
      "Sweden's northernmost 18-hole golf course perched above Lake Torneträsk with Lapporten framing the fairways under 24-hour summer light. Disc golf, mini golf, and boules also available nearby.",
    note: "Season typically runs mid-June to mid-September.",
    actionUrl: "https://bjorkliden.com/en/summer-home-page/",
    actionLabel: "Björkliden Golf",
  },
  "map-bjorkliden-sportshop": {
    image: "./images/bjorkliden-xc-lapporten.jpg",
    badges: [
      { label: "Ski & Gear Rental", tone: "accent" },
      { label: "Ski School", tone: "easy" },
      { label: "Hotell Fjället", tone: "neutral" },
    ],
    about:
      "Björkliden's full-service rental shop and tour desk offering alpine skis, snowboards, cross-country sets, backcountry touring gear, snowshoes, helmets, and lift passes (including linked Riksgränsen passes).",
    note: "Pre-book ski rentals and guided tours during peak Feb–Apr weeks.",
    actionUrl: "https://bjorkliden.com/en/experiences/skiing-trails/",
    actionLabel: "Sportshopen Info",
  },
};

function resolveExtraInAppLink(pin: MapPin): MapPinInAppLink | undefined {
  if (pin.layer === "aurora") {
    return { kind: "aurora", sub: "spots", label: "Aurora forecast & spots" };
  }
  if (pin.layer === "transport") {
    return { kind: "explore", sub: "transport", label: "Travel & timetables" };
  }
  if (pin.icon === "gear" || pin.id === "map-fjallboden") {
    return { kind: "explore", sub: "seasons", label: "Gear & tips" };
  }
  if (pin.icon === "ski") {
    const skiMatch = SKI_OPTIONS.find((s) =>
      pin.label.toLowerCase().includes(s.name.split(" ")[0].toLowerCase())
    );
    return {
      kind: "explore",
      sub: "ski",
      itemId: skiMatch?.id,
      label: "Ski & lift details",
    };
  }
  if (pin.id === "map-samevistet") {
    return { kind: "nature", topic: "sami", label: "About Sámi heritage" };
  }
  if (
    pin.id === "map-naturum" ||
    pin.id === "map-explorer-points" ||
    pin.id === "map-delta-sanctuary"
  ) {
    return { kind: "nature", topic: "rules", label: "National Park guide" };
  }
  if (pin.layer === "sights") {
    return { kind: "nature", topic: "mountains", label: "Nature & valley guide" };
  }
  return undefined;
}

export function getMapPinDetail(
  pin: MapPin,
  activeSeason: SeasonId = "winter"
): MapPinRichDetail {
  const cleanTitle = pin.label.replace(/^Train:\s*/i, "");
  const isSnow = activeSeason === "winter" || activeSeason === "spring";

  // 1. Hike / Trail Pin
  if (pin.hikeId) {
    const hike = HIKES.find((h) => h.id === pin.hikeId);
    const route = getTrailRouteByHikeId(pin.hikeId);
    if (hike) {
      const levelTone: MapDetailBadge["tone"] =
        hike.difficulty === "Very Easy" || hike.difficulty === "Easy"
          ? "easy"
          : hike.difficulty === "Moderate"
            ? "moderate"
            : "hard";

      const title = isSnow && hike.winterName ? hike.winterName : hike.name;
      const seasonGear = hike.gearBySeason[activeSeason];

      return {
        title,
        hub: hike.trailhead,
        image: getSeasonalPhoto(hike.image, activeSeason, hike.seasonalImages),
        badges: [
          { label: hike.difficulty, tone: levelTone },
          { label: hike.duration, tone: "neutral" },
          {
            label: `${route ? `${route.isOutAndBack ? `${(route.distanceKm * 2).toFixed(1)} km RT` : `${route.distanceKm} km`}` : hike.distanceKm}${hike.elevationGainM > 0 ? ` · +${hike.elevationGainM} m` : ""}`,
            tone: "accent",
          },
        ],
        about: hike.summary,
        note: seasonGear ?? hike.localTip,
        gpxRoute: route,
        inAppLink: {
          kind: "explore",
          sub: "hikes",
          itemId: hike.id,
          label: "Full trail details",
        },
      };
    }
  }

  // 2. Stay / STF Mountain Hut Pin
  const stay = STAY_PLACES.find((s) => s.mapPointId === pin.id);
  if (stay) {
    const badges: MapDetailBadge[] = stay.isMountainHut
      ? [
          { label: "STF Mountain Cabin", tone: "accent" },
          ...(stay.elevationM
            ? [{ label: `${stay.elevationM} m`, tone: "neutral" as const }]
            : []),
          ...(stay.beds
            ? [{ label: stay.beds.split("·")[0].trim(), tone: "neutral" as const }]
            : []),
        ]
      : [
          { label: stay.priceTier, tone: "accent" },
          { label: stay.type, tone: "neutral" },
          { label: stay.walkToTrain, tone: "neutral" },
        ];
    if (stay.hasSauna) badges.push({ label: "Sauna", tone: "easy" });
    if (stay.hasKitchen) badges.push({ label: "Kitchen", tone: "neutral" });

    return {
      title: stay.name,
      hub: stay.hubLabel,
      image: getSeasonalPhoto(stay.image, activeSeason, stay.seasonalImages),
      badges,
      about: stay.summary,
      note: stay.seasonOpen ? `Open: ${stay.seasonOpen}` : stay.bestFor,
      actionUrl: stay.url,
      actionLabel: stay.isMountainHut ? "STF Cabin" : "Website",
      inAppLink: {
        kind: "explore",
        sub: "stay",
        itemId: stay.id,
        label: stay.isMountainHut ? "Full cabin details" : "Full stay details",
      },
    };
  }

  // 3. Eat / Grocery / Café Pin
  const eat = EAT_PLACES.find((e) => e.mapPointId === pin.id);
  if (eat) {
    const bookingTone: MapDetailBadge["tone"] =
      eat.booking === "Book Ahead"
        ? "moderate"
        : eat.booking === "Drop-in"
          ? "easy"
          : "neutral";
    const actionUrl =
      eat.id === "brasserie-fjallkoket"
        ? "https://abiskomountainlodge.se/"
        : eat.hub === "bjorkliden"
          ? "https://bjorkliden.com/en/experiences/food-fun/restaurants/"
          : eat.id === "restaurant-kungsleden" ||
              eat.id === "bistro-storstugan" ||
              eat.id === "aurora-sky-station-cafe"
            ? "https://www.swedishtouristassociation.com/facilities/stf-abisko-turiststation/"
            : undefined;

    return {
      title: eat.name,
      hub: eat.hubLabel,
      image: getSeasonalPhoto(eat.image, activeSeason, eat.seasonalImages),
      badges: [
        { label: eat.booking, tone: bookingTone },
        { label: eat.kind, tone: "accent" },
        { label: eat.hoursNote, tone: "neutral" },
      ],
      about: eat.summary,
      note: eat.mustKnow,
      actionUrl,
      actionLabel: actionUrl ? "Website" : undefined,
      inAppLink: {
        kind: "explore",
        sub: "eat",
        itemId: eat.id,
        label: "Full place details",
      },
    };
  }

  // 4. Ski / Sight / Aurora / Transport custom rich details
  const extra = SIGHT_AND_EXTRA_DETAILS[pin.id];
  if (extra) {
    return {
      title: cleanTitle,
      hub: pin.hub,
      ...extra,
      image: extra.image ? getSeasonalPhoto(extra.image, activeSeason) : undefined,
      inAppLink: resolveExtraInAppLink(pin),
    };
  }

  // 5. Fallback
  const skiMatch = SKI_OPTIONS.find((s) =>
    pin.label.toLowerCase().includes(s.name.split(" ")[0].toLowerCase())
  );
  return {
    title: cleanTitle,
    hub: pin.hub,
    image: skiMatch
      ? getSeasonalPhoto(skiMatch.image, activeSeason, skiMatch.seasonalImages)
      : undefined,
    badges: [{ label: pin.walkNote, tone: "neutral" }],
    about: pin.subtitle,
    inAppLink: resolveExtraInAppLink(pin),
  };
}

