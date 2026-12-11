export type PricingInput = {
  category: string;
  horsepower?: number | null;
  brand?: string | null;
  model?: string | null;
  localMedianPaise?: number | null; // median of comparable active listings
  demandScore?: number | null; // 0-1 based on recent bookings/utilization
  condition?: "new" | "good" | "fair" | null;
};

export type PricingSuggestion = {
  suggestedHourlyPaise: number;
  minHourlyPaise: number;
  maxHourlyPaise: number;
  confidence: "low" | "medium" | "high";
  basis: string[];
  isEstimateOnly: boolean;
};

// Base hourly rates (paise) by category. Conservative starting points for Indian market.
const BASE_BY_CATEGORY: Record<string, number> = {
  TRACTOR: 90000,
  HARVESTER: 220000,
  SPRAYER: 45000,
  PLOUGH: 35000,
  SEEDER: 50000,
  ROTAVATOR: 65000,
  PUMP: 25000,
  THRESHER: 70000,
  OTHER: 50000,
};

const CONDITION_MULTIPLIER: Record<string, number> = {
  new: 1.15,
  good: 1.0,
  fair: 0.85,
};

export const suggestHourlyPrice = (input: PricingInput): PricingSuggestion => {
  const basis: string[] = [];
  const base = BASE_BY_CATEGORY[input.category] ?? BASE_BY_CATEGORY.OTHER;
  basis.push(`Base rate for ${input.category.toLowerCase()}`);

  let price = base;

  if (typeof input.horsepower === "number" && Number.isFinite(input.horsepower) && input.horsepower > 0) {
    // Mild adjustment: +/- up to 20% around 45 HP reference.
    const hpFactor = Math.min(1.2, Math.max(0.8, 0.8 + (input.horsepower / 225)));
    price = Math.round(price * hpFactor);
    basis.push(`Adjusted for ${input.horsepower} HP/capacity`);
  }

  if (input.condition && CONDITION_MULTIPLIER[input.condition]) {
    price = Math.round(price * CONDITION_MULTIPLIER[input.condition]);
    basis.push(`Adjusted for ${input.condition} condition`);
  }

  let confidence: PricingSuggestion["confidence"] = "low";
  let isEstimateOnly = true;

  if (typeof input.localMedianPaise === "number" && input.localMedianPaise > 0) {
    // Blend market median with heuristic. More weight to market when present.
    price = Math.round(price * 0.35 + input.localMedianPaise * 0.65);
    basis.push("Blended with comparable local listings");
    confidence = "medium";
    isEstimateOnly = false;
  }

  if (typeof input.demandScore === "number" && Number.isFinite(input.demandScore)) {
    const demand = Math.min(1, Math.max(0, input.demandScore));
    const demandMultiplier = 0.95 + demand * 0.15; // 0.95x to 1.10x
    price = Math.round(price * demandMultiplier);
    basis.push("Adjusted for local demand");
    if (confidence === "medium") confidence = "high";
  }

  // Round to nearest Rs. 10 (1000 paise) for clean pricing.
  price = Math.max(1000, Math.round(price / 1000) * 1000);
  const minHourlyPaise = Math.max(1000, Math.round((price * 0.8) / 1000) * 1000);
  const maxHourlyPaise = Math.round((price * 1.25) / 1000) * 1000;

  if (isEstimateOnly) {
    basis.push("Limited local market data; showing estimated starting price");
  }

  return { suggestedHourlyPaise: price, minHourlyPaise, maxHourlyPaise, confidence, basis, isEstimateOnly };
};
