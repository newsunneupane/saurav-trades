import mongoose from "mongoose";
import { Brand, Category, Product } from "../src/lib/models.ts";

const DB_NAME = "saurav_trades";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const brands = [
  "Samsung",
  "LG",
  "Sony",
  "Panasonic",
  "Haier",
  "Philips",
  "Voltas",
  "TP-Link",
  "HP",
  "Dell",
  "Lenovo",
  "Apple",
  "Xiaomi",
  "Asic",
];

interface ChildSeed {
  name: string;
  children?: string[];
}

interface TopSeed {
  name: string;
  children: ChildSeed[];
}

const categories: TopSeed[] = [
  {
    name: "Mobile Phones",
    children: [
      { name: "Smartphones", children: ["Samsung Phones", "iPhones", "Gaming Phones"] },
      { name: "Feature Phones", children: ["Keypad Phones", "Dual SIM Phones"] },
      { name: "Mobile Accessories", children: ["Phone Cases", "Chargers", "Earphones"] },
    ],
  },
  {
    name: "Computers & Laptops",
    children: [
      { name: "Laptops", children: ["Ultrabooks", "Gaming Laptops", "Budget Laptops"] },
      { name: "Desktops", children: ["All-in-One PCs", "Gaming PCs", "Mini PCs"] },
      { name: "Printers", children: ["Inkjet Printers", "Laser Printers", "All-in-One Printers"] },
      { name: "Networking", children: ["Routers", "Modems", "Switch Devices"] },
    ],
  },
  {
    name: "Televisions",
    children: [
      { name: "Smart TVs", children: ["Android TVs", "WebOS TVs"] },
      { name: "LED TVs", children: ["HD Ready TVs", "Full HD TVs", "4K UHD TVs"] },
      { name: "TV Accessories", children: ["TV Stands", "Wall Mounts"] },
    ],
  },
  {
    name: "Home Appliances",
    children: [
      { name: "Refrigerators", children: ["Single Door", "Double Door", "French Door"] },
      { name: "Washing Machines", children: ["Top Load", "Front Load", "Semi Automatic"] },
      { name: "Kitchen Appliances", children: ["Microwaves", "Mixer Grinders", "Air Fryers"] },
      { name: "Cleaning Appliances", children: ["Vacuum Cleaners", "Steam Mops"] },
    ],
  },
  {
    name: "Cooling & Fans",
    children: [
      { name: "Air Conditioners", children: ["Split AC", "Window AC", "Inverter AC"] },
      { name: "Fans", children: ["Ceiling Fans", "Standing Fans", "Table Fans"] },
      { name: "Air Coolers", children: ["Tower Coolers", "Desert Coolers"] },
    ],
  },
  {
    name: "Audio & Music",
    children: [
      { name: "Speakers", children: ["Soundbars", "Bluetooth Speakers", "Home Theatre"] },
      { name: "Headphones", children: ["Wireless", "On-Ear", "In-Ear"] },
      { name: "Microphones", children: ["Karaoke Mics", "Condenser Mics"] },
    ],
  },
  {
    name: "Electrical & Backup",
    children: [
      { name: "UPS & Inverters", children: ["Home UPS", "Smart Inverters"] },
      { name: "Batteries", children: ["Inverter Batteries", "Solar Batteries"] },
      { name: "Solar Systems", children: ["Solar Panels", "Solar Inverters"] },
      { name: "Rewind & Spare Parts", children: ["Motors", "Power Supply Units"] },
    ],
  },
  {
    name: "Security & Smart",
    children: [
      { name: "CCTV Cameras", children: ["IP Cameras", "CCTV Kits", "Door Cameras"] },
      { name: "Smart Home", children: ["Smart Locks", "Smart Bulbs", "Video Doorbells"] },
    ],
  },
  {
    name: "Gaming & Gadgets",
    children: [
      { name: "Gaming", children: ["Consoles", "Controllers", "Gaming Mice"] },
      { name: "Wearables", children: ["Smartwatches", "Fitness Bands"] },
      { name: "Power Banks", children: ["10000mAh", "20000mAh", "Fast Charge"] },
    ],
  },
  {
    name: "Office & Supplies",
    children: [
      { name: "Lighting", children: ["LED Bulbs", "Tube Lights", "Lamps"] },
      { name: "Office Equipment", children: ["Phone Items", "Cable Items"] },
    ],
  },
];

const modelTags = ["Pro", "Ultra", "Plus", "Neo", "X", "Elite", "Smart", "Max"];

async function main() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("Please define the MONGODB_URI environment variable in .env.local");
  }

  await mongoose.connect(mongoUri, { dbName: DB_NAME });
  console.log(`Connected to database: ${DB_NAME}`);

  await Promise.all([
    Brand.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
  ]);
  console.log("Cleared existing brands, categories, and products.");

const insertedBrands = await Brand.insertMany(
    brands.map((name) => ({ name, slug: slugify(name) }))
  );
  console.log(`Inserted ${insertedBrands.length} brands.`);

  const slugToId = new Map<string, mongoose.Types.ObjectId>();

  for (const top of categories) {
    const topDoc = await Category.create({
      name: top.name,
      slug: slugify(top.name),
      parentId: null,
      sortOrder: 0,
      active: true,
    });
    slugToId.set(topDoc.slug, topDoc._id);

    for (const [l2i, sub] of top.children.entries()) {
      const subDoc = await Category.create({
        name: sub.name,
        slug: `${topDoc.slug}-${slugify(sub.name)}`,
        parentId: topDoc._id,
        sortOrder: l2i,
        active: true,
      });
      slugToId.set(subDoc.slug, subDoc._id);

      for (const [l3i, leaf] of (sub.children ?? []).entries()) {
        const leafDoc = await Category.create({
          name: leaf,
          slug: `${subDoc.slug}-${slugify(leaf)}`,
          parentId: subDoc._id,
          sortOrder: l3i,
          active: true,
        });
        slugToId.set(leafDoc.slug, leafDoc._id);
      }
    }
  }

  const levels = { l1: categories.length, l2: 0, l3: 0 };
  for (const top of categories) {
    for (const sub of top.children) {
      levels.l2++;
      levels.l3 += sub.children?.length ?? 0;
    }
  }
  console.log(
    `Inserted categories: ${levels.l1} top-level, ${levels.l2} level-2, ${levels.l3} leaf.`
  );

  const leafCategories = await Category.find({ parentId: { $ne: null } }).lean().exec();
  const allCats = await Category.find().lean().exec();
  const catById = new Map(allCats.map((c) => [String(c._id), c]));

  const leafGroups: { leafId: mongoose.Types.ObjectId; chain: mongoose.Types.ObjectId[]; noun: string }[] =
    leafCategories.map((c) => {
      const chain: mongoose.Types.ObjectId[] = [c._id];
      let cursor = c.parentId;
      while (cursor) {
        chain.push(cursor);
        const parent = catById.get(String(cursor));
        cursor = parent ? parent.parentId : null;
      }
      return { leafId: c._id, chain, noun: c.name };
    });

  const brandSlugList = [...insertedBrands.map((b) => b.slug)];

  const products: {
    name: string;
    slug: string;
    description: string;
    price: number;
    mrp: number;
    brandId: mongoose.Types.ObjectId;
    images: string[];
    categoryIds: mongoose.Types.ObjectId[];
    stock: number;
    featured: boolean;
    active: boolean;
  }[] = [];
  for (let i = 0; i < leafGroups.length; i++) {
    const leaf = leafGroups[i];
    const brandSlug = brandSlugList[i % brandSlugList.length];
    const brandDoc = insertedBrands.find((b) => b.slug === brandSlug)!;
    const tag = modelTags[i % modelTags.length];
    const name = `${brandDoc.name} ${leaf.noun} ${tag}`;
    const price = 1000 + ((i * 137) % 90000) + 500;
    const mrp = price + Math.round(price * 0.25);

    products.push({
      name,
      slug: `${slugify(name)}-${i + 1}`,
      description: `Genuine ${brandDoc.name} ${leaf.noun} available at Saurav Trades with full warranty and excellent after-sales service. ${tag} model with premium build quality.`,
      price,
      mrp,
      brandId: brandDoc._id,
      images: [
        `https://placehold.co/600x600/0E2A20/F3E3C5.png?text=${encodeURIComponent(leaf.noun)}`,
      ],
      categoryIds: leaf.chain,
      stock: 5 + (i % 45),
      featured: i % 6 === 0,
      active: true,
    });
  }

  let fillerIndex = 0;
  while (products.length < 100) {
    const i = fillerIndex % leafGroups.length;
    fillerIndex++;
    const leaf = leafGroups[i];
    const brandSlug = brandSlugList[(fillerIndex + 3) % brandSlugList.length];
    const brandDoc = insertedBrands.find((b) => b.slug === brandSlug)!;
    const tag = modelTags[(fillerIndex * 3) % modelTags.length];
    const name = `${brandDoc.name} ${leaf.noun} ${tag}`;
    const price = 1000 + (((i * 97 + fillerIndex * 11) * 137) % 90000) + 500;
    products.push({
      name,
      slug: `${slugify(name)}-${products.length + 1}`,
      description: `Genuine ${brandDoc.name} ${leaf.noun} available at Saurav Trades. ${tag} edition, competitively priced with warranty.`,
      price,
      mrp: price + Math.round(price * 0.25),
      brandId: brandDoc._id,
      images: [
        `https://placehold.co/600x600/0AFA2A/F3EAD4.png?text=${encodeURIComponent(leaf.noun)}`,
      ],
      categoryIds: leaf.chain,
      stock: 3 + (fillerIndex % 40),
      featured: fillerIndex % 7 === 0,
      active: true,
    });
  }

  await Product.insertMany(products);
  console.log(`Inserted ${products.length} products.`);
  console.log("Seeding complete.");
await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
