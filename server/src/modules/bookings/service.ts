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
} as const;

const toResponse = (booking: any) => ({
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

const getBookingForUpdate = async (transaction: any, bookingId: number) => {
  const booking = await transaction.booking.findUnique({
    where: { id: bookingId },
    include: bookingInclude,
  });
  if (!booking) {
    throw new ApiError("booking.notFound", "Booking not found", 404);
  }
  return booking;
};

export const bookingsService = {
  async createBooking(
    userId: number,
    input: {
      machineId: number;
      startTime: Date;
      endTime: Date;
      purpose?: string;
    },
  ) {
    if (input.startTime >= input.endTime) {
      throw new ApiError("booking.invalidTimeRange", "End time must be after start time", 400);
    }

    const booking = await prisma.$transaction(async (transaction) => {
      const machine = await transaction.machine.findUnique({
        where: { id: input.machineId },
        select: { id: true, ownerId: true, dailyRate: true, isActive: true },
      });
      if (!machine) {
        throw new ApiError("machine.notFound", "Machine not found", 404);
      }
      // Demo convenience: allow admin to create a demo booking for their own machine (no real payment).
      if (machine.ownerId === userId) {
        const actor = await transaction.user.findUnique({ where: { id: userId }, select: { role: true } });
        if (actor?.role !== "ADMIN") {
          throw new ApiError("booking.ownMachine", "You cannot book your own machine", 400);
        }
      }
      if (!machine.isActive) {
        throw new ApiError("booking.machineUnavailable", "Machine is currently unavailable", 400);
      }

      const conflict = await transaction.booking.findFirst({
        where: {
          machineId: input.machineId,
          status: { in: activeStatuses },
          startTime: { lt: input.endTime },
          endTime: { gt: input.startTime },
        },
        select: { id: true },
      });
      if (conflict) {
        throw new ApiError("booking.conflict", "Machine is already booked for this slot", 409);
      }

      const hours = Math.max(
        1,
        Math.ceil((input.endTime.getTime() - input.startTime.getTime()) / 3_600_000),
      );
      const totalPaid = hours * machine.dailyRate;
      // In demo mode allow booking without wallet deduction (DEMO FUNDS / no real payment).
      // If wallet exists with enough balance, still record spend for realism when it's the renter flow.
      const wallet = await transaction.wallet.findUnique({ where: { userId } });
      if (wallet && wallet.balance >= totalPaid) {
        await transaction.wallet.update({
          where: { id: wallet.id },
          data: { balance: { decrement: totalPaid }, totalSpent: { increment: totalPaid } },
        });
        await transaction.ledgerEntry.create({
          data: { walletId: wallet.id, type: "BOOKING_HOLD" as any, amount: totalPaid, description: `Booking hold for machine #${machine.id}` },
        });
      }

      return transaction.booking.create({
        data: {
          machineId: input.machineId,
          userId,
          startTime: input.startTime,
          endTime: input.endTime,
          purpose: input.purpose ?? null,
          totalPaid,
          lateFee: 0,
          status: BookingStatus.PENDING,
        } as any,
        include: bookingInclude,
      });
    });

    return toResponse(booking);
  },

  async getMyBookings(userId: number, role: Role) {
    const bookings = await prisma.booking.findMany({
      where: role === Role.OWNER || role === Role.ADMIN ? { machine: { ownerId: userId } } : { userId },
      include: bookingInclude,
      orderBy: { startTime: "desc" },
    });
    return bookings.map(toResponse);
  },

  async getRequests(ownerId: number) {
    const bookings = await prisma.booking.findMany({
      where: { machine: { ownerId } },
      include: bookingInclude,
      orderBy: { createdAt: "desc" },
    });
    return bookings.map(toResponse);
  },

  async acceptBooking(ownerId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      const actor = await transaction.user.findUnique({ where: { id: ownerId }, select: { role: true } });
      if (booking.machine.ownerId !== ownerId && actor?.role !== "ADMIN") {
        throw new ApiError("booking.forbidden", "You do not own this booking's machine", 403);
      }
      if (booking.status !== BookingStatus.PENDING) {
        throw new ApiError("booking.invalidState", "Only pending bookings can be accepted", 400);
      }
      const updated = await transaction.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.CONFIRMED },
        include: bookingInclude,
      });
      return toResponse(updated);
    });
  },

  async rejectBooking(ownerId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      const actor = await transaction.user.findUnique({ where: { id: ownerId }, select: { role: true } });
      if (booking.machine.ownerId !== ownerId && actor?.role !== "ADMIN") {
        throw new ApiError("booking.forbidden", "You do not own this booking's machine", 403);
      }
      if (booking.status !== BookingStatus.PENDING) {
        throw new ApiError("booking.invalidState", "Only pending bookings can be rejected", 400);
      }
      const updated = await transaction.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.REJECTED },
        include: bookingInclude,
      });
      return toResponse(updated);
    });
  },

  async startBooking(userId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      const actor = await transaction.user.findUnique({ where: { id: userId }, select: { role: true } });
      if (booking.userId !== userId && booking.machine.ownerId !== userId && actor?.role !== "ADMIN") {
        throw new ApiError("booking.forbidden", "You cannot start this booking", 403);
      }
      if (booking.status !== BookingStatus.CONFIRMED) {
        throw new ApiError("booking.invalidState", "Only confirmed bookings can be started", 400);
      }
      const updated = await transaction.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.ACTIVE },
        include: bookingInclude,
      });
      return toResponse(updated);
    });
  },

  async returnBooking(userId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      const actor = await transaction.user.findUnique({ where: { id: userId }, select: { role: true } });
      if (booking.userId !== userId && booking.machine.ownerId !== userId && actor?.role !== "ADMIN") {
        throw new ApiError("booking.forbidden", "You cannot return this booking", 403);
      }
      if (![BookingStatus.ACTIVE, BookingStatus.LATE, BookingStatus.CONFIRMED].includes(booking.status)) {
        throw new ApiError("booking.invalidState", "This booking cannot be returned now", 400);
      }

      // Demo: mark returned and credit owner wallet (simulated ledger, no real payout)
      const updated = await transaction.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.COMPLETED, endTime: new Date() },
        include: bookingInclude,
      });

      const ownerWallet = await transaction.wallet.upsert({
        where: { userId: booking.machine.ownerId },
        create: { userId: booking.machine.ownerId, balance: 0, totalTopup: 0, totalSpent: 0 },
        update: {},
      });
      await transaction.wallet.update({
        where: { id: ownerWallet.id },
        data: { balance: { increment: booking.totalPaid } },
      });
      await transaction.ledgerEntry.create({
        data: { walletId: ownerWallet.id, type: "EARNING" as any, amount: booking.totalPaid, description: `Demo earning for booking #${booking.id}` },
      });

      return toResponse(updated);
    });
  },

  async cancelBooking(userId: number, bookingId: number) {
    return prisma.$transaction(async (transaction) => {
      const booking = await getBookingForUpdate(transaction, bookingId);
      const actor = await transaction.user.findUnique({ where: { id: userId }, select: { role: true } });
      if (booking.userId !== userId && actor?.role !== "ADMIN") {
        throw new ApiError("booking.forbidden", "You cannot cancel this booking", 403);
      }
      if ([BookingStatus.COMPLETED, BookingStatus.CANCELLED, BookingStatus.REJECTED].includes(booking.status)) {
        throw new ApiError("booking.invalidState", "Booking cannot be cancelled", 400);
      }
      const updated = await transaction.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.CANCELLED },
        include: bookingInclude,
      });
      return toResponse(updated);
    });
  },
};
