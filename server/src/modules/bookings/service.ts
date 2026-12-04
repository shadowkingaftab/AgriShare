import {
  BookingStatus,
  Prisma,
  Role,
} from "../../generated/prisma";
import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

const activeStatuses: BookingStatus[] = [
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
  BookingStatus.ACTIVE,
  BookingStatus.LATE,
];

const bookingInclude = {
  user: { select: { id: true, name: true } },
  machine: {
    select: {
      id: true,
      name: true,
      ownerId: true,
      owner: { select: { id: true, name: true } },
    },
  },
};

const toResponse = (
  booking: Prisma.BookingGetPayload<{ include: typeof bookingInclude }>,
) => ({
  id: booking.id,
  machineId: booking.machineId,
  machineName: booking.machine.name,
  machineOwnerId: booking.machine.ownerId,
  machineOwnerName: booking.machine.owner.name,
  BookerName: booking.user.name ?? "Farmer",
  startTime: booking.startTime.toISOString(),
  endTime: booking.endTime.toISOString(),
  purpose: booking.purpose,
  status: booking.status,
  totalPaid: booking.totalPaid,
  lateFee: booking.lateFee,
  createdAt: booking.createdAt.toISOString(),
});

const getBookingForUpdate = async (
  transaction: Prisma.TransactionClient,
  bookingId: number,
) => {
  const booking = await transaction.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: { select: { id: true, name: true } },
      machine: {
        select: {
          id: true,
          name: true,
          ownerId: true,
          dailyRate: true,
        },
      },
    },
  });
  if (!booking) {
    throw new ApiError("booking.notFound", "Booking not found", 404);
  }
  return booking;
};

const ensureWallet = async (
  transaction: Prisma.TransactionClient,
  userId: number,
) =>
  transaction.wallet.upsert({
    where: { userId },
    create: { userId, balance: 0, totalTopup: 0, totalSpent: 0 },
    update: {},
  });

const refundBooking = async (
  transaction: Prisma.TransactionClient,
  booking: Awaited<ReturnType<typeof getBookingForUpdate>>,
  refundAmount: number,
) => {
  if (refundAmount > 0) {
    const farmerWallet = await ensureWallet(transaction, booking.userId);
    await transaction.wallet.update({
      where: { id: farmerWallet.id },
      data: { balance: { increment: refundAmount } },
    });
    await transaction.ledgerEntry.create({
      data: {
        walletId: farmerWallet.id,
        type: "DEPOSIT_REFUND",
        amount: refundAmount,
        description: `Refund for booking #${booking.id}`,
      },
    });
  }

  const retainedAmount = booking.totalPaid - refundAmount;
  if (retainedAmount > 0) {
    const ownerWallet = await ensureWallet(transaction, booking.machine.ownerId);
    await transaction.wallet.update({
      where: { id: ownerWallet.id },
      data: { balance: { increment: retainedAmount } },
    });
    await transaction.wallet.update({
      where: { id: (await ensureWallet(transaction, booking.userId)).id },
      data: { totalSpent: { increment: retainedAmount } },
    });
    await transaction.ledgerEntry.create({
      data: {
        walletId: ownerWallet.id,
        type: "EARNING",
        amount: retainedAmount,
        description: `Cancellation fee for booking #${booking.id}`,
      },
    });
  }
};

export const bookingsService = {
  async createBooking(
    userId: number,
    input: {
      machineId: number;
      startTime: string;
      endTime: string;
      purpose?: string | null;
    },
  ) {
    const startTime = new Date(input.startTime);
    const endTime = new Date(input.endTime);
    if (startTime <= new Date()) {
      throw new ApiError("booking.invalidTime", "Booking must start in the future", 400);
    }

    return prisma.$transaction(
      async (transaction) => {
        const machine = await transaction.machine.findUnique({
          where: { id: input.machineId },
          select: { id: true, ownerId: true, dailyRate: true, isActive: true },
        });
        if (!machine || !machine.isActive) {
          throw new ApiError("machine.notAvailable", "Machine is not available", 404);
        }
        if (machine.ownerId === userId) {
          throw new ApiError("booking.ownMachine", "You cannot book your own machine", 400);
        }

        const conflict = await transaction.booking.findFirst({
          where: {
            machineId: machine.id,
            status: { in: activeStatuses },
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
          select: { id: true },
        });
        if (conflict) {
          throw new ApiError("booking.slotUnavailable", "This machine is already booked for that time", 409);
        }

        const hours = Math.ceil((endTime.getTime() - startTime.getTime()) / 3_600_000);
        const totalPaid = machine.dailyRate * hours;
        const wallet = await ensureWallet(transaction, userId);
        const debit = await transaction.wallet.updateMany({
          where: { id: wallet.id, balance: { gte: totalPaid } },
          data: { balance: { decrement: totalPaid } },
        });
        if (!debit.count) {
          throw new ApiError("wallet.insufficientFunds", "Add funds to your wallet before booking", 402);
        }
        await transaction.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            type: "BOOKING_HOLD",
            amount: totalPaid,
            description: `Payment held for machine #${machine.id}`,
          },
        });

        const booking = await transaction.booking.create({
          data: {
            machineId: machine.id,
            userId,
            startTime,
            endTime,
            purpose: input.purpose,
            totalPaid,
            lateFee: 0,
          },
          include: bookingInclude,
        });
        return toResponse(booking);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  },

  async getMyBookings(userId: number, role: Role) {
    const bookings = await prisma.booking.findMany({
      where:
        role === Role.OWNER
          ? { machine: { ownerId: userId } }
          : { userId },
      include: bookingInclude,
      orderBy: { startTime: "desc" },
    });
    return bookings.map(toResponse);
  },

  async getRequests(ownerId: number) {
    const bookings = await prisma.booking.findMany({
      where: { machine: { ownerId }, status: BookingStatus.PENDING },
      include: bookingInclude,
      orderBy: { createdAt: "asc" },
    });
    return bookings.map(toResponse);
  },

  async acceptBooking(ownerId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      if (booking.machine.ownerId !== ownerId) {
        throw new ApiError("booking.notFound", "Booking not found", 404);
      }
      if (booking.status !== BookingStatus.PENDING) {
        throw new ApiError("booking.invalidState", "Booking is no longer pending", 409);
      }
      const updated = await transaction.booking.updateMany({
        where: { id: bookingId, status: BookingStatus.PENDING },
        data: { status: BookingStatus.CONFIRMED },
      });
      if (!updated.count) {
        throw new ApiError("booking.invalidState", "Booking is no longer pending", 409);
      }
      const accepted = await transaction.booking.findUniqueOrThrow({
        where: { id: bookingId },
        include: bookingInclude,
      });
      return toResponse(accepted);
    });
  },

  async rejectBooking(ownerId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      if (booking.machine.ownerId !== ownerId) {
        throw new ApiError("booking.notFound", "Booking not found", 404);
      }
      if (booking.status !== BookingStatus.PENDING) {
        throw new ApiError("booking.invalidState", "Booking is no longer pending", 409);
      }
      const rejected = await transaction.booking.updateMany({
        where: { id: bookingId, status: BookingStatus.PENDING },
        data: { status: BookingStatus.REJECTED },
      });
      if (!rejected.count) {
        throw new ApiError("booking.invalidState", "Booking is no longer pending", 409);
      }
      await refundBooking(transaction, booking, booking.totalPaid);
      const updatedBooking = await transaction.booking.findUniqueOrThrow({
        where: { id: bookingId },
        include: bookingInclude,
      });
      return toResponse(updatedBooking);
    });
  },

  async startBooking(userId: number, bookingId: number) {
    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, userId },
    });
    if (!booking) {
      throw new ApiError("booking.notFound", "Booking not found", 404);
    }
    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new ApiError("booking.invalidState", "Only confirmed bookings can be started", 409);
    }
    if (new Date() < booking.startTime) {
      throw new ApiError("booking.tooEarly", "Booking start time has not arrived", 409);
    }
    const updated = await prisma.booking.updateMany({
      where: { id: bookingId, userId, status: BookingStatus.CONFIRMED },
      data: { status: BookingStatus.ACTIVE },
    });
    if (!updated.count) {
      throw new ApiError("booking.invalidState", "Booking is no longer confirmed", 409);
    }
    const started = await prisma.booking.findUniqueOrThrow({
      where: { id: bookingId },
      include: bookingInclude,
    });
    return toResponse(started);
  },

  async returnBooking(userId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      if (booking.userId !== userId) {
        throw new ApiError("booking.notFound", "Booking not found", 404);
      }
      if (
        booking.status !== BookingStatus.ACTIVE &&
        booking.status !== BookingStatus.LATE
      ) {
        throw new ApiError("booking.invalidState", "Only active bookings can be returned", 409);
      }

      const lateHours = Math.max(
        0,
        Math.ceil((Date.now() - booking.endTime.getTime()) / 3_600_000),
      );
      const lateFee = Math.ceil(booking.machine.dailyRate * lateHours * 1.5);
      const completed = await transaction.booking.updateMany({
        where: {
          id: bookingId,
          userId,
          status: { in: [BookingStatus.ACTIVE, BookingStatus.LATE] },
        },
        data: { status: BookingStatus.COMPLETED, lateFee },
      });
      if (!completed.count) {
        throw new ApiError("booking.invalidState", "Booking is no longer active", 409);
      }

      const farmerWallet = await ensureWallet(transaction, userId);
      if (lateFee > 0) {
        const debit = await transaction.wallet.updateMany({
          where: { id: farmerWallet.id, balance: { gte: lateFee } },
          data: {
            balance: { decrement: lateFee },
            totalSpent: { increment: lateFee },
          },
        });
        if (!debit.count) {
          throw new ApiError("wallet.insufficientFunds", "Add funds to your wallet to pay the late fee", 402);
        }
        await transaction.ledgerEntry.create({
          data: {
            walletId: farmerWallet.id,
            type: "LATE_FEE",
            amount: lateFee,
            description: `Late return fee for booking #${booking.id}`,
          },
        });
      }

      const ownerWallet = await ensureWallet(transaction, booking.machine.ownerId);
      await transaction.wallet.update({
        where: { id: farmerWallet.id },
        data: { totalSpent: { increment: booking.totalPaid } },
      });
      await transaction.wallet.update({
        where: { id: ownerWallet.id },
        data: { balance: { increment: booking.totalPaid + lateFee } },
      });
      await transaction.ledgerEntry.create({
        data: {
          walletId: ownerWallet.id,
          type: "EARNING",
          amount: booking.totalPaid + lateFee,
          description: `Earnings for booking #${booking.id}`,
        },
      });

      const returned = await transaction.booking.findUniqueOrThrow({
        where: { id: booking.id },
        include: bookingInclude,
      });
      return toResponse(returned);
    });
  },

  async cancelBooking(userId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      if (booking.userId !== userId) {
        throw new ApiError("booking.notFound", "Booking not found", 404);
      }
      if (
        (booking.status !== BookingStatus.PENDING &&
          booking.status !== BookingStatus.CONFIRMED) ||
        booking.startTime <= new Date()
      ) {
        throw new ApiError("booking.invalidState", "This booking can no longer be cancelled", 409);
      }
      const refundAmount =
        booking.startTime.getTime() - Date.now() > 24 * 3_600_000
          ? booking.totalPaid
          : Math.floor(booking.totalPaid / 2);
      const cancelled = await transaction.booking.updateMany({
        where: {
          id: bookingId,
          userId,
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
          startTime: { gt: new Date() },
        },
        data: { status: BookingStatus.CANCELLED },
      });
      if (!cancelled.count) {
        throw new ApiError("booking.invalidState", "This booking can no longer be cancelled", 409);
      }
      await refundBooking(transaction, booking, refundAmount);
      const updatedBooking = await transaction.booking.findUniqueOrThrow({
        where: { id: bookingId },
        include: bookingInclude,
      });
      return toResponse(updatedBooking);
    });
  },
};