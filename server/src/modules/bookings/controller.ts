import { Request, Response } from "express";
import { ErrorDTO } from "shared/types";

export const bookingsController = {
  createBooking: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  getMyBookings: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  getRequests: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  startBooking: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  returnBooking: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  cancelBooking: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
};