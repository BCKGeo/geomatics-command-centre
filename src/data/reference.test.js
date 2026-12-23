// Guards for hand-kept reference data that nothing else would catch.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { CRS_CHEAT } from "./gis.js";
import * as C from "./constants.js";

describe("CRS_CHEAT", () => {
  it("pairs each NAD83(CSRS) UTM zone with its EPSG code", () => {
    const zones = { 11: "2955", 12: "2956", 13: "2957", 17: "2958", 18: "2959", 19: "2960" };
    const rows = CRS_CHEAT.filter((c) => c.name.startsWith("NAD83(CSRS) / UTM"));
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.epsg, r.name).toBe(zones[r.name.match(/UTM (\d+)N/)[1]]);
  });
  it("lists PEI Stereographic as 2954 (2952 is MTM zone 10)", () => {
    expect(CRS_CHEAT.find((c) => c.name.includes("PEI"))?.epsg).toBe("2954");
  });
});

describe("CSP connect-src in public/_headers", () => {
  const headers = readFileSync(new URL("../../public/_headers", import.meta.url), "utf8");
  const connect = headers.match(/connect-src ([^;]+)/)[1].split(/\s+/);
  const allowed = (url) => {
    const { origin, host } = new URL(url);
    return connect.some((s) => s === origin || (s.startsWith("https://*.") && host.endsWith(s.slice(9))));
  };
  const maps = ["LocationMap", "MunicipalMap"]
    .map((f) => readFileSync(new URL(`../components/ui/${f}.jsx`, import.meta.url), "utf8"))
    .join("\n");
  const urls = [
    ...Object.values(C).filter((v) => typeof v === "string" && v.startsWith("https://")),
    C.buildWeatherUrl(0, 0, "UTC"),
    C.buildAirQualityUrl(0, 0, "UTC"),
    ...[...maps.matchAll(/"(https:\/\/[^"]+)"/g)].map((m) => m[1]),
    "https://tiles.basemaps.cartocdn.com/", // tiles, sprites and glyphs named by the CARTO styles
  ];
  it.each([...new Set(urls)])("allows %s", (url) => expect(allowed(url)).toBe(true));
});
