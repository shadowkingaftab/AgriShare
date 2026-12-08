import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import {
  MachineCategory,
  PrismaClient,
  Role,
} from "../src/generated/prisma";

const prisma = new PrismaClient();

const owners = [
  {
    email: "seed-owner-raghavendra@agrishare.invalid",
    name: "Raghavendra Gowda",
  },
  {
    email: "seed-owner-lakshmi@agrishare.invalid",
    name: "Lakshmi Narayan",
  },
  {
    email: "seed-owner-suresh@agrishare.invalid",
    name: "Suresh Hegde",
  },
] as const;

type MachineSeed = {
  seedKey: string;
  ownerEmail: (typeof owners)[number]["email"];
  name: string;
  category: MachineCategory;
  description: string;
  dailyRate: number;
  latitude: number;
  longitude: number;
  imageUrl: string;
};

const machines: MachineSeed[] = [
  {
    seedKey: "agrishare-demo-tractor-mandya",
    ownerEmail: owners[0].email,
    name: "Mahindra 575 DI 45 HP Tractor",
    category: MachineCategory.TRACTOR,
    description: "45 HP tractor suitable for ploughing, tilling, and hauling.",
    dailyRate: 85000,
    latitude: 12.522,
    longitude: 76.897,
    imageUrl: "/images/machines/tractor.svg",
  },
  {
    seedKey: "agrishare-demo-tractor-mysuru",
    ownerEmail: owners[1].email,
    name: "John Deere 5050D 50 HP Tractor",
    category: MachineCategory.TRACTOR,
    description: "50 HP tractor with power steering for general field work.",
    dailyRate: 110000,
    latitude: 12.296,
    longitude: 76.639,
    imageUrl: "/images/machines/tractor.svg",
  },
  {
    seedKey: "agrishare-demo-tractor-tumakuru",
    ownerEmail: owners[2].email,
    name: "Swaraj 744 FE 48 HP Tractor",
    category: MachineCategory.TRACTOR,
    description: "48 HP tractor for cultivation, trailers, and farm implements.",
    dailyRate: 95000,
    latitude: 13.341,
    longitude: 77.101,
    imageUrl: "/images/machines/tractor.svg",
  },
  {
    seedKey: "agrishare-demo-harvester-maddur",
    ownerEmail: owners[0].email,
    name: "Preet 987 Combine Harvester",
    category: MachineCategory.HARVESTER,
    description: "Combine harvester for grain crops with an experienced operator.",
    dailyRate: 280000,
    latitude: 12.583,
    longitude: 77.042,
    imageUrl: "/images/machines/harvester.svg",
  },
  {
    seedKey: "agrishare-demo-harvester-srirangapatna",
    ownerEmail: owners[1].email,
    name: "Mahindra Paddy Master Harvester",
    category: MachineCategory.HARVESTER,
    description: "Paddy harvester configured for wet-field harvesting.",
    dailyRate: 250000,
    latitude: 12.422,
    longitude: 76.684,
    imageUrl: "/images/machines/harvester.svg",
  },
  {
    seedKey: "agrishare-demo-sprayer-hassan",
    ownerEmail: owners[2].email,
    name: "Tractor-Mounted 600 L Boom Sprayer",
    category: MachineCategory.SPRAYER,
    description: "600 litre boom sprayer for uniform crop-protection coverage.",
    dailyRate: 60000,
    latitude: 13.007,
    longitude: 76.096,
    imageUrl: "/images/machines/sprayer.svg",
  },
  {
    seedKey: "agrishare-demo-sprayer-channarayapatna",
    ownerEmail: owners[0].email,
    name: "16 L Battery Knapsack Sprayer",
    category: MachineCategory.SPRAYER,
    description: "Portable 16 litre battery sprayer for small plots and orchards.",
    dailyRate: 25000,
    latitude: 12.906,
    longitude: 76.388,
    imageUrl: "/images/machines/sprayer.svg",
  },
  {
    seedKey: "agrishare-demo-rotavator-kolar",
    ownerEmail: owners[1].email,
    name: "Shaktiman 7 ft Rotavator",
    category: MachineCategory.ROTAVATOR,
    description: "Seven-foot rotavator for seedbed preparation and soil mixing.",
    dailyRate: 70000,
    latitude: 13.136,
    longitude: 78.129,
    imageUrl: "/images/machines/rotavator.svg",
  },
  {
    seedKey: "agrishare-demo-rotavator-ramanagara",
    ownerEmail: owners[2].email,
    name: "Fieldking 6 ft Rotavator",
    category: MachineCategory.ROTAVATOR,
    description: "Six-foot rotary tiller for small and medium-sized fields.",
    dailyRate: 65000,
    latitude: 12.715,
    longitude: 77.281,
    imageUrl: "/images/machines/rotavator.svg",
  },
  {
    seedKey: "agrishare-demo-seeder-chikkaballapur",
    ownerEmail: owners[0].email,
    name: "9 Row Precision Seed Drill",
    category: MachineCategory.SEEDER,
    description: "Nine-row seed drill for even seed placement and spacing.",
    dailyRate: 55000,
    latitude: 13.435,
    longitude: 77.731,
    imageUrl: "/images/machines/seeder.svg",
  },
  {
    seedKey: "agrishare-demo-plough-hassan",
    ownerEmail: owners[1].email,
    name: "Three Furrow Mouldboard Plough",
    category: MachineCategory.PLOUGH,
    description: "Three-furrow plough for primary tillage and soil turning.",
    dailyRate: 45000,
    latitude: 13.08,
    longitude: 76.49,
    imageUrl: "/images/machines/plough.svg",
  },
  {
    seedKey: "agrishare-demo-pump-chitradurga",
    ownerEmail: owners[2].email,
    name: "3 HP Submersible Irrigation Pump",
    category: MachineCategory.PUMP,
    description: "Three horsepower pump for irrigation from a borewell.",
    dailyRate: 30000,
    latitude: 14.225,
    longitude: 76.398,
    imageUrl: "/images/machines/pump.svg",
  },
];

const ensurePrimaryImage = async (machineId: number, imageUrl: string) => {
  const primaryImage = await prisma.machineImage.findFirst({
    where: { machineId, isPrimary: true },
    select: { id: true },
  });
  if (primaryImage) return false;

  await prisma.machineImage.create({
    data: {
      machineId,
      url: imageUrl,
      isPrimary: true,
      width: 800,
      height: 450,
    },
  });
  return true;
};

const seed = async () => {
  let usersCreated = 0;
  let usersAlreadyPresent = 0;
  let machinesCreated = 0;
  let machinesAlreadyPresent = 0;
  let inactiveSeedMachines = 0;
  let legacySeedKeysAdded = 0;
  let imagesCreated = 0;

  const ownerIds = new Map<string, number>();

  for (const owner of owners) {
    const existing = await prisma.user.findUnique({
      where: { email: owner.email },
      select: { id: true },
    });

    const user = await prisma.user.upsert({
      where: { email: owner.email },
      update: {},
      create: {
        email: owner.email,
        name: owner.name,
        role: Role.OWNER,
        passwordHash: await bcrypt.hash(randomBytes(32).toString("hex"), 10),
      },
      select: { id: true },
    });

    ownerIds.set(owner.email, user.id);
    if (existing) usersAlreadyPresent += 1;
    else usersCreated += 1;
  }

  for (const machine of machines) {
    const ownerId = ownerIds.get(machine.ownerEmail);
    if (ownerId === undefined) {
      throw new Error(`Missing seeded owner for ${machine.name}`);
    }

    let existing = await prisma.machine.findUnique({
      where: { seedKey: machine.seedKey },
      select: { id: true, isActive: true },
    });

    if (!existing) {
      const legacyMachine = await prisma.machine.findFirst({
        where: { ownerId, name: machine.name },
        select: { id: true, isActive: true, seedKey: true },
      });

      if (legacyMachine) {
        if (legacyMachine.seedKey === null) {
          await prisma.machine.update({
            where: { id: legacyMachine.id },
            data: { seedKey: machine.seedKey },
          });
          legacySeedKeysAdded += 1;
        }
        existing = legacyMachine;
      }
    }

    if (existing) {
      machinesAlreadyPresent += 1;
      if (!existing.isActive) inactiveSeedMachines += 1;
      if (await ensurePrimaryImage(existing.id, machine.imageUrl)) {
        imagesCreated += 1;
      }
      continue;
    }

    await prisma.machine.upsert({
      where: { seedKey: machine.seedKey },
      update: {},
      create: {
        seedKey: machine.seedKey,
        name: machine.name,
        category: machine.category,
        description: machine.description,
        dailyRate: machine.dailyRate,
        isActive: true,
        ownerId,
        locations: {
          create: {
            latitude: machine.latitude,
            longitude: machine.longitude,
          },
        },
        availabilities: {
          create: {
            isAvailable: true,
            startsAt: new Date(),
          },
        },
        images: {
          create: {
            url: machine.imageUrl,
            isPrimary: true,
            width: 800,
            height: 450,
          },
        },
      },
    });
    machinesCreated += 1;
    imagesCreated += 1;
  }

  console.log(
    JSON.stringify(
      {
        usersCreated,
        usersAlreadyPresent,
        machinesCreated,
        machinesAlreadyPresent,
        inactiveSeedMachines,
        legacySeedKeysAdded,
        imagesCreated,
        categoriesIncluded: [
          "TRACTOR",
          "HARVESTER",
          "SPRAYER",
          "ROTAVATOR",
          "SEEDER",
          "PLOUGH",
          "PUMP",
        ],
      },
      null,
      2,
    ),
  );
};

seed()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    const safeMessage = message.replace(
      /postgres(?:ql)?:\/\/[^\s"'`]+/gi,
      "[redacted DATABASE_URL]",
    );
    console.error(`Sample data seed failed: ${safeMessage}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });