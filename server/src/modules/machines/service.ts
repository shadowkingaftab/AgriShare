import { MachineCategory, Prisma } from "../../generated/prisma";
import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

const machineInclude = {
  images: { where: { isPrimary: true }, take: 1 },
  locations: { orderBy: { createdAt: "desc" as const }, take: 1 },
  owner: { select: { id: true, name: true, trustScore: true } },
} as const;

export const machineToSummary = (machine: any) => ({
  id: machine.id,
  name: machine.name,
  category: machine.category,
  description: machine.description,
  dailyRate: machine.dailyRate,
  ownerId: machine.ownerId,
  ownerName: machine.owner?.name ?? null,
  ownerTrustScore: machine.owner?.trustScore ?? 0,
  status: machine.isActive ? "ACTIVE" : "INACTIVE",
  imageUrl: machine.images?.[0]?.url ?? null,
  location: machine.locations?.[0]
    ? {
        latitude: machine.locations[0].latitude,
        longitude: machine.locations[0].longitude,
      }
    : null,
});

export type MachineInput = {
  name: string;
  category: MachineCategory;
  description?: string | null;
  dailyRate: number;
  isAvailable?: boolean;
  latitude?: number;
  longitude?: number;
};

export const machinesService = {
  async getById(machineId: number) {
    const machine = await prisma.machine.findUnique({
      where: { id: machineId },
      include: machineInclude,
    });
    if (!machine) {
      throw new ApiError("machine.notFound", "Machine not found", 404);
    }
    return machineToSummary(machine);
  },

  async create(ownerId: number, input: MachineInput) {
    const machine = await prisma.$transaction(async (transaction) => {
      const createdMachine = await transaction.machine.create({
        data: {
          name: input.name,
          category: input.category,
          description: input.description ?? null,
          dailyRate: input.dailyRate,
          isActive: input.isAvailable ?? true,
          ownerId,
          availabilities: {
            create: {
              isAvailable: input.isAvailable ?? true,
              startsAt: new Date(),
            },
          },
        },
      });

      if (input.latitude !== undefined && input.longitude !== undefined) {
        await transaction.location.create({
          data: {
            machineId: createdMachine.id,
            latitude: input.latitude,
            longitude: input.longitude,
          },
        });
      }

      return transaction.machine.findUniqueOrThrow({
        where: { id: createdMachine.id },
        include: machineInclude,
      });
    });

    return machineToSummary(machine);
  },

  async getMine(ownerId: number) {
    const machines = await prisma.machine.findMany({
      where: { ownerId },
      include: machineInclude,
      orderBy: { id: "desc" },
    });
    return machines.map(machineToSummary);
  },

  async update(ownerId: number, machineId: number, input: Partial<MachineInput>) {
    const machine = await prisma.machine.findUnique({
      where: { id: machineId },
      select: { id: true, ownerId: true },
    });
    if (!machine) {
      throw new ApiError("machine.notFound", "Machine not found", 404);
    }
    if (machine.ownerId !== ownerId) {
      // Allow admin management of demo inventory in demo flows by owner check at route level; keep ownership guard otherwise.
      const actor = await prisma.user.findUnique({ where: { id: ownerId }, select: { role: true } });
      if (actor?.role !== "ADMIN") throw new ApiError("machine.forbidden", "You do not own this machine", 403);
    }

    const updatedMachine = await prisma.$transaction(async (transaction) => {
      await transaction.machine.update({
        where: { id: machineId },
        data: {
          name: input.name,
          category: input.category,
          description: input.description,
          dailyRate: input.dailyRate,
          isActive: input.isAvailable,
        },
      });

      if (input.latitude !== undefined && input.longitude !== undefined) {
        await transaction.location.create({
          data: {
            machineId,
            latitude: input.latitude,
            longitude: input.longitude,
          },
        });
      }

      return transaction.machine.findUniqueOrThrow({
        where: { id: machineId },
        include: machineInclude,
      });
    });

    return machineToSummary(updatedMachine);
  },

  async setAvailability(ownerId: number, machineId: number, isAvailable: boolean) {
    return this.update(ownerId, machineId, { isAvailable });
  },

  async remove(ownerId: number, machineId: number) {
    const machine = await prisma.machine.findUnique({
      where: { id: machineId },
      select: { id: true, ownerId: true },
    });
    if (!machine) {
      throw new ApiError("machine.notFound", "Machine not found", 404);
    }
    if (machine.ownerId !== ownerId) {
      const actor = await prisma.user.findUnique({ where: { id: ownerId }, select: { role: true } });
      if (actor?.role !== "ADMIN") throw new ApiError("machine.forbidden", "You do not own this machine", 403);
    }

    await prisma.machine.delete({ where: { id: machineId } });
    return { deleted: true };
  },
};
