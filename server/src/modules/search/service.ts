import { MachineCategory, Prisma } from "../../generated/prisma";
import { prisma } from "../../config/db";
import { geo } from "../../dsa/geo";
import { rankMachines, SearchSort } from "../../dsa/rankingEngine";
import { machineToSummary } from "../machines/service";

type SearchInput = {
  q?: string;
  category?: MachineCategory;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  minPricePaise?: number;
  maxPricePaise?: number;
  sort?: SearchSort;
  availableOnly?: boolean;
  page?: number;
  limit?: number;
  minLat?: number;
  maxLat?: number;
  minLng?: number;
  maxLng?: number;
};

const findMachines = async (input: SearchInput) => {
  const where: Prisma.MachineWhereInput = {
    isActive: input.availableOnly === false ? undefined : true,
    ...(input.category ? { category: input.category } : {}),
    ...(input.q
      ? {
          OR: [
            { name: { contains: input.q, mode: "insensitive" } },
            { description: { contains: input.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(input.minPricePaise !== undefined || input.maxPricePaise !== undefined
      ? {
          dailyRate: {
            ...(input.minPricePaise !== undefined ? { gte: input.minPricePaise } : {}),
            ...(input.maxPricePaise !== undefined ? { lte: input.maxPricePaise } : {}),
          },
        }
      : {}),
    ...(input.minLat !== undefined && input.maxLat !== undefined && input.minLng !== undefined && input.maxLng !== undefined
      ? {
          locations: {
            some: {
              latitude: { gte: input.minLat, lte: input.maxLat },
              longitude: { gte: input.minLng, lte: input.maxLng },
            },
          },
        }
      : {}),
  };

  const limit = Math.min(50, Math.max(1, input.limit ?? 24));
  const page = Math.max(1, input.page ?? 1);

  // For ranking we need a bounded candidate set. Pull up to 500 matching candidates, rank, then paginate.
  const candidateTake = 500;
  const records = await prisma.machine.findMany({
    where,
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      locations: { orderBy: { createdAt: "desc" }, take: 1 },
      owner: { select: { id: true, name: true, trustScore: true } },
      bookings: { select: { ratings: { select: { rating: true } } } },
    },
    take: candidateTake,
    orderBy: { id: "desc" },
  });

  type SearchResult = ReturnType<typeof machineToSummary> & {
    distanceKm?: number;
    rankingScore?: number;
    ratingCount?: number;
  };

  const machines: SearchResult[] = records.map((record) => {
    const machine = machineToSummary(record);
    const ratings = record.bookings.flatMap((b) => b.ratings.map((r) => r.rating));
    const ratingCount = ratings.length;
    const avgRating = ratingCount
      ? ratings.reduce((sum, r) => sum + r, 0) / ratingCount
      : machine.ownerTrustScore;
    const base: SearchResult = { ...machine, ratingCount, ownerTrustScore: avgRating };
    if (input.latitude === undefined || input.longitude === undefined || !machine.location) {
      return base;
    }
    return {
      ...base,
      distanceKm: geo.haversine(
        input.latitude,
        input.longitude,
        machine.location.latitude,
        machine.location.longitude,
      ),
    };
  });

  const withinRadius =
    input.radiusKm === undefined
      ? machines
      : machines.filter((m) => m.distanceKm !== undefined && m.distanceKm <= input.radiusKm!);

  const sort = input.sort ?? "best";
  const effectiveSort: SearchSort =
    sort === "nearest" && input.latitude === undefined ? "best" : sort;

  const ranked = rankMachines(
    withinRadius.map((m) => ({
      ...m,
      pricePaise: m.dailyRate,
      rating: m.ownerTrustScore,
      ratingCount: m.ratingCount ?? 0,
      isAvailable: m.status === "ACTIVE",
    })),
    { sort: effectiveSort },
  );

  const total = ranked.length;
  const start = (page - 1) * limit;
  const paged = ranked.slice(start, start + limit);
  return {
    machines: paged,
    total,
    page,
    limit,
    hasMore: start + paged.length < total,
  };
};

export const searchService = {
  async suggest(input: { q: string; category?: MachineCategory }) {
    const result = await findMachines({ ...input, sort: "best", page: 1, limit: 8 });
    return { machines: result.machines };
  },

  async search(input: SearchInput) {
    return findMachines(input);
  },
};
