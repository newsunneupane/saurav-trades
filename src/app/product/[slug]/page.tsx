import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/app/component/product-detail";
import { getProductBySlug, getProducts, getRelatedProducts } from "@/lib/data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://saurav-trades.vercel.app";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 600;

export async function generateStaticParams() {
  const products = await getProducts({});
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const url = `${SITE_URL}/product/${product.slug}`;
  const description =
    product.description?.slice(0, 160) || `Buy ${product.name} at Saurav Trades.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: product.name,
      description,
      url,
      type: "website",
      images: product.images?.[0]
        ? [{ url: product.images[0], alt: product.name }]
        : `${SITE_URL}/og.png`,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts({
    productId: product._id,
    categoryIds: (product.categories || []).map((c) => c._id),
    brandId: product.brand?._id ?? null,
    limit: 8,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product/${product.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail initialProduct={product} slug={product.slug} initialRelated={related} />
    </>
  );
}