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
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(24),
    // Map bounding box (south,west,north,east)
    minLat: z.coerce.number().min(-90).max(90).optional(),
    maxLat: z.coerce.number().min(-90).max(90).optional(),
    minLng: z.coerce.number().min(-180).max(180).optional(),
    maxLng: z.coerce.number().min(-180).max(180).optional(),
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
  )
  .refine((v) => [v.minLat, v.maxLat, v.minLng, v.maxLng].every((x) => x === undefined) || [v.minLat, v.maxLat, v.minLng, v.maxLng].every((x) => x !== undefined), {
    message: "minLat/maxLat/minLng/maxLng must be provided together",
  })
  .refine((v) => v.minLat === undefined || v.maxLat === undefined || v.minLat <= v.maxLat, { message: "minLat must be <= maxLat" })
  .refine((v) => v.minLng === undefined || v.maxLng === undefined || v.minLng <= v.maxLng, { message: "minLng must be <= maxLng" });
