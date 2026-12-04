import { MachineCategory } from "../../generated/prisma";
import { z } from "zod";

export const searchSuggestSchema = z.object({
  q: z.string().trim().min(1).max(80),
  category: z.nativeEnum(MachineCategory).optional(),
});

export const searchQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().positive().max(500).optional(),
  category: z.nativeEnum(MachineCategory).optional(),
}).refine(
  (value) => (value.latitude === undefined) === (value.longitude === undefined),
  { message: "Latitude and longitude must be provided together" },
);