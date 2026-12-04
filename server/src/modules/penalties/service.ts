import { prisma } from "../../config/db";
import { penaltyRules } from "./rules";

export const penaltiesService = {
  async getUserPenalties(userId: number) {
    const [penalties, warnings] = await Promise.all([
      prisma.penalty.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.warning.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return { penalties, warnings };
  },

  getRules() {
    return penaltyRules;
  },
};