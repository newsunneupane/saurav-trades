import HeroSection from "./component/herosection";
import ProductListing from "./component/product";
import ProductRail from "./component/product-rail";
import Testimonials from "./component/testimonial";
import Contact from "./component/contact";
import { getBrands, getCategories, getHeroBrands, getHeroCategories, getProducts, getSettings } from "@/lib/data";

export default async function Home() {
  const [products, categories, brands, settings, heroCategories, heroBrands, featured] = await Promise.all([
    getProducts({}),
    getCategories(),
    getBrands(),
    getSettings(),
    getHeroCategories(),
    getHeroBrands(),
    getProducts({ featured: true, limit: 8 }),
  ]);

  const recommended = featured.length > 0 ? featured : products.slice(0, 8);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <HeroSection heroCategories={heroCategories} heroBrands={heroBrands} />
      <ProductRail
        title="Recommended for you"
        subtitle="Hand-picked products, just for you"
        products={recommended}
      />
      <ProductListing
        initialProducts={products}
        initialCategories={categories}
        initialBrands={brands}
      />
      <Testimonials />
      <Contact settings={settings} />
    </div>
  );
}