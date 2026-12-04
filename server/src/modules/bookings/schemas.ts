import { z } from "zod";

export const createBookingSchema = z.object({
  machineId: z.number().int().positive(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  purpose: z.string().trim().max(500).nullable().optional(),
}).refine(
  (value) => new Date(value.endTime).getTime() > new Date(value.startTime).getTime(),
  { message: "End time must be after start time" },
);

export const bookingParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});