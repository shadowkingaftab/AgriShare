import { beforeEach, describe, expect, it, vi } from "vitest";

const { transaction, prismaMock } = vi.hoisted(() => {
  const transaction = {
    booking: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    wallet: {
      upsert: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    ledgerEntry: { create: vi.fn() },
  };
  return {
    transaction,
    prismaMock: {
      $transaction: vi.fn((callback: (tx: typeof transaction) => unknown) =>
        callback(transaction),
      ),
    },
  };
});

vi.mock("../../src/config/db", () => ({ prisma: prismaMock }));

import { BookingStatus } from "../../src/generated/prisma";
import { bookingsService } from "../../src/modules/bookings/service";

describe("booking state transitions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not refund a booking if rejection loses a state race", async () => {
    transaction.booking.findUnique.mockResolvedValue({
      id: 1,
      status: BookingStatus.PENDING,
      machine: { ownerId: 7 },
    });
    transaction.booking.updateMany.mockResolvedValue({ count: 0 });

    await expect(bookingsService.rejectBooking(7, 1)).rejects.toThrow(
      "Booking is no longer pending",
    );
    expect(transaction.wallet.upsert).not.toHaveBeenCalled();
    expect(transaction.ledgerEntry.create).not.toHaveBeenCalled();
  });

  it("does not pay earnings twice if a return loses a state race", async () => {
    transaction.booking.findUnique.mockResolvedValue({
      id: 1,
      userId: 4,
      status: BookingStatus.ACTIVE,
      endTime: new Date(Date.now() - 3_600_000),
      machine: { ownerId: 7, dailyRate: 100 },
    });
    transaction.booking.updateMany.mockResolvedValue({ count: 0 });

    await expect(bookingsService.returnBooking(4, 1)).rejects.toThrow(
      "Booking is no longer active",
    );
    expect(transaction.wallet.upsert).not.toHaveBeenCalled();
    expect(transaction.ledgerEntry.create).not.toHaveBeenCalled();
  });

  it("does not refund a cancelled booking more than once", async () => {
    transaction.booking.findUnique.mockResolvedValue({
      id: 1,
      userId: 4,
      status: BookingStatus.CONFIRMED,
      startTime: new Date(Date.now() + 2 * 24 * 3_600_000),
    });
    transaction.booking.updateMany.mockResolvedValue({ count: 0 });

    await expect(bookingsService.cancelBooking(4, 1)).rejects.toThrow(
      "This booking can no longer be cancelled",
    );
    expect(transaction.wallet.upsert).not.toHaveBeenCalled();
    expect(transaction.ledgerEntry.create).not.toHaveBeenCalled();
  });
});