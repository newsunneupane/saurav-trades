import { unstable_cache } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Brand, Category, Product, Setting } from "@/lib/models";
import { getDescendantIds } from "@/lib/utils";
import type { BrandDTO, CategoryDTO, HeroSlide, ProductDTO, StoreSettings } from "@/lib/types";

export const REVALIDATE = 600;

const escapeRegex = (s: string): string =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

interface PopulatedProduct {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  price: number;
  mrp?: number;
  brandId: { _id: Types.ObjectId; name: string; slug?: string } | Types.ObjectId;
  categoryIds: ({ _id: Types.ObjectId; name: string; slug?: string } | Types.ObjectId)[];
  images: string[];
  stock: number;
  featured: boolean;
  active: boolean;
  createdAt: Date;
}

const isPopulated = (
  v: { _id: Types.ObjectId; name: string; slug?: string } | Types.ObjectId
): v is { _id: Types.ObjectId; name: string; slug?: string } =>
  typeof v === "object" && v !== null && "name" in v;

function mapProduct(p: PopulatedProduct): ProductDTO {
  return {
    _id: String(p._id),
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    mrp: p.mrp,
    brand: isPopulated(p.brandId)
      ? {
          _id: String(p.brandId._id),
          name: p.brandId.name,
          slug: "slug" in p.brandId ? p.brandId.slug : "",
        }
      : null,
    categories: (p.categoryIds || [])
      .filter(isPopulated)
      .map((c) => ({
        _id: String(c._id),
        name: c.name,
        slug: "slug" in c ? c.slug : "",
      })),
    images: p.images || [],
    stock: p.stock,
    featured: p.featured,
    active: p.active,
    createdAt:
      p.createdAt instanceof Date ? p.createdAt.toISOString() : String(p.createdAt),
  };
}

export const getCategories = unstable_cache(
  async (): Promise<CategoryDTO[]> => {
    await connectDB();
    const cats = await Category.find({ active: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    return cats.map((c) => ({
      _id: String(c._id),
      name: c.name,
      slug: c.slug,
      parentId: c.parentId ? String(c.parentId) : null,
      sortOrder: c.sortOrder,
      active: c.active,
    }));
  },
  ["categories"],
  { revalidate: REVALIDATE }
);

export const getBrands = unstable_cache(
  async (): Promise<BrandDTO[]> => {
    await connectDB();
    const [brands, counts] = await Promise.all([
      Brand.find().sort({ name: 1 }).lean(),
      Product.aggregate([
        { $match: { active: true } },
        { $group: { _id: "$brandId", count: { $sum: 1 } } },
      ]),
    ]);
    const countMap = new Map<string, number>(
      counts.map((c) => [String(c._id), c.count])
    );
    return brands.map((b) => ({
      _id: String(b._id),
      name: b.name,
      slug: b.slug,
      logo: b.logo,
      productCount: countMap.get(String(b._id)) ?? 0,
    }));
  },
  ["brands"],
  { revalidate: REVALIDATE }
);

export interface ProductsQuery {
  search?: string;
  brandId?: string;
  categoryId?: string;
  featured?: boolean;
  limit?: number;
  skip?: number;
}

export const getProducts = unstable_cache(
  async (q: ProductsQuery = {}): Promise<ProductDTO[]> => {
    await connectDB();
    const query: {
      active: boolean;
      name?: { $regex: string; $options: string };
      brandId?: string;
      categoryIds?: { $in: string[] };
      featured?: boolean;
    } = { active: true };

    if (q.search) {
      query.name = { $regex: escapeRegex(q.search), $options: "i" };
    }
    if (q.brandId) {
      query.brandId = q.brandId;
    }
    if (q.categoryId) {
      const all = await Category.find({ active: true })
        .select("_id parentId")
        .lean();
      const ids = getDescendantIds(
        all.map((c) => ({
          _id: String(c._id),
          parentId: c.parentId ? String(c.parentId) : null,
        })),
        q.categoryId
      );
      query.categoryIds = { $in: ids };
    }
    if (q.featured) {
      query.featured = true;
    }

    const products = (await Product.find(query)
      .populate("brandId", "name slug")
      .populate("categoryIds", "name slug")
      .sort({ createdAt: -1 })
      .skip(q.skip || 0)
      .limit(q.limit || 0)
      .lean()) as PopulatedProduct[];

    return products.map(mapProduct);
  },
  ["products"],
  { revalidate: REVALIDATE }
);

export const getProductBySlug = unstable_cache(
  async (slug: string): Promise<ProductDTO | null> => {
    await connectDB();
    const p = (await Product.findOne({ slug, active: true })
      .populate("brandId", "name slug")
      .populate("categoryIds", "name slug")
      .lean()) as PopulatedProduct | null;
    return p ? mapProduct(p) : null;
  },
  ["product-by-slug"],
  { revalidate: REVALIDATE }
);

export interface RelatedProductsQuery {
  productId: string;
  categoryIds: string[];
  brandId?: string | null;
  limit?: number;
}

export const getRelatedProducts = unstable_cache(
  async (q: RelatedProductsQuery): Promise<ProductDTO[]> => {
    await connectDB();
    const limit = Math.max(0, q.limit || 8);
    if (limit === 0) return [];

    const baseFilter = {
      active: true,
      _id: { $ne: new Types.ObjectId(q.productId) },
    };

    const [byCategory, byBrand] = await Promise.all([
      q.categoryIds.length > 0
        ? Product.find({
            ...baseFilter,
            categoryIds: { $in: q.categoryIds },
          })
            .populate("brandId", "name slug")
            .populate("categoryIds", "name slug")
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean()
        : Promise.resolve([]),
      q.brandId
        ? Product.find({
            ...baseFilter,
            brandId: q.brandId,
          })
            .populate("brandId", "name slug")
            .populate("categoryIds", "name slug")
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean()
        : Promise.resolve([]),
    ]);

    const merged: PopulatedProduct[] = [];
    const seen = new Set<string>();
    [...byCategory, ...byBrand].forEach((p) => {
      const id = String(p._id);
      if (!seen.has(id)) {
        seen.add(id);
        merged.push(p);
      }
    });

    return merged.slice(0, limit).map(mapProduct);
  },
  ["related-products"],
  { revalidate: REVALIDATE }
);

export const getSettings = unstable_cache(
  async (): Promise<StoreSettings> => {
    await connectDB();
    const rows = await Setting.find().lean();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      store_name: map.get("store_name") || "Saurav Trades",
      store_whatsapp: map.get("store_whatsapp") || "",
      store_phone: map.get("store_phone") || "",
      store_email: map.get("store_email") || "",
      store_address: map.get("store_address") || "",
    };
  },
  ["settings"],
  { revalidate: REVALIDATE }
);

const HERO_SLOT_LIMIT = 8;
const HERO_BRAND_LIMIT = 8;

interface HeroSlotConfig {
  categoryId: string;
  image?: string;
}

function parseHeroSlotConfig(value: string | undefined | null): HeroSlotConfig[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s) => s && typeof s.categoryId === "string")
      .map((s) => ({
        categoryId: s.categoryId,
        image: typeof s.image === "string" ? s.image : "",
      }))
      .slice(0, HERO_SLOT_LIMIT);
  } catch {
    return [];
  }
}

export const getHeroCategories = unstable_cache(
  async (): Promise<HeroSlide[]> => {
    await connectDB();

    const setting = await Setting.findOne({ key: "hero_categories" }).lean();
    const configured = parseHeroSlotConfig(setting?.value);

    const cats = await Category.find({ active: true })
      .select("name slug parentId sortOrder")
      .lean();

    const byId = new Map<string, (typeof cats)[number]>();
    cats.forEach((c) => byId.set(String(c._id), c));

    const topCats = cats
      .filter((c) => !c.parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .slice(0, HERO_SLOT_LIMIT);

    const roots: { cat: (typeof cats)[number]; imageOverride?: string }[] =
      configured.length > 0
        ? configured
            .map((s) => {
              const cat = byId.get(s.categoryId);
              return cat && !cat.parentId
                ? { cat, imageOverride: s.image || undefined }
                : null;
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
        : topCats.map((cat) => ({ cat }));

    if (roots.length === 0) return [];

    const children = new Map<string, string[]>();
    cats.forEach((c) => {
      if (c.parentId) {
        const pid = String(c.parentId);
        const list = children.get(pid) ?? [];
        list.push(String(c._id));
        children.set(pid, list);
      }
    });

    const descendantSets = roots.map(({ cat }) => {
      const set = new Set<string>();
      const queue = [String(cat._id)];
      while (queue.length) {
        const id = queue.shift()!;
        if (set.has(id)) continue;
        set.add(id);
        queue.push(...(children.get(id) ?? []));
      }
      return set;
    });

    const union = new Set<string>();
    descendantSets.forEach((set) => set.forEach((id) => union.add(id)));

    const imgByCat = new Map<string, string>();
    if (union.size > 0) {
      const grouped = (await Product.aggregate([
        { $match: { active: true, images: { $ne: [] }, categoryIds: { $in: [...union] } } },
        { $unwind: { path: "$categoryIds" } },
        { $match: { categoryIds: { $in: [...union] } } },
        { $sort: { featured: -1, createdAt: -1, _id: 1 } },
        { $group: { _id: "$categoryIds", image: { $first: { $arrayElemAt: ["$images", 0] } } } },
      ])) as { _id: Types.ObjectId; image: string }[];
      grouped.forEach((g) => imgByCat.set(String(g._id), g.image));
    }

    const resolveImage = (set: Set<string>): string => {
      for (const id of set) {
        const img = imgByCat.get(id);
        if (img) return img;
      }
      return "";
    };

    const rootCounts = await Promise.all(
      descendantSets.map((set) =>
        Product.countDocuments({
          active: true,
          categoryIds: { $in: [...set] },
        })
      )
    );

    return roots.map(({ cat, imageOverride }, i) => ({
      _id: String(cat._id),
      name: cat.name,
      slug: cat.slug,
      image: imageOverride || resolveImage(descendantSets[i]),
      count: rootCounts[i],
    }));
  },
  ["hero-categories"],
  { revalidate: REVALIDATE }
);

export const getHeroBrands = unstable_cache(
  async (): Promise<BrandDTO[]> => {
    await connectDB();
    const [brands, counts, setting] = await Promise.all([
      Brand.find().sort({ name: 1 }).lean(),
      Product.aggregate([
        { $match: { active: true } },
        { $group: { _id: "$brandId", count: { $sum: 1 } } },
      ]),
      Setting.findOne({ key: "hero_brands" }).lean(),
    ]);

    const countMap = new Map<string, number>(
      counts.map((c) => [String(c._id), c.count])
    );

    const toBrand = (b: (typeof brands)[number]) => ({
      _id: String(b._id),
      name: b.name,
      slug: b.slug,
      logo: b.logo,
      productCount: countMap.get(String(b._id)) ?? 0,
    });

    let configuredIds: string[] = [];
    if (setting?.value) {
      try {
        const parsed = JSON.parse(setting.value);
        if (Array.isArray(parsed)) {
          configuredIds = parsed
            .map((s) => (s && typeof s.brandId === "string" ? s.brandId : ""))
            .filter(Boolean)
            .slice(0, HERO_BRAND_LIMIT);
        }
      } catch {
        configuredIds = [];
      }
    }

    const byId = new Map<string, (typeof brands)[number]>();
    brands.forEach((b) => byId.set(String(b._id), b));

    if (configuredIds.length > 0) {
      return configuredIds
        .map((id) => byId.get(id))
        .filter((b): b is (typeof brands)[number] => Boolean(b))
        .map(toBrand);
    }

    return brands
      .filter((b) => (countMap.get(String(b._id)) ?? 0) > 0)
      .sort((a, b) => (countMap.get(String(b._id)) ?? 0) - (countMap.get(String(a._id)) ?? 0))
      .slice(0, HERO_BRAND_LIMIT)
      .map(toBrand);
  },
  ["hero-brands"],
  { revalidate: REVALIDATE }
);
