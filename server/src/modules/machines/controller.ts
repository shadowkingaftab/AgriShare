import { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { machinesService } from "./service";

export const machinesController = {
  getMachine: asyncHandler(async (req: Request, res: Response) => {
    res.json(await machinesService.getById(Number(req.params.id)));
  }),
  createMachine: asyncHandler(async (req: Request, res: Response) => {
    res.status(201).json(
      await machinesService.create(getAuthenticatedUserId(req), req.body),
    );
  }),
  getMyMachines: asyncHandler(async (req: Request, res: Response) => {
    res.json(await machinesService.getMine(getAuthenticatedUserId(req)));
  }),
  updateMachine: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await machinesService.update(
        getAuthenticatedUserId(req),
        Number(req.params.id),
        req.body,
      ),
    );
  }),
  deleteMachine: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await machinesService.remove(
        getAuthenticatedUserId(req),
        Number(req.params.id),
      ),
    );
  }),
  updateAvailability: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await machinesService.setAvailability(
        getAuthenticatedUserId(req),
        Number(req.params.id),
        req.body.isAvailable as boolean,
      ),
    );
  }),
};
