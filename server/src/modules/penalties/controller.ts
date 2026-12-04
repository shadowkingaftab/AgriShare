import { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { penaltiesService } from "./service";

export const penaltiesController = {
  getPenalties: asyncHandler(async (req: Request, res: Response) => {
    res.json(await penaltiesService.getUserPenalties(getAuthenticatedUserId(req)));
  }),
  getRules: (_req: Request, res: Response) => {
    res.json(penaltiesService.getRules());
  },
};