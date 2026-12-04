import { z } from "zod";

export const updateUserSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()).optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: "At least one profile field is required",
});