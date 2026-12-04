import { BookingStatus } from "../../generated/prisma";
import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

export const ratingsService = {
  async create(
    raterId: number,
    input: { bookingId: number; rating: number; comment?: string | null },
  ) {
    const booking = await prisma.booking.findFirst({
      where: {
        id: input.bookingId,
        userId: raterId,
        status: BookingStatus.COMPLETED,
      },
      include: { machine: { select: { ownerId: true } } },
    });
    if (!booking) {
      throw new ApiError(
        "rating.bookingNotEligible",
        "Only completed bookings can be rated",
        409,
      );
    }

    return prisma.$transaction(async (transaction) => {
      const rating = await transaction.rating.create({
        data: {
          bookingId: booking.id,
          raterId,
          rating: input.rating,
          comment: input.comment,
        },
        select: {
          id: true,
          bookingId: true,
          rating: true,
          comment: true,
          createdAt: true,
        },
      });
      const average = await transaction.rating.aggregate({
        where: { booking: { machine: { ownerId: booking.machine.ownerId } } },
        _avg: { rating: true },
      });
      await transaction.user.update({
        where: { id: booking.machine.ownerId },
        data: { trustScore: average._avg.rating ?? 5 },
      });
      return { ...rating, createdAt: rating.createdAt.toISOString() };
    });
  },
};