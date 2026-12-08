
import { MachineCategory } from "../../generated/prisma";
import { z } from "zod";

const machineFields = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.nativeEnum(MachineCategory),
  description: z.string().trim().max(2000).nullable().optional(),
  dailyRate: z.number().int().positive().max(100_000_000),
  isAvailable: z.boolean().default(true),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

const validateCoordinates = (
  value: { latitude?: number; longitude?: number },
) =>
  (value.latitude === undefined) ===
  (value.longitude === undefined);

export const createMachineSchema = machineFields.refine(
  validateCoordinates,
  {
    message: "Latitude and longitude must be provided together",
  },
);

export const updateMachineSchema = machineFields
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    { message: "At least one machine field is required" },
  )
  .refine(
    validateCoordinates,
    {
      message: "Latitude and longitude must be provided together",
    },
  );

export const updateAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export const machineIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});
    