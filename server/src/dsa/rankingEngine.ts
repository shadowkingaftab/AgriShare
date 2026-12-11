export interface RankableMachine {
  pricePaise?: number;
  price?: number; // legacy
  distanceKm?: number;
  rating: number;
  ratingCount?: number;
  isAvailable?: boolean;
}

export interface RankingWeights {
  distance: number;
  rating: number;
  price: number;
  availability: number;
}

export const DEFAULT_RANKING_WEIGHTS: RankingWeights = {
  distance: 0.4,
  rating: 0.3,
  price: 0.25,
  availability: 0.05,
};

export type SearchSort = "best" | "cheapest" | "nearest" | "highest_rated";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const minMax = (values: number[]) => ({ min: Math.min(...values), max: Math.max(...values) });
const normalize = (value: number, bounds: { min: number; max: number }) =>
  bounds.max === bounds.min ? 0.5 : (value - bounds.min) / (bounds.max - bounds.min);

/**
 * Bayesian average: pulls low-sample ratings toward a platform/global prior.
 * m = confidence prior (number of reviews needed to trust fully).
 */
export const bayesianRating = (rating: number, ratingCount: number, globalAverage = 4.0, m = 5): number => {
  const count = Math.max(0, ratingCount);
  const r = Math.min(5, Math.max(0, rating));
  return (count / (count + m)) * r + (m / (count + m)) * globalAverage;
};

const getPrice = (m: RankableMachine) => (typeof m.pricePaise === "number" ? m.pricePaise : (m.price ?? 0));

export const rankMachines = <T extends RankableMachine>(
  machines: readonly T[],
  options: { weights?: Partial<RankingWeights>; sort?: SearchSort; globalRatingAverage?: number } = {},
): (T & { rankingScore: number })[] => {
  const weights: RankingWeights = { ...DEFAULT_RANKING_WEIGHTS, ...options.weights };
  for (const w of Object.values(weights)) {
    if (!Number.isFinite(w) || w < 0) throw new RangeError("Ranking weights must be non-negative finite numbers");
  }
  const totalWeight = weights.distance + weights.rating + weights.price + weights.availability;
  if (totalWeight <= 0) throw new RangeError("Ranking weights must not all be zero");

  const eligible = machines.filter((m) => m.isAvailable !== false);
  if (eligible.length === 0) return [];

  const globalAvg = options.globalRatingAverage ?? 4.0;
  const enriched = eligible.map((m) => {
    const ratingCount = m.ratingCount ?? (typeof m.rating === "number" && m.rating > 0 ? 5 : 0);
    const adjustedRating = bayesianRating(m.rating ?? globalAvg, ratingCount, globalAvg);
    return { m, adjustedRating };
  });

  const prices = minMax(enriched.map(({ m }) => getPrice(m)));
  const distances = minMax(enriched.map(({ m }) => (m.distanceKm ?? 0)));
  const ratings = minMax(enriched.map(({ adjustedRating }) => adjustedRating));

  const scored = enriched.map(({ m, adjustedRating }, index) => {
    const hasDistance = typeof m.distanceKm === "number" && Number.isFinite(m.distanceKm);
    const distanceScore = hasDistance ? 1 - normalize(m.distanceKm as number, distances) : 0.5;
    const priceScore = 1 - normalize(getPrice(m), prices);
    const ratingScore = normalize(adjustedRating, ratings);
    const availabilityScore = m.isAvailable === true ? 1 : m.isAvailable === false ? 0 : 0.5;
    const score = (weights.distance * distanceScore + weights.rating * ratingScore + weights.price * priceScore + weights.availability * availabilityScore) / totalWeight;
    return { machine: m, score: clamp01(score), index, adjustedRating, distanceKm: m.distanceKm, pricePaise: getPrice(m) };
  });

  const sort = options.sort ?? "best";
  scored.sort((a, b) => {
    if (sort === "cheapest") return a.pricePaise - b.pricePaise || b.score - a.score || a.index - b.index;
    if (sort === "nearest") return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) || b.score - a.score || a.index - b.index;
    if (sort === "highest_rated") return b.adjustedRating - a.adjustedRating || b.score - a.score || a.index - b.index;
    return b.score - a.score || a.index - b.index;
  });

  return scored.map(({ machine, score }) => Object.assign(machine, { rankingScore: score }));
};

// Backward-compatible export used by existing DSA tests/code.
export const rankingEngine = {
  rank<T extends { price: number; distanceKm: number; rating: number }>(
    machines: readonly T[],
    weights: { price: number; distance: number; rating: number } = { price: 0.3, distance: 0.3, rating: 0.4 },
  ): T[] {
    if (!Object.values(weights).every((weight) => Number.isFinite(weight) && weight >= 0) || Object.values(weights).every((weight) => weight === 0)) {
      throw new RangeError("Ranking weights must be non-negative and not all zero");
    }
    for (const machine of machines) {
      if (!Number.isFinite(machine.price) || !Number.isFinite(machine.distanceKm) || !Number.isFinite(machine.rating)) {
        throw new TypeError("Machine ranking values must be finite numbers");
      }
    }
    return rankMachines(machines as T[], {
      sort: "best",
      weights: { price: weights.price, distance: weights.distance, rating: weights.rating, availability: 0 },
    }).map((m) => m);
  },
};
