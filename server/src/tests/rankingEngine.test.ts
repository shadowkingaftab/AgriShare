import { describe, expect, it } from "vitest";
import { bayesianRating, rankMachines } from "../dsa/rankingEngine";

describe("rankingEngine", () => {
  it("uses configurable weighted scoring (best match)", () => {
    const machines = [
      { id: "near-cheap", pricePaise: 50000, distanceKm: 2, rating: 4.2, ratingCount: 20, isAvailable: true },
      { id: "far-expensive", pricePaise: 150000, distanceKm: 30, rating: 5, ratingCount: 1, isAvailable: true },
      { id: "mid", pricePaise: 80000, distanceKm: 10, rating: 4.6, ratingCount: 50, isAvailable: true },
    ];
    const ranked = rankMachines(machines, { sort: "best" });
    // With Bayesian rating, the well-reviewed mid option can legitimately win "best match";
    // the key property is stable scoring and that best is not the far/expensive outlier.
    expect(ranked[0].id).toBe("mid");
    expect(ranked.map((m) => m.id)).toContain("near-cheap");
  });

  it("does not let a single 5-star review outrank many reliable reviews (Bayesian)", () => {
    const oneStar = bayesianRating(5, 1, 4.2);
    const many = bayesianRating(4.6, 100, 4.2);
    expect(many).toBeGreaterThan(oneStar);

    const ranked = rankMachines([
      { id: "one-review", pricePaise: 80000, distanceKm: 5, rating: 5, ratingCount: 1, isAvailable: true },
      { id: "many-reviews", pricePaise: 80000, distanceKm: 5, rating: 4.6, ratingCount: 100, isAvailable: true },
    ], { sort: "highest_rated" });
    expect(ranked[0].id).toBe("many-reviews");
  });

  it("supports cheapest/nearest/highest_rated sorts", () => {
    const machines = [
      { id: "a", pricePaise: 100000, distanceKm: 1, rating: 3.5, ratingCount: 10, isAvailable: true },
      { id: "b", pricePaise: 50000, distanceKm: 10, rating: 5, ratingCount: 2, isAvailable: true },
      { id: "c", pricePaise: 70000, distanceKm: 5, rating: 4.8, ratingCount: 200, isAvailable: true },
    ];
    expect(rankMachines(machines, { sort: "cheapest" })[0].id).toBe("b");
    expect(rankMachines(machines, { sort: "nearest" })[0].id).toBe("a");
    expect(rankMachines(machines, { sort: "highest_rated" })[0].id).toBe("c");
  });

  it("excludes explicitly unavailable machines", () => {
    const ranked = rankMachines([
      { id: "off", pricePaise: 100, distanceKm: 1, rating: 5, ratingCount: 10, isAvailable: false },
      { id: "on", pricePaise: 200, distanceKm: 2, rating: 4, ratingCount: 10, isAvailable: true },
    ]);
    expect(ranked.map((m) => m.id)).toEqual(["on"]);
  });

  it("handles missing distance/rating count fairly", () => {
    const ranked = rankMachines([
      { id: "new", pricePaise: 80000, rating: 0, ratingCount: 0, isAvailable: true },
      { id: "known", pricePaise: 80000, distanceKm: 5, rating: 4.5, ratingCount: 10, isAvailable: true },
    ], { sort: "best" });
    expect(ranked).toHaveLength(2);
    expect(ranked.every((m) => Number.isFinite(m.rankingScore))).toBe(true);
  });

  it("rejects invalid weights", () => {
    expect(() => rankMachines([{ pricePaise: 1, distanceKm: 1, rating: 1 }], { weights: { distance: 0, rating: 0, price: 0, availability: 0 } })).toThrow();
  });
});
