import { MachineCategory } from "../../generated/prisma";
import { z } from "zod";

export const searchSuggestSchema = z.object({
  q: z.string().trim().min(1).max(80),
  category: z.nativeEnum(MachineCategory).optional(),
});

export const searchQuerySchema = z
  .object({
    q: z.string().trim().max(80).optional(),
    latitude: z.coerce.number().min(-90).max(90).optional(),
    longitude: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().positive().max(500).optional(),
    category: z.nativeEnum(MachineCategory).optional(),
    minPricePaise: z.coerce.number().int().min(0).optional(),
    maxPricePaise: z.coerce.number().int().min(0).optional(),
    sort: z.enum(["best", "cheapest", "nearest", "highest_rated"]).optional().default("best"),
    availableOnly: z
      .enum(["true", "false"])
      .optional()
      .transform((v) => (v === undefined ? undefined : v === "true")),
  })
  .refine((value) => (value.latitude === undefined) === (value.longitude === undefined), {
    message: "Latitude and longitude must be provided together",
  })
  .refine(
    (value) =>
      value.minPricePaise === undefined ||
      value.maxPricePaise === undefined ||
      value.minPricePaise <= value.maxPricePaise,
    { message: "minPricePaise must be <= maxPricePaise" },
  );
