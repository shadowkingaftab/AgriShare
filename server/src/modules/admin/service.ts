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
    const [totalUsers, totalMachines, totalBookings, revenue, activeMachines, pendingRequests, activeBookings, completedBookings, demoAdmin] = await Promise.all([
      prisma.user.count(),
      prisma.machine.count(),
      prisma.booking.count(),
      prisma.booking.aggregate({
        where: { status: "COMPLETED" as any },
        _sum: { totalPaid: true, lateFee: true },
      }),
      prisma.machine.count({ where: { isActive: true } }),
      prisma.booking.count({ where: { status: "PENDING" as any } }),
      prisma.booking.count({ where: { status: { in: ["CONFIRMED", "ACTIVE", "LATE"] as any } } }),
      prisma.booking.count({ where: { status: "COMPLETED" as any } }),
      prisma.user.findUnique({ where: { email: "demo.admin@agrishare.local" }, select: { id: true } }),
    ]);

    const demoWallet = demoAdmin ? await prisma.wallet.findUnique({ where: { userId: demoAdmin.id }, select: { balance: true, totalTopup: true, totalSpent: true } }) : null;
    const recentBookings = await prisma.booking.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { machine: { select: { name: true } }, user: { select: { name: true } } },
    });

    const recentLedger = demoAdmin ? await prisma.ledgerEntry.findMany({
      where: { wallet: { userId: demoAdmin.id } as any },
      orderBy: { createdAt: "desc" },
      take: 8,
    }) : [];

    return {
      totalUsers,
      totalMachines,
      totalBookings,
      activeMachines,
      pendingRequests,
      activeBookings,
      completedBookings,
      totalRevenue: (revenue._sum.totalPaid ?? 0) + (revenue._sum.lateFee ?? 0),
      demoWallet: demoWallet ? { ...demoWallet, isDemo: true, label: "DEMO FUNDS" } : null,
      recentBookings: recentBookings.map((b: any) => ({ id: b.id, machineName: b.machine.name, renterName: b.user.name ?? "Farmer", status: b.status, totalPaid: b.totalPaid, createdAt: b.createdAt })),
      recentLedger,
    };
  },

  async getBookings() {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { machine: { select: { id: true, name: true, ownerId: true, owner: { select: { name: true } } } }, user: { select: { id: true, name: true } } },
    });
    return {
      bookings: bookings.map((b: any) => ({
        id: b.id,
        machineId: b.machineId,
        machineName: b.machine.name,
        machineOwnerId: b.machine.ownerId,
        machineOwnerName: b.machine.owner.name,
        BookerName: b.user.name ?? "Farmer",
        startTime: b.startTime.toISOString(),
        endTime: b.endTime.toISOString(),
        purpose: b.purpose,
        status: b.status,
        totalPaid: b.totalPaid,
        lateFee: b.lateFee,
        createdAt: b.createdAt.toISOString(),
      })),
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

  async suspendUser(adminId: number, userId: number, _reason: string) {
    if (adminId === userId) {
      throw new ApiError("admin.cannotSuspendSelf", "You cannot suspend your own account", 400);
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, suspendedAt: true, name: true, email: true, role: true, trustScore: true, createdAt: true },
    });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    if ((user as any).suspendedAt) {
      throw new ApiError("admin.alreadySuspended", "User is already suspended", 400);
    }
    const suspendedAt = new Date();
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { suspendedAt } as any,
      select: publicUserSelect,
    });
    return { message: "User suspended", user: updatedUser };
  },

  async unsuspendUser(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, suspendedAt: true },
    });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    if (!(user as any).suspendedAt) {
      throw new ApiError("admin.notSuspended", "User is not suspended", 400);
    }
    return {
      message: "User unsuspended",
      user: await prisma.user.update({
        where: { id: userId },
        data: { suspendedAt: null } as any,
        select: publicUserSelect,
      }),
    };
  },

  async getPenalties() {
    return {
      penalties: await prisma.penalty.findMany({
        orderBy: { createdAt: "desc" },
      }),
    };
  },
};
