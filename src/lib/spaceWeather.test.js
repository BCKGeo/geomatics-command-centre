import { describe, it, expect } from "vitest";
import { parseKpRows, scaleLevel, scaleLabel, gnssConditions } from "./spaceWeather.js";

describe("parseKpRows", () => {
  it("reads the object rows NOAA sends now", () => {
    expect(parseKpRows([
      { time_tag: "2026-12-23T09:00:00", Kp: 1.67, a_running: 6, station_count: 8 },
      { time_tag: "2026-12-23T12:00:00", Kp: 3.33, a_running: 18, station_count: 8 },
    ])).toEqual([
      { time: "2026-12-23T09:00:00", kp: 1.67 },
      { time: "2026-12-23T12:00:00", kp: 3.33 },
    ]);
  });
  it("still reads the old array rows and drops their header", () => {
    expect(parseKpRows([
      ["time_tag", "Kp", "a_running", "station_count"],
      ["2026-03-01 00:00:00.000", "5.33", "56", "8"],
    ])).toEqual([{ time: "2026-03-01 00:00:00.000", kp: 5.33 }]);
  });
  it("keeps a real Kp of 0 and drops rows with no value", () => {
    expect(parseKpRows([{ time_tag: "t", Kp: 0 }, { time_tag: "t", Kp: null }, null])).toEqual([{ time: "t", kp: 0 }]);
  });
  it("returns an empty list for a non-array body", () => {
    expect(parseKpRows(undefined)).toEqual([]);
    expect(parseKpRows({ error: "x" })).toEqual([]);
  });
});

describe("NOAA scales", () => {
  it("does not turn a null scale into level 0", () => {
    const day = { G: { Scale: null }, S: { Scale: "0" }, R: { Scale: "2" } };
    expect(scaleLevel(day, "G")).toBeNull();
    expect(scaleLevel(day, "S")).toBe(0);
    expect(scaleLabel(day, "G")).toBe("G--");
    expect(scaleLabel(day, "R")).toBe("R2");
    expect(scaleLevel(undefined, "G")).toBeNull();
  });
});

describe("gnssConditions", () => {
  const calm = { kp: 1.33, gScale: 0, weatherCode: 3 };
  it("is GO only when Kp and weather are both known and calm", () => {
    expect(gnssConditions(calm)).toEqual({ status: "GO", reasons: ["Conditions nominal"] });
    expect(gnssConditions({ ...calm, gScale: null }).status).toBe("GO");
  });
  it("flags elevated Kp and storms", () => {
    expect(gnssConditions({ ...calm, kp: 4 })).toEqual({ status: "CAUTION", reasons: ["Kp 4 (elevated)"] });
    expect(gnssConditions({ ...calm, kp: 5 }).status).toBe("CAUTION");
    expect(gnssConditions({ ...calm, kp: 5.33 })).toEqual({ status: "NO-GO", reasons: ["Kp 5.33 (storm)"] });
    expect(gnssConditions({ ...calm, gScale: 2 }).status).toBe("CAUTION");
    expect(gnssConditions({ ...calm, gScale: 3 }).status).toBe("NO-GO");
    expect(gnssConditions({ ...calm, weatherCode: 61 }).status).toBe("CAUTION");
    expect(gnssConditions({ ...calm, weatherCode: 95 }).status).toBe("NO-GO");
  });
  it("never says GO when Kp or weather is missing", () => {
    expect(gnssConditions({ ...calm, kp: null })).toEqual({ status: "NO DATA", reasons: ["Kp unavailable"] });
    expect(gnssConditions({ ...calm, weatherCode: null })).toEqual({ status: "NO DATA", reasons: ["Weather unavailable"] });
  });
  it("keeps the worse status when only one input is missing", () => {
    expect(gnssConditions({ kp: null, gScale: 3, weatherCode: null }).status).toBe("NO-GO");
    expect(gnssConditions({ kp: 6, gScale: null, weatherCode: null }).status).toBe("NO-GO");
  });
});
