import { z } from "zod";

export const topupWalletSchema = z.object({
  amount: z.number().int().positive().max(10_000_000),
});