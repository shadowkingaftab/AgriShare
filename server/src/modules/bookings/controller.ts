import { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { bookingsService } from "./service";

export const bookingsController = {
  createBooking: asyncHandler(async (req: Request, res: Response) => {
    res.status(201).json(
      await bookingsService.createBooking(getAuthenticatedUserId(req), req.body),
    );
  }),
  getMyBookings: asyncHandler(async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    res.json(await bookingsService.getMyBookings(userId, req.user!.role));
  }),
  getRequests: asyncHandler(async (req: Request, res: Response) => {
    res.json(await bookingsService.getRequests(getAuthenticatedUserId(req)));
  }),
  acceptBooking: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await bookingsService.acceptBooking(
        getAuthenticatedUserId(req),
        Number(req.params.id),
      ),
    );
  }),
  rejectBooking: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await bookingsService.rejectBooking(
        getAuthenticatedUserId(req),
        Number(req.params.id),
      ),
    );
  }),
  startBooking: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await bookingsService.startBooking(
        getAuthenticatedUserId(req),
        Number(req.params.id),
      ),
    );
  }),
  returnBooking: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await bookingsService.returnBooking(
        getAuthenticatedUserId(req),
        Number(req.params.id),
      ),
    );
  }),
  cancelBooking: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await bookingsService.cancelBooking(
        getAuthenticatedUserId(req),
        Number(req.params.id),
      ),
    );
  }),
};