import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { roleMiddleware } from "../../middleware/role";
import { asyncHandler } from "../../utils/asyncHandler";
import { Role } from "../../generated/prisma";
import { suggestHourlyPrice } from "./pricingEngine";
import { z } from "zod";
import { validateBody } from "../../middleware/validate";

const router = Router();

const schema = z.object({
  category: z.string().min(1),
  horsepower: z.number().positive().optional().nullable(),
  brand: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  localMedianPaise: z.number().int().positive().optional().nullable(),
  demandScore: z.number().min(0).max(1).optional().nullable(),
  condition: z.enum(["new", "good", "fair"]).optional().nullable(),
});

router.post(
  "/suggest",
  requireAuth,
  roleMiddleware([Role.OWNER, Role.ADMIN]),
  validateBody(schema),
  asyncHandler(async (req, res) => {
    res.json(suggestHourlyPrice(req.body));
  }),
);

export { router as pricingRoutes };
