import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { MachineCategory, PrismaClient, Role } from "../src/generated/prisma";

const prisma = new PrismaClient();

const DEMO_CONFIRM = process.env.ALLOW_DEMO_SEED === "true";
const DEMO_DB_OK = process.env.DEMO_SEED_ALLOW_DB === "true";
const NODE_ENV = process.env.NODE_ENV || "development";

// Safety: never run against an unknown/production DB by accident.
const dbUrl = process.env.DATABASE_URL || "";
const looksLocal = /localhost|127\.0\.0\.1|postgres:5432|\\\\.\\\\pipe/i.test(dbUrl);
if (!DEMO_CONFIRM) {
  console.error("Refusing to seed demo data: set ALLOW_DEMO_SEED=true to confirm intentional demo seeding.");
  process.exit(1);
}
if (NODE_ENV === "production" && !DEMO_DB_OK) {
  console.error("Refusing to seed demo data in production. Set DEMO_SEED_ALLOW_DB=true only for an isolated demo database.");
  process.exit(1);
}
if (!looksLocal && !DEMO_DB_OK) {
  console.error("Refusing to seed demo data against a non-local DATABASE_URL. Set DEMO_SEED_ALLOW_DB=true only if this is an isolated demo database.");
  process.exit(1);
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261212);
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const float = (min: number, max: number) => min + rand() * (max - min);

type Area = { name: string; lat: number; lng: number; spread: number };
const areas: Area[] = [
  { name: "Hubballi", lat: 15.3647, lng: 75.124, spread: 0.12 },
  { name: "Dharwad", lat: 15.4589, lng: 75.0078, spread: 0.1 },
  { name: "Belagavi", lat: 15.8497, lng: 74.4977, spread: 0.14 },
  { name: "Gadag", lat: 15.4315, lng: 75.6352, spread: 0.1 },
  { name: "Haveri", lat: 14.7951, lng: 75.3991, spread: 0.1 },
  { name: "Bagalkot", lat: 16.1725, lng: 75.6557, spread: 0.12 },
  { name: "Vijayapura", lat: 16.8302, lng: 75.71, spread: 0.14 },
  { name: "Gokak", lat: 16.169, lng: 74.8239, spread: 0.08 },
  { name: "Ranebennur", lat: 14.6238, lng: 75.6295, spread: 0.07 },
  { name: "Saundatti", lat: 15.766, lng: 75.117, spread: 0.07 },
  { name: "Nargund", lat: 15.722, lng: 75.386, spread: 0.06 },
  { name: "Ilkal", lat: 15.9597, lng: 76.1133, spread: 0.06 },
  { name: "Jamkhandi", lat: 16.5046, lng: 75.2915, spread: 0.08 },
  { name: "Mudhol", lat: 16.3333, lng: 75.2833, spread: 0.06 },
  { name: "Kittur", lat: 15.6006, lng: 74.7905, spread: 0.05 },
];

const owners = [
  { email: "demo-owner-1@agrishare.demo", name: "Ravi Patil" },
  { email: "demo-owner-2@agrishare.demo", name: "Mahesh Kulkarni" },
  { email: "demo-owner-3@agrishare.demo", name: "Shivanna Gouda" },
  { email: "demo-owner-4@agrishare.demo", name: "Basappa Hiremath" },
  { email: "demo-owner-5@agrishare.demo", name: "Anita Desai" },
  { email: "demo-owner-6@agrishare.demo", name: "Suresh Lamani" },
  { email: "demo-owner-7@agrishare.demo", name: "Prakash Badiger" },
  { email: "demo-owner-8@agrishare.demo", name: "Fakirappa Naik" },
  { email: "demo-owner-9@agrishare.demo", name: "Gangamma Meti" },
  { email: "demo-owner-10@agrishare.demo", name: "Iranna Kambar" },
];

type Tpl = { category: MachineCategory; make: string; model: string; hp: number; base: number; kind: string; image: string };
const img = (cat: MachineCategory) => {
  const map: Record<string, string> = {
    TRACTOR: "/images/machines/tractor.svg",
    HARVESTER: "/images/machines/harvester.svg",
    SPRAYER: "/images/machines/sprayer.svg",
    PLOUGH: "/images/machines/plough.svg",
    SEEDER: "/images/machines/seeder.svg",
    ROTAVATOR: "/images/machines/rotavator.svg",
    PUMP: "/images/machines/pump.svg",
    THRESHER: "/images/machines/tractor.svg", // no dedicated thresher photo asset; placeholder (see IMAGE_ATTRIBUTION)
    OTHER: "/images/machines/equipment.svg",
  };
  return map[cat] || "/images/machines/equipment.svg";
};
const templates: Tpl[] = [
  { category: MachineCategory.TRACTOR, make: "Mahindra", model: "575 DI", hp: 45, base: 850, kind: "Tractor", image: img(MachineCategory.TRACTOR) },
  { category: MachineCategory.TRACTOR, make: "John Deere", model: "5050D", hp: 50, base: 1100, kind: "Tractor", image: img(MachineCategory.TRACTOR) },
  { category: MachineCategory.TRACTOR, make: "Swaraj", model: "744 FE", hp: 48, base: 950, kind: "Tractor", image: img(MachineCategory.TRACTOR) },
  { category: MachineCategory.TRACTOR, make: "Sonalika", model: "DI 745 III", hp: 50, base: 900, kind: "Tractor", image: img(MachineCategory.TRACTOR) },
  { category: MachineCategory.TRACTOR, make: "New Holland", model: "3630 TX", hp: 55, base: 1200, kind: "Tractor", image: img(MachineCategory.TRACTOR) },
  { category: MachineCategory.HARVESTER, make: "Preet", model: "987", hp: 101, base: 2800, kind: "Combine Harvester", image: img(MachineCategory.HARVESTER) },
  { category: MachineCategory.HARVESTER, make: "Kartar", model: "4000", hp: 101, base: 2600, kind: "Combine Harvester", image: img(MachineCategory.HARVESTER) },
  { category: MachineCategory.HARVESTER, make: "Mahindra", model: "Arjun 605", hp: 57, base: 2400, kind: "Harvester", image: img(MachineCategory.HARVESTER) },
  { category: MachineCategory.ROTAVATOR, make: "Shaktiman", model: "Regular 7ft", hp: 45, base: 700, kind: "Rotavator", image: img(MachineCategory.ROTAVATOR) },
  { category: MachineCategory.ROTAVATOR, make: "Fieldking", model: "6ft", hp: 40, base: 650, kind: "Rotavator", image: img(MachineCategory.ROTAVATOR) },
  { category: MachineCategory.PLOUGH, make: "Lemken", model: "3-Furrow", hp: 45, base: 450, kind: "Plough", image: img(MachineCategory.PLOUGH) },
  { category: MachineCategory.PLOUGH, make: "John Deere", model: "MB Plough", hp: 50, base: 500, kind: "Plough", image: img(MachineCategory.PLOUGH) },
  { category: MachineCategory.SEEDER, make: "Khedut", model: "9-Row Seed Drill", hp: 40, base: 550, kind: "Seed Drill", image: img(MachineCategory.SEEDER) },
  { category: MachineCategory.SEEDER, make: "National", model: "Seed Cum Fertilizer", hp: 35, base: 600, kind: "Seed Drill", image: img(MachineCategory.SEEDER) },
  { category: MachineCategory.SPRAYER, make: "Mitra", model: "600L Boom", hp: 35, base: 600, kind: "Sprayer", image: img(MachineCategory.SPRAYER) },
  { category: MachineCategory.SPRAYER, make: "Aspee", model: "HTP 200L", hp: 5, base: 250, kind: "Sprayer", image: img(MachineCategory.SPRAYER) },
  { category: MachineCategory.PUMP, make: "Kirloskar", model: "5HP Submersible", hp: 5, base: 300, kind: "Irrigation Pump", image: img(MachineCategory.PUMP) },
  { category: MachineCategory.PUMP, make: "CRI", model: "3HP Monoblock", hp: 3, base: 220, kind: "Irrigation Pump", image: img(MachineCategory.PUMP) },
  { category: MachineCategory.THRESHER, make: "Dasmesh", model: "Multicrop", hp: 35, base: 750, kind: "Thresher", image: img(MachineCategory.THRESHER) },
  { category: MachineCategory.OTHER, make: "VST", model: "Shakti 130DI", hp: 13, base: 500, kind: "Power Tiller", image: img(MachineCategory.OTHER) },
  { category: MachineCategory.OTHER, make: "Mahindra", model: "Trailer 2WD", hp: 0, base: 350, kind: "Trailer", image: img(MachineCategory.OTHER) },
  { category: MachineCategory.OTHER, make: "KAMCO", model: "Super DI", hp: 12, base: 480, kind: "Power Tiller", image: img(MachineCategory.OTHER) },
];

const conditions = ["Good", "Excellent", "Fair", "Good", "Excellent"];
const localNames: Record<string, string> = { Tractor: "ಟ್ರಾಕ್ಟರ್ / ट्रॅक्टर", "Combine Harvester": "हार्वेस्टर / ಕೊಯ್ಲು ಯಂತ್ರ", Rotavator: "ರೋಟವೇಟರ್ / रोटाव्हेटर", Plough: "ನೇಗಿಲು / नांगर", "Seed Drill": "ಬಿತ್ತನೆ ಯಂತ್ರ / पेरणी यंत्र", Sprayer: "ಸಿಂಪಡಿಸುವ ಯಂತ್ರ / फवारणी", "Irrigation Pump": "ಪಂಪ್ / पंप", Thresher: "ಮೆಕ್ಕೆ ಯಂತ್ರ / मळणी यंत्र", "Power Tiller": "ಪವರ್ ಟಿಲ್ಲರ್ / पॉवर टिलर", Trailer: "ಟ್ರೈಲರ್ / ट्रेलर" };

const TOTAL = 500; // 500 deterministic demo listings (user requested 500 instead of 2500)

async function main() {
  const ownerIds: number[] = [];
  for (const o of owners) {
    const u = await prisma.user.upsert({
      where: { email: o.email },
      update: { name: o.name, role: Role.OWNER },
      create: { email: o.email, name: o.name, role: Role.OWNER, passwordHash: await bcrypt.hash("DemoOwner!12345", 10) },
      select: { id: true },
    });
    ownerIds.push(u.id);
  }

  let created = 0;
  let updated = 0;
  for (let i = 0; i < TOTAL; i++) {
    const t = templates[i % templates.length];
    const area = areas[i % areas.length];
    // deterministic jitter/spread for location
    const lat = area.lat + (rand() - 0.5) * area.spread;
    const lng = area.lng + (rand() - 0.5) * area.spread;
    const condition = conditions[i % conditions.length];
    const year = 2014 + (i % 12);
    const price = Math.max(150, Math.round((t.base * (0.7 + rand() * 0.8)) / 10) * 10) * 100; // paise
    const available = rand() > 0.12; // ~12% unavailable
    const seedKey = `demo-nk-${String(i + 1).padStart(4, "0")}`;
    const village = ["Kamatagi","Mudalagi","Savadatti","Hirekerur","Shiggaon","Kundgol","Navalgund","Annigeri","Ron","Badami","Hungund","Sindgi","Indi","Athani","Raibag"][i % 15];
    const local = localNames[t.kind] || "";
    const name = `${t.make} ${t.model} ${t.kind} (${area.name})`;
    const description = `${t.kind} - ${t.make} ${t.model}. ${t.hp ? `${t.hp} HP. ` : ""}Condition: ${condition}. Model year: ${year}. Location: ${village}, ${area.name}, Karnataka. ${local ? `Local name: ${local}. ` : ""}Demo listing for AgriShare.`;

    const ownerId = ownerIds[i % ownerIds.length];

    const existing = await prisma.machine.findUnique({ where: { seedKey }, select: { id: true } });
    const data = {
      seedKey,
      name,
      category: t.category,
      description,
      dailyRate: price,
      isActive: available,
      ownerId,
    };

    if (existing) {
      await prisma.$transaction([
        prisma.machine.update({ where: { id: existing.id }, data: { name, category: t.category, description, dailyRate: price, isActive: available, ownerId } }),
        prisma.location.deleteMany({ where: { machineId: existing.id } }),
        prisma.location.create({ data: { machineId: existing.id, latitude: lat, longitude: lng } }),
        prisma.machineImage.deleteMany({ where: { machineId: existing.id } }),
        prisma.machineImage.create({ data: { machineId: existing.id, url: t.image, isPrimary: true, width: 1200, height: 800 } }),
      ]);
      updated++;
    } else {
      await prisma.machine.create({
        data: {
          ...data,
          locations: { create: { latitude: lat, longitude: lng } },
          availabilities: { create: { isAvailable: available, startsAt: new Date("2026-01-01T00:00:00Z") } },
          images: { create: { url: t.image, isPrimary: true, width: 1200, height: 800 } },
        },
      });
      created++;
    }
  }

  console.log(JSON.stringify({ ok: true, total: TOTAL, created, updated, owners: ownerIds.length, areas: areas.length, note: "Demo seed uses deterministic synthetic data. Images are local project SVG placeholders (see docs/IMAGE_ATTRIBUTION.md); real licensed photos not downloaded in this pass." }, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
