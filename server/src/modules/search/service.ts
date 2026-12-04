import { MachineCategory, Prisma } from "../../generated/prisma";
import { prisma } from "../../config/db";
import { geo } from "../../dsa/geo";
import { machineToSummary } from "../machines/service";

type SearchInput = {
  q?: string;
  category?: MachineCategory;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
};

const findMachines = async (input: SearchInput) => {
  const where: Prisma.MachineWhereInput = {
    isActive: true,
    ...(input.category ? { category: input.category } : {}),
    ...(input.q
      ? { name: { contains: input.q, mode: "insensitive" } }
      : {}),
  };
  const records = await prisma.machine.findMany({
    where,
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      locations: { orderBy: { createdAt: "desc" }, take: 1 },
      owner: { select: { id: true, name: true, trustScore: true } },
    },
    take: 100,
    orderBy: { id: "desc" },
  });

  type SearchResult = ReturnType<typeof machineToSummary> & {
    distanceKm?: number;
  };
  const machines: SearchResult[] = records.map((record) => {
    const machine = machineToSummary(record);
    if (input.latitude === undefined || !machine.location) {
      return machine;
    }
    return {
      ...machine,
      distanceKm: geo.haversine(
        input.latitude,
        input.longitude!,
        machine.location.latitude,
        machine.location.longitude,
      ),
    };
  });

  const filtered =
    input.radiusKm === undefined
      ? machines
      : machines.filter(
          (machine) =>
            machine.distanceKm !== undefined &&
            machine.distanceKm <= input.radiusKm!,
        );
  if (input.latitude !== undefined) {
    filtered.sort(
      (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
    );
  }
  return filtered;
};

export const searchService = {
  async suggest(input: { q: string; category?: MachineCategory }) {
    const machines = await findMachines(input);
    return { machines: machines.slice(0, 8) };
  },

  async search(input: SearchInput) {
    return { machines: await findMachines(input) };
  },
};