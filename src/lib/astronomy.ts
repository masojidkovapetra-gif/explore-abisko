import * as SunCalc from "suncalc";
import type { AstronomyData } from "./types";

export const ABISKO_COORDS = {
  lat: 68.355,
  lon: 18.784,
};

function isValidDate(d: Date | null | undefined): d is Date {
  return d instanceof Date && !Number.isNaN(d.getTime());
}

export function formatAbiskoTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatAbiskoDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

function getMoonPhaseName(phase: number): string {
  if (phase < 0.03 || phase >= 0.97) return "New Moon";
  if (phase < 0.22) return "Waxing Crescent";
  if (phase < 0.28) return "First Quarter";
  if (phase < 0.47) return "Waxing Gibbous";
  if (phase < 0.53) return "Full Moon";
  if (phase < 0.72) return "Waning Gibbous";
  if (phase < 0.78) return "Last Quarter";
  return "Waning Crescent";
}

function getMoonPhotoNote(illuminationPct: number, moonIsUp: boolean): string {
  if (!moonIsUp) {
    return "The Moon is below the horizon right now — maximum contrast for faint aurora curtains, though snowy peaks will stay dark in photos.";
  }
  if (illuminationPct < 15) {
    return "Very low moonlight keeps the sky pitch-dark for subtle greens and reds. Use a longer shutter if you want detail on snowy slopes.";
  }
  if (illuminationPct <= 60) {
    return "Sweet-spot moonlight: gentle enough to keep aurora vivid while naturally lighting Lake Torneträsk and the snow-covered peaks of Lapporten.";
  }
  return "Bright moonlight acts like a natural studio light on the snow and mountains. Faint aurora looks softer to the eye, but cameras still capture rich green ribbons over glowing peaks.";
}

function getSkyState(sunAltDeg: number): {
  skyState: AstronomyData["skyState"];
  isDarkEnough: boolean;
} {
  if (sunAltDeg <= -18) return { skyState: "Dark Sky", isDarkEnough: true };
  if (sunAltDeg <= -12)
    return { skyState: "Astronomical Twilight", isDarkEnough: true };
  if (sunAltDeg <= -10)
    return { skyState: "Nautical Twilight", isDarkEnough: true };
  if (sunAltDeg <= -6)
    return { skyState: "Nautical Twilight", isDarkEnough: false };
  if (sunAltDeg <= 0) return { skyState: "Civil Twilight", isDarkEnough: false };
  return { skyState: "Daylight", isDarkEnough: false };
}

export function computeAbiskoAstronomy(now: Date = new Date()): AstronomyData {
  const { lat, lon } = ABISKO_COORDS;

  // suncalc v2 returns altitude directly in degrees (-90° to +90°)
  const sunPos = SunCalc.getPosition(now, lat, lon);
  const sunAltitudeDeg = Number(sunPos.altitude.toFixed(1));
  const { skyState, isDarkEnough } = getSkyState(sunAltitudeDeg);

  const times = SunCalc.getTimes(now, lat, lon);
  const solarNoonPos = isValidDate(times.solarNoon)
    ? SunCalc.getPosition(times.solarNoon, lat, lon)
    : sunPos;
  const nadirPos = isValidDate(times.nadir)
    ? SunCalc.getPosition(times.nadir, lat, lon)
    : sunPos;

  const isPolarNight = solarNoonPos.altitude < -0.5;
  const isMidnightSun = nadirPos.altitude > -0.5;
  const minSunAltitudeDeg = Number(nadirPos.altitude.toFixed(1));
  const isBrightPolarTwilight = !isMidnightSun && minSunAltitudeDeg > -10;

  const moonIllum = SunCalc.getMoonIllumination(now);
  const moonPos = SunCalc.getMoonPosition(now, lat, lon);
  const moonAltitudeDeg = Number(moonPos.altitude.toFixed(1));
  const moonIlluminationPct = Math.round(moonIllum.fraction * 100);
  const moonIsUp = moonAltitudeDeg > 0;

  const moonTimes = SunCalc.getMoonTimes(now, lat, lon);

  const twilightSchedule: AstronomyData["twilightSchedule"] = [];

  if (isPolarNight) {
    twilightSchedule.push({
      label: "Polar Night",
      time: "All Day",
      detail: "Sun stays below the horizon at 68.35° N",
    });
    if (isValidDate(times.nauticalDawn) && isValidDate(times.nauticalDusk)) {
      twilightSchedule.push({
        label: "Midday Blue Glow",
        time: `${formatAbiskoTime(times.nauticalDawn)}–${formatAbiskoTime(times.nauticalDusk)}`,
        detail: "Soft southern horizon glow around solar noon",
      });
    }
    if (isValidDate(times.night)) {
      twilightSchedule.push({
        label: "Deep Astronomical Dark",
        time: formatAbiskoTime(times.night),
        detail: "Full starfield and faintest aurora visible",
      });
    }
  } else if (isMidnightSun) {
    twilightSchedule.push({
      label: "Midnight Sun",
      time: "All Night",
      detail: "Sky stays bright 24h — aurora returns in late August",
    });
  } else if (isBrightPolarTwilight) {
    if (isValidDate(times.sunset)) {
      twilightSchedule.push({
        label: "Sunset",
        time: formatAbiskoTime(times.sunset),
        detail: "Sun dips briefly below the horizon",
      });
    }
    twilightSchedule.push({
      label: "Bright Polar Nights",
      time: `Min ${minSunAltitudeDeg}°`,
      detail: "Sun stays above −10° all night — too bright for aurora",
    });
    if (isValidDate(times.sunrise)) {
      twilightSchedule.push({
        label: "Sunrise",
        time: formatAbiskoTime(times.sunrise),
        detail: "Early Arctic morning light returns",
      });
    }
  } else {
    if (isValidDate(times.sunset)) {
      twilightSchedule.push({
        label: "Sunset",
        time: formatAbiskoTime(times.sunset),
        detail: "Civil twilight begins",
      });
    }
    if (isValidDate(times.nauticalDusk)) {
      twilightSchedule.push({
        label: "Aurora Window Opens",
        time: formatAbiskoTime(times.nauticalDusk),
        detail: "Sun reaches −12° — bright aurora becomes visible",
      });
    }
    if (isValidDate(times.night)) {
      twilightSchedule.push({
        label: "Full Darkness",
        time: formatAbiskoTime(times.night),
        detail: "Sun below −18° — peak sky contrast",
      });
    }
    if (isValidDate(times.nightEnd)) {
      twilightSchedule.push({
        label: "First Astronomical Dawn",
        time: formatAbiskoTime(times.nightEnd),
        detail: "Sky gradually brightens toward morning",
      });
    }
  }

  if (moonTimes.alwaysUp) {
    twilightSchedule.push({
      label: "Moon Visibility",
      time: "All Night",
      detail: `${getMoonPhaseName(moonIllum.phase)} stays above horizon`,
    });
  } else if (moonTimes.alwaysDown) {
    twilightSchedule.push({
      label: "Moon Visibility",
      time: "Below Horizon",
      detail: "No moonlight tonight — darkest sky background",
    });
  } else {
    const rise = isValidDate(moonTimes.rise)
      ? formatAbiskoTime(moonTimes.rise)
      : "—";
    const set = isValidDate(moonTimes.set)
      ? formatAbiskoTime(moonTimes.set)
      : "—";
    twilightSchedule.push({
      label: "Moonrise / Moonset",
      time: `${rise} / ${set}`,
      detail: `${getMoonPhaseName(moonIllum.phase)} (${moonIlluminationPct}% lit)`,
    });
  }

  let darkStartsAt: string | null = null;
  let hoursUntilDark: number | null = null;
  let shortWaitForDark: string | null = null;

  if (isDarkEnough) {
    hoursUntilDark = 0;
  } else if (!isMidnightSun) {
    // Scan forward in 15-minute increments up to 24h to find when sun drops to <= -10°
    for (let step = 1; step <= 96; step++) {
      const probe = new Date(now.getTime() + step * 15 * 60_000);
      const probeAlt = SunCalc.getPosition(probe, lat, lon).altitude;
      if (probeAlt <= -10) {
        const hrs = (step * 15) / 60;
        hoursUntilDark = Number(hrs.toFixed(1));
        darkStartsAt = formatAbiskoTime(probe);
        if (hrs < 1) {
          shortWaitForDark = "in under 1 hour";
        } else if (hrs <= 1.75) {
          shortWaitForDark = "in ~1–2 hours";
        } else if (hrs <= 2.75) {
          shortWaitForDark = "in ~2–3 hours";
        } else if (hrs <= 3.75) {
          shortWaitForDark = "in ~3–4 hours";
        } else {
          shortWaitForDark = `in ~${Math.round(hrs)} hours`;
        }
        break;
      }
    }
  }

  const abiskoHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Stockholm",
      hour: "2-digit",
      hour12: false,
    }).format(now)
  );
  const timeGreeting =
    abiskoHour >= 5 && abiskoHour < 12
      ? "Good morning in Abisko"
      : abiskoHour >= 12 && abiskoHour < 17
        ? "Good afternoon in Abisko"
        : abiskoHour >= 17 && abiskoHour < 22
          ? "Good evening in Abisko"
          : "Quiet Arctic night in Abisko";

  const sunriseStr = isValidDate(times.sunrise)
    ? formatAbiskoTime(times.sunrise)
    : null;
  const sunsetStr = isValidDate(times.sunset)
    ? formatAbiskoTime(times.sunset)
    : null;

  let daylightSummary = "";
  let daylightLeftShort = "";
  let daylightSubShort = "";

  if (isMidnightSun) {
    daylightSummary = "Midnight Sun — 24 hours of bright Arctic daylight";
    daylightLeftShort = "24h light";
    daylightSubShort = "Sun stays up all night";
  } else if (isPolarNight) {
    // Check if there is midday twilight remaining today
    let twilightMinsLeft = 0;
    if (sunAltitudeDeg > -12) {
      for (let step = 1; step <= 48; step++) {
        const probe = new Date(now.getTime() + step * 15 * 60_000);
        if (SunCalc.getPosition(probe, lat, lon).altitude <= -12) {
          twilightMinsLeft = step * 15;
          break;
        }
      }
    }
    const glowWindow =
      isValidDate(times.nauticalDawn) && isValidDate(times.nauticalDusk)
        ? `${formatAbiskoTime(times.nauticalDawn)}–${formatAbiskoTime(times.nauticalDusk)}`
        : "around midday";
    if (twilightMinsLeft > 0) {
      const h = Math.floor(twilightMinsLeft / 60);
      const m = twilightMinsLeft % 60;
      const leftStr = h > 0 ? `${h}h ${m > 0 ? `${m}m` : ""}`.trim() : `${m}m`;
      daylightSummary = `Polar Night — about ${leftStr} of soft blue twilight left`;
      daylightLeftShort = `${leftStr} glow`;
      daylightSubShort = `Polar Night · ${glowWindow}`;
    } else {
      daylightSummary = `Polar Night — blue twilight glow ${glowWindow}`;
      daylightLeftShort = "Polar Night";
      daylightSubShort = `Blue glow ${glowWindow}`;
    }
  } else if (sunAltitudeDeg > 0 && isValidDate(times.sunset)) {
    const diffMs = times.sunset.getTime() - now.getTime();
    if (diffMs > 0) {
      const totalMins = Math.round(diffMs / 60_000);
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      const leftStr = h > 0 ? `${h}h ${m > 0 ? `${m}m` : ""}`.trim() : `${m}m`;
      daylightSummary = `${leftStr} of daylight left (sunset at ${sunsetStr})`;
      daylightLeftShort = `${leftStr} left`;
      daylightSubShort =
        sunriseStr && sunsetStr
          ? `↑ ${sunriseStr} · ↓ ${sunsetStr}`
          : `Sunset ${sunsetStr}`;
    } else {
      daylightSummary = `Sunset at ${sunsetStr} — evening twilight`;
      daylightLeftShort = "Sunset now";
      daylightSubShort = `Sunset ${sunsetStr}`;
    }
  } else if (sunAltitudeDeg > -6 && isValidDate(times.dusk)) {
    const diffMs = times.dusk.getTime() - now.getTime();
    if (diffMs > 0) {
      const mins = Math.max(10, Math.round(diffMs / 60_000));
      daylightSummary = `Golden twilight — ~${mins} min of light left before dusk`;
      daylightLeftShort = `~${mins}m dusk`;
      daylightSubShort = sunriseStr ? `Sunrise ${sunriseStr}` : "Evening twilight";
    } else {
      daylightSummary = sunriseStr
        ? `Dark evening — sunrise at ${sunriseStr}`
        : "Evening dusk settling over the valley";
      daylightLeftShort = isBrightPolarTwilight ? "Bright dusk" : "Dark now";
      daylightSubShort = sunriseStr ? `Sunrise ${sunriseStr}` : "Evening twilight";
    }
  } else if (isBrightPolarTwilight) {
    daylightSummary = `Bright polar twilight — sky stays light all night`;
    daylightLeftShort = "Bright night";
    daylightSubShort =
      sunriseStr && sunsetStr
        ? `↑ ${sunriseStr} · ↓ ${sunsetStr}`
        : "Stays bright all night";
  } else if (isValidDate(times.sunrise) && isValidDate(times.sunset)) {
    const dayHrs = Math.max(
      1,
      Math.round((times.sunset.getTime() - times.sunrise.getTime()) / 3_600_000)
    );
    daylightSummary = `Dark outside now · Daylight ${sunriseStr}–${sunsetStr} (~${dayHrs}h)`;
    daylightLeftShort = "Dark now";
    daylightSubShort = `Sunrise ${sunriseStr} · ~${dayHrs}h day`;
  } else {
    daylightSummary = `${skyState} at 68.35° N`;
    daylightLeftShort = isDarkEnough ? "Dark now" : "Daylight";
    daylightSubShort = skyState;
  }

  const hasDarkNightTonight = isDarkEnough || darkStartsAt !== null;

  return {
    localTimeStr: formatAbiskoTime(now),
    localDateStr: formatAbiskoDate(now),
    sunAltitudeDeg,
    skyState,
    isDarkEnough,
    isPolarNight,
    isMidnightSun,
    hasDarkNightTonight,
    minSunAltitudeDeg,
    moonFraction: moonIllum.fraction,
    moonIlluminationPct,
    moonPhaseName: getMoonPhaseName(moonIllum.phase),
    moonPhaseRatio: moonIllum.phase,
    moonAltitudeDeg,
    moonIsUp,
    moonPhotoNote: getMoonPhotoNote(moonIlluminationPct, moonIsUp),
    darkStartsAt,
    hoursUntilDark,
    shortWaitForDark,
    sunriseStr,
    sunsetStr,
    daylightLeftShort,
    daylightSubShort,
    daylightSummary,
    timeGreeting,
    twilightSchedule,
  };
}
