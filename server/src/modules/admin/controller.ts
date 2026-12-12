import { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { adminService } from "./service";

export const adminController = {
  getOverview: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await adminService.getOverview());
  }),
  getUsers: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await adminService.getUsers());
  }),
  getBookings: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await adminService.getBookings());
  }),
  suspendUser: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await adminService.suspendUser(
        getAuthenticatedUserId(req),
        Number(req.params.id),
        req.body.reason as string,
      ),
    );
  }),
  unsuspendUser: asyncHandler(async (req: Request, res: Response) => {
    res.json(await adminService.unsuspendUser(Number(req.params.id)));
  }),
  getPenalties: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await adminService.getPenalties());
  }),
};
