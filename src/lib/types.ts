export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  sortOrder: number;
  active: boolean;
}

export interface BrandDTO {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  productCount?: number;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  mrp?: number;
  brand: { _id: string; name: string; slug?: string } | null;
  categories: { _id: string; name: string; slug?: string }[];
  images: string[];
  stock: number;
  featured: boolean;
  active: boolean;
  createdAt: string;
}

export interface StoreSettings {
  store_name: string;
  store_whatsapp: string;
  store_phone: string;
  store_email: string;
  store_address: string;
}

export interface HeroSlide {
  _id: string;
  name: string;
  slug: string;
  image: string;
  count?: number;
}