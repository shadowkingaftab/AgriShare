import { MachineCategory, Prisma } from "../../generated/prisma";
import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

const machineInclude = {
  images: { where: { isPrimary: true }, take: 1 },
  locations: { orderBy: { createdAt: "desc" as const }, take: 1 },
  owner: { select: { id: true, name: true, trustScore: true } },
};

export const machineToSummary = (
  machine: Prisma.MachineGetPayload<{ include: typeof machineInclude }>,
) => ({
  id: machine.id,
  name: machine.name,
  category: machine.category,
  description: machine.description,
  dailyRate: machine.dailyRate,
  ownerId: machine.ownerId,
  ownerName: machine.owner.name,
  ownerTrustScore: machine.owner.trustScore,
  status: machine.isActive ? "ACTIVE" : "INACTIVE",
  imageUrl: machine.images[0]?.url ?? null,
  location: machine.locations[0]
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
    if (!machine || !machine.isActive) {
      throw new ApiError("machine.notFound", "Machine not found", 404);
    }
    return machineToSummary(machine);
  },

  async create(ownerId: number, input: MachineInput) {
    const { latitude, longitude, isAvailable = true, ...machineData } = input;
    const machine = await prisma.machine.create({
      data: {
        ...machineData,
        isActive: isAvailable,
        ownerId,
        ...(latitude !== undefined && longitude !== undefined
          ? { locations: { create: { latitude, longitude } } }
          : {}),
      },
      include: machineInclude,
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
    const machine = await prisma.machine.findFirst({
      where: { id: machineId, ownerId },
    });
    if (!machine) {
      throw new ApiError("machine.notFound", "Machine not found", 404);
    }

    const { latitude, longitude, isAvailable, ...machineData } = input;
    const updated = await prisma.$transaction(async (transaction) => {
      const saved = await transaction.machine.update({
        where: { id: machineId },
        data: {
          ...machineData,
          ...(isAvailable === undefined ? {} : { isActive: isAvailable }),
        },
        include: machineInclude,
      });
      if (latitude !== undefined && longitude !== undefined) {
        await transaction.location.create({
          data: { machineId, latitude, longitude },
        });
      }
      return saved;
    });
    return machineToSummary(updated);
  },

  async setAvailability(ownerId: number, machineId: number, isAvailable: boolean) {
    const result = await prisma.machine.updateMany({
      where: { id: machineId, ownerId },
      data: { isActive: isAvailable },
    });
    if (!result.count) {
      throw new ApiError("machine.notFound", "Machine not found", 404);
    }
    const machine = await prisma.machine.findUniqueOrThrow({
      where: { id: machineId },
      include: machineInclude,
    });
    return machineToSummary(machine);
  },

  async remove(ownerId: number, machineId: number) {
    const result = await prisma.machine.updateMany({
      where: { id: machineId, ownerId },
      data: { isActive: false },
    });
    if (!result.count) {
      throw new ApiError("machine.notFound", "Machine not found", 404);
    }
    return { deleted: true as const };
  },
};
