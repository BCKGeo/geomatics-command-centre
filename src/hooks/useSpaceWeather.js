import { useCallback } from "react";
import { usePolledFeed } from "./usePolledFeed.js";
import { NOAA_KP, NOAA_SCALES, NOAA_WIND_SPEED, NOAA_WIND_MAG, NOAA_F107, NOAA_XRAY, NOAA_ALERTS } from "../data/constants.js";

const INTERVAL = 12e4; // 2 minutes

async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export function useSpaceWeather() {
  const fetchFn = useCallback(async () => {
    const [a, b, c, d, e, f, g] = await Promise.allSettled([
      getJson(NOAA_KP),
      getJson(NOAA_SCALES),
      getJson(NOAA_WIND_SPEED),
      getJson(NOAA_WIND_MAG),
      getJson(NOAA_F107),
      getJson(NOAA_XRAY),
      getJson(NOAA_ALERTS),
    ]);
    // One dead feed is tolerated; all of them failing is an outage, not calm space weather
    if ([a, b, c, d, e, f, g].every(x => x.status === "rejected")) throw new Error("NOAA SWPC unreachable");
    return {
      kp: a.status === "fulfilled" ? a.value : [],
      scales: b.status === "fulfilled" ? b.value : {},
      wind: c.status === "fulfilled" ? c.value : {},
      mag: d.status === "fulfilled" ? d.value : {},
      flux: e.status === "fulfilled" ? e.value : {},
      xray: f.status === "fulfilled" ? f.value : [],
      alerts: g.status === "fulfilled" ? g.value : [],
    };
  }, []);

  return usePolledFeed({ fetchFn, interval: INTERVAL });
}
