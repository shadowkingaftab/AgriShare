import { z } from "zod";

export const adminUserIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const suspendUserSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});