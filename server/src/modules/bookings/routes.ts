import { Router } from "express";
import { bookingsController } from "../bookings/controller";

const router = Router();

router.post("/", bookingsController.createBooking);
router.get("/mine", bookingsController.getMyBookings);
router.get("/requests", bookingsController.getRequests);
router.patch("/:id/start", bookingsController.startBooking);
router.patch("/:id/return", bookingsController.returnBooking);
router.patch("/:id/cancel", bookingsController.cancelBooking);

export { router as bookingsRoutes };