// Pure helpers for the NOAA SWPC feeds and the GNSS field conditions banner.

// NOAA_KP rows come as objects ({ time_tag, Kp, ... }). The endpoint used to
// send arrays ([time, Kp, ...] under a header row), so both shapes are read.
// Rows without a numeric Kp (the old header included) are dropped.
export function parseKpRows(data) {
  if (!Array.isArray(data)) return [];
  return data
    .map((r) => (Array.isArray(r) ? { time: r[0], kp: parseFloat(r[1]) } : { time: r?.time_tag, kp: parseFloat(r?.Kp) }))
    .filter((r) => Number.isFinite(r.kp))
    .map((r) => ({ time: String(r.time ?? ""), kp: r.kp }));
}

// One NOAA scale ("G", "S" or "R") from a noaa-scales.json day entry.
// NOAA sends null when it has no value, which is not the same as level 0.
export function scaleLevel(day, key) {
  const n = parseInt(day?.[key]?.Scale, 10);
  return Number.isFinite(n) ? n : null;
}

export function scaleLabel(day, key) {
  return `${key}${scaleLevel(day, key) ?? "--"}`;
}

// GO / CAUTION / NO-GO from Kp, the G scale and the WMO weather code. Pass
// null for anything not loaded: a missing Kp or weather reading never counts
// as calm, so without a worse trigger the status is NO DATA rather than GO.
export function gnssConditions({ kp, gScale, weatherCode }) {
  const isStorm = weatherCode != null && weatherCode >= 95; // thunderstorm codes
  const isRain = weatherCode != null && weatherCode >= 51 && weatherCode < 95;
  const reasons = [];
  if (kp != null && kp > 5) reasons.push(`Kp ${kp} (storm)`);
  else if (kp != null && kp >= 4) reasons.push(`Kp ${kp} (elevated)`);
  if (gScale != null && gScale >= 3) reasons.push(`G${gScale} geomagnetic storm`);
  else if (gScale != null && gScale >= 2) reasons.push(`G${gScale} moderate`);
  if (isStorm) reasons.push("Thunderstorm");
  else if (isRain) reasons.push("Precipitation");

  const noGo = (kp != null && kp > 5) || (gScale != null && gScale >= 3) || isStorm;
  let status = noGo ? "NO-GO" : reasons.length > 0 ? "CAUTION" : "GO";

  if (kp == null) reasons.push("Kp unavailable");
  if (weatherCode == null) reasons.push("Weather unavailable");
  if (status === "GO" && reasons.length > 0) status = "NO DATA";
  if (reasons.length === 0) reasons.push("Conditions nominal");
  return { status, reasons };
}
