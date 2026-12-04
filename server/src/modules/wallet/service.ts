import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";

export const walletService = {
  async getWallet(userId: number) {
    return prisma.wallet.upsert({
      where: { userId },
      create: { userId, balance: 0, totalTopup: 0, totalSpent: 0 },
      update: {},
      select: {
        id: true,
        userId: true,
        balance: true,
        totalTopup: true,
        totalSpent: true,
        ledger: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    });
  },

  async topup(userId: number, amount: number) {
    if (!env.MOCK_PAYMENTS_ENABLED) {
      throw new ApiError(
        "wallet.mockTopupDisabled",
        "Mock top-ups are disabled; connect a payment provider first",
        503,
      );
    }

    return prisma.$transaction(async (transaction) => {
      const wallet = await transaction.wallet.upsert({
        where: { userId },
        create: { userId, balance: 0, totalTopup: 0, totalSpent: 0 },
        update: {},
      });
      const updatedWallet = await transaction.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { increment: amount },
          totalTopup: { increment: amount },
        },
        select: {
          id: true,
          userId: true,
          balance: true,
          totalTopup: true,
          totalSpent: true,
        },
      });
      await transaction.ledgerEntry.create({
        data: {
          walletId: wallet.id,
          type: "TOPUP",
          amount,
          description: "Mock wallet top-up",
        },
      });
      return updatedWallet;
    });
  },
};