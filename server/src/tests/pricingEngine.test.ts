import { describe, expect, it } from "vitest";
import { suggestHourlyPrice } from "../modules/pricing/pricingEngine";

describe("pricing engine", () => {
  it("returns an estimated starting price when market data is missing", () => {
    const r = suggestHourlyPrice({ category: "TRACTOR", horsepower: 45, condition: "good" });
    expect(r.suggestedHourlyPaise).toBeGreaterThan(0);
    expect(r.isEstimateOnly).toBe(true);
    expect(r.confidence).toBe("low");
    expect(r.basis.join(" ")).toMatch(/estimated starting price/i);
  });

  it("blends with local market median when available", () => {
    const r = suggestHourlyPrice({ category: "TRACTOR", horsepower: 45, localMedianPaise: 120000, condition: "good" });
    expect(r.isEstimateOnly).toBe(false);
    expect(r.confidence).toBe("medium");
    expect(r.suggestedHourlyPaise).toBeGreaterThan(90000);
    expect(r.suggestedHourlyPaise).toBeLessThan(140000);
  });

  it("keeps min/max around suggestion", () => {
    const r = suggestHourlyPrice({ category: "HARVESTER" });
    expect(r.minHourlyPaise).toBeLessThanOrEqual(r.suggestedHourlyPaise);
    expect(r.maxHourlyPaise).toBeGreaterThanOrEqual(r.suggestedHourlyPaise);
  });
});
