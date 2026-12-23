import { BannerSlider } from "@/components/store/banner-slider";
import { CategorySection } from "@/components/store/category-section";
import { FeaturedProducts } from "@/components/store/featured-products";
import { SingleBanner } from "@/components/store/single-banner";
import { VideoSlider } from "@/components/store/video-slider";
import { BannerSection } from "@/components/store/banner-section";
import { ReviewsSection } from "@/components/store/reviews-section";
import { HomeReviews } from "@/components/store/home-reviews";
import { MarketplaceSection } from "@/components/store/marketplace-section";
import { getProducts } from "@/lib/products";
import { Suspense } from "react";
import { CategoryProductSections } from "@/components/store/CategoryProductSections";

// ✅ Data fetching lives inside its own async component,
//    which is rendered inside <Suspense> below.
async function FeaturedProductsSection() {
  const products = await getProducts(10, 1);

  return (
    <>
      <FeaturedProducts
        products={products}
        title="Featured Products"
        className="bg-[var(--bg-section)]"
      />
     
    </>
  );
}

function ProductsFallback() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-16">
      <div className="h-8 w-48 rounded bg-slate-100 mb-6" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <BannerSlider />

      <Suspense fallback={<div>Loading...</div>}>
        <CategorySection />
      </Suspense>

      {/* ✅ getProducts now runs inside this Suspense boundary */}
      <Suspense fallback={<ProductsFallback />}>
        <FeaturedProductsSection />
      </Suspense>
    <VideoSlider />
    

      <CategoryProductSections />

        <SingleBanner
        bannerUrl="/banner/7.png"
        href="/products"
        alt="Shop New Season Arrivals"
        priority
      />

      <BannerSection
        primary={{
          bannerUrl: "/banner/5.png",
          href: "/products",
          alt: "Shop Clothing Collection",
          priority: true,
        }}
        secondary={{
          bannerUrl: "/banner/6.png",
          href: "/products",
          alt: "Shop Accessories Collection",
        }}
        layout="split"
        className="bg-[var(--bg-section)]"
      />

      <ReviewsSection />
      <HomeReviews />
      <MarketplaceSection />
    </>
  );
}