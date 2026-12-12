import { Router } from "express";
import { Role } from "../../generated/prisma";
import { requireAuth } from "../../middleware/auth";
import { roleMiddleware } from "../../middleware/role";
import { validateBody, validateParams } from "../../middleware/validate";
import { bookingsController } from "../bookings/controller";
import { bookingParamsSchema, createBookingSchema } from "./schemas";

const router = Router();

router.use(requireAuth);
router.post("/", validateBody(createBookingSchema), bookingsController.createBooking);
router.get("/mine", bookingsController.getMyBookings);
router.get("/requests", roleMiddleware([Role.OWNER, Role.ADMIN]), bookingsController.getRequests);
router.patch(
  "/:id/accept",
  roleMiddleware([Role.OWNER, Role.ADMIN]),
  validateParams(bookingParamsSchema),
  bookingsController.acceptBooking,
);
router.patch(
  "/:id/reject",
  roleMiddleware([Role.OWNER, Role.ADMIN]),
  validateParams(bookingParamsSchema),
  bookingsController.rejectBooking,
);
router.patch(
  "/:id/start",
  validateParams(bookingParamsSchema),
  bookingsController.startBooking,
);
router.patch(
  "/:id/return",
  validateParams(bookingParamsSchema),
  bookingsController.returnBooking,
);
router.patch(
  "/:id/cancel",
  validateParams(bookingParamsSchema),
  bookingsController.cancelBooking,
);

export { router as bookingsRoutes };
