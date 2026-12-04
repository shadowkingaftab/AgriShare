export interface RankableMachine {
  price: number;
  distanceKm: number;
  rating: number;
}

export interface RankingWeights {
  price: number;
  distance: number;
  rating: number;
}

const defaultWeights: RankingWeights = {
  price: 0.3,
  distance: 0.3,
  rating: 0.4,
};

export const rankingEngine = {
  rank<T extends RankableMachine>(
    machines: readonly T[],
    weights: RankingWeights = defaultWeights,
  ): T[] {
    if (
      !Object.values(weights).every((weight) => Number.isFinite(weight) && weight >= 0) ||
      Object.values(weights).every((weight) => weight === 0)
    ) {
      throw new RangeError("Ranking weights must be non-negative and not all zero");
    }
    for (const machine of machines) {
      if (
        !Number.isFinite(machine.price) ||
        !Number.isFinite(machine.distanceKm) ||
        !Number.isFinite(machine.rating)
      ) {
        throw new TypeError("Machine ranking values must be finite numbers");
      }
    }

    const minMax = (values: number[]) => ({
      min: Math.min(...values),
      max: Math.max(...values),
    });
    const prices = minMax(machines.map((machine) => machine.price));
    const distances = minMax(machines.map((machine) => machine.distanceKm));
    const ratings = minMax(machines.map((machine) => machine.rating));
    const normalize = (value: number, bounds: { min: number; max: number }) =>
      bounds.max === bounds.min ? 0 : (value - bounds.min) / (bounds.max - bounds.min);
    const totalWeight = weights.price + weights.distance + weights.rating;

    return machines
      .map((machine, index) => ({
        machine,
        index,
        score:
          (weights.price * (1 - normalize(machine.price, prices)) +
            weights.distance * (1 - normalize(machine.distanceKm, distances)) +
            weights.rating * normalize(machine.rating, ratings)) /
          totalWeight,
      }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map(({ machine }) => machine);
  },
};