import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  trustScore: true,
  suspendedAt: true,
  createdAt: true,
} as const;

export const adminService = {
  async getOverview() {
    const [totalUsers, totalMachines, totalBookings, revenue] = await Promise.all([
      prisma.user.count(),
      prisma.machine.count(),
      prisma.booking.count(),
      prisma.booking.aggregate({
        where: { status: "COMPLETED" },
        _sum: { totalPaid: true, lateFee: true },
      }),
    ]);
    return {
      totalUsers,
      totalMachines,
      totalBookings,
      totalRevenue: (revenue._sum.totalPaid ?? 0) + (revenue._sum.lateFee ?? 0),
    };
  },

  async getUsers() {
    return {
      users: await prisma.user.findMany({
        select: publicUserSelect,
        orderBy: { createdAt: "desc" },
      }),
    };
  },

  async suspendUser(adminId: number, userId: number, reason: string) {
    if (adminId === userId) {
      throw new ApiError("admin.cannotSuspendSelf", "You cannot suspend your own account", 400);
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { suspendedAt: new Date() },
      }),
      prisma.warning.create({
        data: { userId, reason: `Account suspended: ${reason}` },
      }),
    ]);
    return { suspended: true as const, reason };
  },

  async unsuspendUser(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    await prisma.user.update({
      where: { id: userId },
      data: { suspendedAt: null },
    });
    return { unsuspended: true as const };
  },

  async getPenalties() {
    return prisma.penalty.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
  },
};