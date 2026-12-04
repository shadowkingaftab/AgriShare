import { BookingStatus } from "../generated/prisma";
import { prisma } from "../config/db";

export const lateReturnJob = {
  async run() {
    const overdueBookings = await prisma.booking.findMany({
      where: {
        status: BookingStatus.ACTIVE,
        endTime: { lt: new Date() },
      },
      select: { id: true, userId: true },
    });

    for (const booking of overdueBookings) {
      await prisma.$transaction(async (transaction) => {
        const updated = await transaction.booking.updateMany({
          where: { id: booking.id, status: BookingStatus.ACTIVE },
          data: { status: BookingStatus.LATE },
        });
        if (updated.count) {
          await transaction.warning.create({
            data: {
              userId: booking.userId,
              reason: `Booking ${booking.id} is overdue`,
            },
          });
        }
      });
    }
  },
};