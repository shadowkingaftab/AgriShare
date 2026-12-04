import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { searchService } from "./service";

export const searchController = {
  suggest: asyncHandler(async (req: Request, res: Response) => {
    res.json(await searchService.suggest(req.query as never));
  }),
  search: asyncHandler(async (req: Request, res: Response) => {
    res.json(await searchService.search(req.query as never));
  }),
};