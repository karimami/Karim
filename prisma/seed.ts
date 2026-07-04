import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CATEGORY_NAMES = [
  "Électronique",
  "Mode",
  "Maison & Jardin",
  "Beauté & Santé",
  "Épicerie",
  "Sports & Loisirs",
  "Bébé & Enfants",
  "Auto & Moto",
];

async function main() {
  console.log("Seeding categories...");
  const categories = await Promise.all(
    CATEGORY_NAMES.map((name) =>
      prisma.category.upsert({
        where: { slug: slugify(name) },
        update: {},
        create: { name, slug: slugify(name) },
      })
    )
  );

  console.log("Seeding admin user...");
  const adminPasswordHash = await bcrypt.hash("admin1234", 10);
  await prisma.user.upsert({
    where: { email: "admin@atlasmarket.dz" },
    update: {},
    create: {
      name: "Admin Atlas Market",
      email: "admin@atlasmarket.dz",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  console.log("Seeding demo customer...");
  const customerPasswordHash = await bcrypt.hash("customer1234", 10);
  await prisma.user.upsert({
    where: { email: "client@atlasmarket.dz" },
    update: {},
    create: {
      name: "Amine Client",
      email: "client@atlasmarket.dz",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
    },
  });

  console.log("Seeding demo sellers with products...");
  const sellerPasswordHash = await bcrypt.hash("seller1234", 10);

  const sellersData = [
    {
      email: "electro.dz@atlasmarket.dz",
      name: "Yacine Boudiaf",
      storeName: "ElectroDZ",
      wilaya: "Alger",
      phone: "0550112233",
      products: [
        {
          title: "Écouteurs sans fil Bluetooth 5.3",
          category: "Électronique",
          price: 3500,
          compareAtPrice: 4500,
          stock: 40,
          description:
            "Écouteurs sans fil avec réduction de bruit, autonomie 24h, résistants à l'eau IPX5.",
          images: ["https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800"],
        },
        {
          title: "Chargeur rapide 65W USB-C",
          category: "Électronique",
          price: 2800,
          stock: 60,
          description: "Chargeur rapide compatible smartphones et laptops, charge complète en 45 min.",
          images: ["https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800"],
        },
      ],
    },
    {
      email: "mode.alger@atlasmarket.dz",
      name: "Sarah Meziane",
      storeName: "Mode Alger",
      wilaya: "Alger",
      phone: "0661223344",
      products: [
        {
          title: "Robe traditionnelle Karakou brodée",
          category: "Mode",
          price: 12000,
          compareAtPrice: 15000,
          stock: 15,
          description: "Robe Karakou artisanale brodée main, disponible en plusieurs tailles.",
          images: ["https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=800"],
        },
        {
          title: "Sac à main en cuir véritable",
          category: "Mode",
          price: 6500,
          stock: 25,
          description: "Sac à main fabriqué en cuir véritable, plusieurs coloris disponibles.",
          images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800"],
        },
      ],
    },
    {
      email: "maison.oran@atlasmarket.dz",
      name: "Karim Belkacem",
      storeName: "Maison & Déco Oran",
      wilaya: "Oran",
      phone: "0770334455",
      products: [
        {
          title: "Service à thé traditionnel en argent",
          category: "Maison & Jardin",
          price: 8500,
          stock: 20,
          description: "Service à thé traditionnel algérien, plateau et 6 verres inclus.",
          images: ["https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800"],
        },
        {
          title: "Tapis berbère fait main 2x3m",
          category: "Maison & Jardin",
          price: 22000,
          compareAtPrice: 26000,
          stock: 8,
          description: "Tapis berbère 100% laine, tissé main dans les Aurès.",
          images: ["https://images.unsplash.com/photo-1600166898405-da9535204843?w=800"],
        },
      ],
    },
  ];

  for (const s of sellersData) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        name: s.name,
        email: s.email,
        passwordHash: sellerPasswordHash,
        role: "SELLER",
      },
    });

    const seller = await prisma.sellerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        storeName: s.storeName,
        storeSlug: slugify(s.storeName),
        wilaya: s.wilaya,
        phone: s.phone,
        status: "APPROVED",
        commissionRate: 0.1,
      },
    });

    for (const p of s.products) {
      const category = categories.find((c) => c.name === p.category)!;
      const slug = slugify(p.title);
      await prisma.product.upsert({
        where: { slug },
        update: {},
        create: {
          sellerId: seller.id,
          categoryId: category.id,
          title: p.title,
          slug,
          description: p.description,
          price: p.price,
          compareAtPrice: p.compareAtPrice ?? null,
          stock: p.stock,
          images: p.images,
          status: "ACTIVE",
        },
      });
    }
  }

  console.log("Seeding a pending seller application...");
  const pendingPasswordHash = await bcrypt.hash("seller1234", 10);
  const pendingUser = await prisma.user.upsert({
    where: { email: "pending.seller@atlasmarket.dz" },
    update: {},
    create: {
      name: "Nadia Ferhat",
      email: "pending.seller@atlasmarket.dz",
      passwordHash: pendingPasswordHash,
      role: "SELLER",
    },
  });
  await prisma.sellerProfile.upsert({
    where: { userId: pendingUser.id },
    update: {},
    create: {
      userId: pendingUser.id,
      storeName: "Épicerie Ferhat",
      storeSlug: "epicerie-ferhat",
      wilaya: "Constantine",
      phone: "0555667788",
      status: "PENDING",
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
