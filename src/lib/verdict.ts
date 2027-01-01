import type {
  AstronomyData,
  AuroraSnapshot,
  VerdictCheck,
  VerdictResult,
  WeatherSnapshot,
} from "./types";

/**
 * Honest 3-Gate Verdict Engine for Abisko (68.35° N):
 * You can ONLY reliably see Northern Lights when ALL 3 align:
 *   1. Sky is truly dark (sun below -10°)
 *   2. Low & mid clouds aren't blocking the sky
 *   3. Real-time solar wind magnetic field (Bz) is southward & feeding aurora
 *
 * Never promises "Go outside now" when Bz is northward/calm, sky is bright,
 * clouds are thick, or live feeds couldn't be verified.
 */
export function evaluateVerdict(
  weather: WeatherSnapshot,
  aurora: AuroraSnapshot,
  astronomy: AstronomyData,
  ignoreDaylight = false
): VerdictResult {
  const { low, mid, high } = weather.clouds;
  const { bz, speed, kp } = aurora;

  // Combine low + mid clouds honestly (thin high clouds mostly let aurora through,
  // though very dense high cirrus >= 80% slightly reduces clarity)
  const blockingCloud = Math.min(100, low + Math.round(mid * 0.65));
  const openSkyPct = Math.max(0, 100 - blockingCloud);
  const skiesClear = blockingCloud <= 35;
  const skiesPatchy = blockingCloud > 35 && blockingCloud <= 65;

  // Real-time Bz is the primary gate; lagging 3h Kp alone cannot trigger "Go Now!"
  const isRealStorm =
    bz <= -9 ||
    (bz <= -6 && speed >= 550) ||
    (bz <= -4.5 && kp >= 5.0 && speed >= 520);
  const isRealActive =
    bz <= -3.0 || (bz <= -2.0 && speed >= 500) || (bz <= -2.0 && kp >= 4.0);
  const isWeakOrCalm = !isRealStorm && !isRealActive;

  const isDark = ignoreDaylight || astronomy.isDarkEnough;
  const bzText = `${bz > 0 ? "+" : ""}${bz.toFixed(1)} nT`;

  const darkCheck: VerdictCheck = isDark
    ? {
        label: "Darkness",
        value: ignoreDaylight ? "Night Preview" : "Dark Sky",
        status: "pass",
      }
    : {
        label: "Darkness",
        value: `Too Bright (${astronomy.sunAltitudeDeg}°)`,
        status: "fail",
      };

  const skyCheck: VerdictCheck = skiesClear
    ? { label: "Sky Clarity", value: `${openSkyPct}% Clear`, status: "pass" }
    : skiesPatchy
      ? { label: "Sky Clarity", value: `Patchy (${openSkyPct}%)`, status: "warn" }
      : { label: "Sky Clarity", value: `Cloudy (${blockingCloud}%)`, status: "fail" };

  const shortBz = `${bz > 0 ? "+" : ""}${bz.toFixed(1)}`;
  const solarCheck: VerdictCheck = isRealStorm
    ? { label: "Aurora Now", value: `Storm (${shortBz})`, status: "pass" }
    : isRealActive
      ? { label: "Aurora Now", value: `Active (${shortBz})`, status: "pass" }
      : {
          label: "Aurora Now",
          value: bz >= 0 ? `Quiet (${shortBz})` : `Weak (${shortBz})`,
          status: bz >= 0.5 ? "fail" : "warn",
        };

  const checks: VerdictCheck[] = [darkCheck, skyCheck, solarCheck];

  // Gate 0: Unverified fallback data — be upfront, never fake a "Go Outside Now"
  if (weather.source === "fallback" && aurora.source === "fallback") {
    return {
      tone: "wait",
      skyVisual: isDark ? "stars" : "daylight",
      statusLabel: "Checking Live Data",
      headline: "Live forecast could not be loaded yet",
      subline:
        "Check your connection and tap Refresh — we won't tell you to go outside without real sky data.",
      checks: [
        darkCheck,
        { label: "Sky Clarity", value: "Offline", status: "warn" },
        { label: "Aurora Now", value: "Offline", status: "warn" },
      ],
      where:
        "Wait indoors or glance out the window toward Lake Torneträsk while reconnecting.",
      how: "Tap Refresh above once you have signal, or use the Spots / Photo / Sky tabs offline.",
      why: "Both live MET Norway weather and NOAA solar wind feeds are temporarily unreachable.",
      compass: {
        headingDeg: 0,
        primaryLabel: "North",
        landmark: "Over Lake Torneträsk",
        elevationNote: "Scan the northern horizon once live data connects",
        spreadArcDeg: 55,
      },
    };
  }

  // Gate 1: Daylight / Bright Twilight / White Nights / Midnight Sun
  if (!isDark) {
    const isDimTwilight =
      astronomy.hasDarkNightTonight && astronomy.sunAltitudeDeg <= -6;

    const seasonalNote = astronomy.isMidnightSun
      ? "At 68.35° N the Midnight Sun keeps the sky bright all night (aurora season is late August–mid April)."
      : !astronomy.hasDarkNightTonight
        ? `Bright Arctic spring/summer nights: tonight the sun only dips to ${astronomy.minSunAltitudeDeg}° (aurora needs below −10°). Dark aurora skies return in late August.`
        : isDimTwilight && astronomy.darkStartsAt
          ? `It looks dim outside, but the upper sky still holds blue twilight glow. Full darkness for spotting Northern Lights arrives ${astronomy.shortWaitForDark ?? "soon"} around ${astronomy.darkStartsAt} CET.`
          : astronomy.darkStartsAt
            ? `It is still daylight right now. Full darkness for aurora starts ${astronomy.shortWaitForDark ?? "tonight"} around ${astronomy.darkStartsAt} CET.`
            : "The sun is still too high to see Northern Lights. Wait until full darkness arrives.";

    return {
      tone: "poor",
      skyVisual: "daylight",
      statusLabel: isDimTwilight ? "Almost Dark" : "Daylight Now",
      headline: isDimTwilight && astronomy.darkStartsAt
        ? `Twilight now — dark enough at ${astronomy.darkStartsAt}`
        : "No aurora visible — sky is too bright",
      subline: seasonalNote,
      checks,
      where: astronomy.hasDarkNightTonight
        ? "Enjoy daytime hikes or scout an easy viewpoint in the Spots tab before full darkness arrives."
        : "Enjoy bright Arctic evenings! You can still browse the 8 best viewpoints in Spots for autumn/winter.",
      how: astronomy.hasDarkNightTonight && astronomy.darkStartsAt
        ? `Check back around ${astronomy.darkStartsAt} CET once full darkness arrives, and check Tonight's Outlook below.`
        : "Use the Preview switcher below to explore how the live night forecast works during aurora season.",
      why: `Current sky is ${astronomy.skyState} (sun at ${astronomy.sunAltitudeDeg > 0 ? `+${astronomy.sunAltitudeDeg}` : astronomy.sunAltitudeDeg}°). Northern Lights become clearly visible once the sky drops past −10°.`,
      compass: {
        headingDeg: 0,
        primaryLabel: "North",
        landmark: "Over Lake Torneträsk",
        elevationNote: "Look North over the lake once the sky turns fully dark",
        spreadArcDeg: 50,
      },
    };
  }

  const ai = aurora.abiskoCameraAi;
  const aiFresh = Boolean(
    ai && ai.ageMinutes <= 50 && ai.duskDawn < 40 && ai.auroraBright < 40
  );
  const aiArcDiscrete = aiFresh ? ai!.arc + ai!.discrete : 0;
  const aiVisibleTotal = aiFresh ? ai!.arc + ai!.discrete + ai!.diffuse : 0;
  const aiConfirmedStrong =
    aiFresh && (aiArcDiscrete >= 50 || aiVisibleTotal >= 70);
  const aiConfirmedPossible =
    aiFresh &&
    !aiConfirmedStrong &&
    (aiVisibleTotal >= 30 || ai!.auroraCloudy >= 40);

  // Override: Real optical aurora seen directly on the Abisko all-sky camera!
  if (isDark && aiConfirmedStrong && ai) {
    const camDetail =
      ai.arc >= ai.discrete && ai.arc >= ai.diffuse
        ? `Arc ${ai.arc}%`
        : ai.discrete >= ai.diffuse
          ? `Discrete ${ai.discrete}%`
          : `Diffuse ${ai.diffuse}%`;
    const isStormLevel = kp >= 5 || bz <= -8;

    return {
      tone: "go",
      skyVisual: isStormLevel ? "storm" : "aurora",
      statusLabel: "Seen Live on Cam!",
      headline: isStormLevel
        ? "Strong aurora seen live over Abisko!"
        : "Aurora seen live over Abisko right now!",
      subline: `Abisko all-sky camera detects ${camDetail} (${ai.ageMinutes}m ago) — step outside and look up!`,
      checks: [
        darkCheck,
        { label: "Sky Clarity", value: "Open (Cam)", status: "pass" },
        { label: "Aurora Now", value: camDetail, status: "pass" },
      ],
      where:
        "Step outside now! STF Backyard Knoll, Torneträsk shore, or any dark spot away from village lights.",
      how: "Look overhead and across the northern horizon. Your camera will pick up extra detail in 2–4s night mode.",
      why: `Verified optically on the Abisko AI all-sky camera (${camDetail}, Kp ${kp.toFixed(1)}, wind ${Math.round(speed)} km/s, Bz ${bzText}).`,
      compass: {
        headingDeg: 0,
        primaryLabel: "Up & North",
        landmark: "Over Lake Torneträsk",
        elevationNote: "Scan from the northern horizon up toward zenith",
        spreadArcDeg: 110,
      },
    };
  }

  // Gate 2: Thick Low / Mid Clouds Blocking Sky (unless Abisko AI camera sees aurora through breaks)
  if (!skiesClear && !skiesPatchy && !aiConfirmedPossible) {
    return {
      tone: "poor",
      skyVisual: "cloudy",
      statusLabel: "Too Cloudy Now",
      headline: "Stay inside — low clouds blocking the sky",
      subline:
        "Thick low or mid clouds cover the Abisko valley right now. Check the 6-hour forecast below for clearer hours.",
      checks,
      where:
        "Stay warm indoors and check the live Abisko webcam before putting on winter gear.",
      how: "Watch the Next 6 Hours forecast strip below — Abisko's Blue Hole can open a sudden clear break over Lake Torneträsk.",
      why: `Low clouds are ${low}% and mid clouds are ${mid}% (blocking ${blockingCloud}% of the sky). Real-time Bz is ${bzText} (Kp ${kp.toFixed(1)}).`,
      compass: {
        headingDeg: 10,
        primaryLabel: "North",
        landmark: "Watch gaps over Torneträsk",
        elevationNote: "Clear breaks usually open first right above the lake",
        spreadArcDeg: 45,
      },
    };
  }

  // Soft Camera Override: faint/partial/cloud-filtered aurora detected on Abisko camera
  if (isDark && aiConfirmedPossible && ai) {
    return {
      tone: "wait",
      skyVisual: "aurora",
      statusLabel: "Worth a Quick Look",
      headline: "Aurora glow spotted on Abisko camera",
      subline: `Abisko all-sky camera sees ${ai.topLabel} (${ai.topPct}%, ${ai.ageMinutes}m ago). Worth checking the sky outside!`,
      checks: [
        darkCheck,
        skyCheck,
        { label: "Aurora Now", value: `${ai.topLabel}`, status: "warn" },
      ],
      where:
        "Step out to a nearby open spot away from streetlights to check the northern sky and cloud breaks.",
      how: "Let your eyes adjust for 2–3 minutes — arcs often brighten quickly over Abisko.",
      why: `Abisko AI camera detected faint or cloud-filtered aurora (${ai.auroraTotalPct}% total, Kp ${kp.toFixed(1)}, Bz ${bzText}).`,
      compass: {
        headingDeg: 0,
        primaryLabel: "North",
        landmark: "Over Lake Torneträsk",
        elevationNote: "Watch for faint green arcs brightening in clear breaks",
        spreadArcDeg: 75,
      },
    };
  }

  // Gate 3: Dark & Clear (or Patchy), BUT Real-Time Solar Wind Bz is Northward / Weak
  if (isWeakOrCalm) {
    const kpNote =
      kp >= 4.0
        ? ` Note: Kp (${kp.toFixed(1)}) reflects earlier activity, while real-time magnetic Bz is currently ${bzText} (too weak/northward for bright curtains right now).`
        : "";
    return {
      tone: "wait",
      skyVisual: "stars",
      statusLabel: "Quiet Right Now",
      headline:
        bz >= 0
          ? "No active aurora right now — magnetic field is closed"
          : "Quiet right now — low chance of visible aurora",
      subline:
        "Skies are dark and fairly open, but real-time solar wind (Bz) is not feeding bright aurora at this moment. Wait for Bz to drop below −3 nT.",
      checks,
      where:
        "Wait warm indoors, or only take a brief peek from a close spot like STF Backyard Knoll (4 min).",
      how: "Check again in 20–30 minutes (or check the live Abisko webcam in Technical Details) to see if Bz flips negative.",
      why: `Real-time Bz is ${bzText} and solar wind is ${Math.round(speed)} km/s.${kpNote} Low clouds are ${low}% and mid clouds ${mid}%.`,
      compass: {
        headingDeg: 0,
        primaryLabel: "North",
        landmark: "Low over Torneträsk",
        elevationNote: "If anything appears right now, it will be a very faint low northern glow",
        spreadArcDeg: 48,
      },
    };
  }

  // Patchy clouds + Real active/storm aurora
  if (skiesPatchy) {
    return {
      tone: "wait",
      skyVisual: "aurora",
      statusLabel: "Worth a Quick Look",
      headline: "Patchy clouds — aurora active in clear gaps",
      subline:
        "Real-time solar wind is southward and active, so green aurora can shine through open breaks between clouds.",
      checks,
      where:
        "Pick an under-10-minute spot like STF Backyard Knoll or East Meadow Edge so you can warm up easily.",
      how: "Look for dark clear patches above Lake Torneträsk — bright green arcs often peek right through the gaps.",
      why: `Real-time Bz is southward at ${bzText} (${Math.round(speed)} km/s, Kp ${kp.toFixed(1)}), with patchy low (${low}%) and mid (${mid}%) clouds.`,
      compass: {
        headingDeg: 0,
        primaryLabel: "North",
        landmark: "Clear gaps over Torneträsk",
        elevationNote: "Watch open sky patches above the northern shoreline",
        spreadArcDeg: 60,
      },
    };
  }

  // ALL 3 GATES PASS: Dark + Clear + Real Storm
  if (isRealStorm) {
    return {
      tone: "go",
      skyVisual: "storm",
      statusLabel: "Go Outside Now!",
      headline: "Go outside now — strong aurora storm active",
      subline:
        "Dark sky, clear valley view, and strongly southward solar wind right now. High chance of bright moving curtains overhead.",
      checks,
      where:
        "Step right outside! Even STF Backyard Knoll (4 min) or Abisko Östra Village Knoll (6 min) gives an overhead view.",
      how: "Look straight up first, then toward Lapporten (SE) and North. Use fast 1–2s phone photos so moving rays stay sharp.",
      why: `All 3 conditions align: dark sky, low clouds ${low}% / mid ${mid}%, and strong southward Bz at ${bzText} with ${Math.round(speed)} km/s wind (Kp ${kp.toFixed(1)}).`,
      compass: {
        headingDeg: 135,
        primaryLabel: "Up & SE",
        landmark: "Overhead + Lapporten",
        elevationNote: "Look straight up — curtains may sweep across the whole sky",
        spreadArcDeg: 145,
      },
    };
  }

  // ALL 3 GATES PASS: Dark + Clear + Active Southward Bz
  const highNote =
    high >= 75
      ? ` High clouds (${high}%) are thin but dense enough to slightly soften faint glow.`
      : high >= 30
        ? ` Thin high clouds (${high}%) let aurora shine through.`
        : "";

  return {
    tone: "go",
    skyVisual: "aurora",
    statusLabel: "Go Outside Now",
    headline: "Go outside now — clear sky & active aurora",
    subline:
      "All 3 conditions align: dark sky, clear low clouds, and active southward solar wind over Abisko.",
    checks,
    where:
      "Walk to Lake Torneträsk Shore, North Side Tundra Rise, or Abisko Östra Harbor for a clean view North.",
    how: "Turn on Red Night Mode, wait 10 minutes for your eyes to adjust, and face North. Take a 3-second phone shot to spot subtle green ribbons.",
    why: `Low clouds ${low}%, mid ${mid}%.${highNote} Real-time Bz is southward at ${bzText} (${Math.round(speed)} km/s, Kp ${kp.toFixed(1)}).`,
    compass: {
      headingDeg: 5,
      primaryLabel: "North",
      landmark: "Over Lake Torneträsk",
      elevationNote: "Look halfway up the northern sky over Lake Torneträsk",
      spreadArcDeg: 72,
    },
  };
}
