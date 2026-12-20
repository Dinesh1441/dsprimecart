import { BannerSlider } from "@/components/store/banner-slider";
import { CategorySection } from "@/components/store/category-section";
import { FeaturedProducts } from "@/components/store/featured-products";
import { SingleBanner } from "@/components/store/single-banner";
import Image from "next/image";
import { getProducts } from "@/lib/products";
import { VideoSlider } from "@/components/store/video-slider";
import { BannerSection } from "@/components/store/banner-section";
import { ReviewsSection } from "@/components/store/reviews-section";
import { HomeReviews } from "@/components/store/home-reviews";
import { MarketplaceSection } from "@/components/store/marketplace-section";
import { Newsletter } from "@/components/store/newsletter";
import { Footer } from "@/components/store/footer";
import { Suspense } from 'react';


export default async function Home() {
  const products = await getProducts(10,1);
  return (
    <>
      <BannerSlider />
       <Suspense fallback={<div>Loading...</div>}>
      <CategorySection />
      </Suspense>
     

 <Suspense fallback={<div>Loading...</div>}>
      <FeaturedProducts products={products} title="Featured Products" className="bg-[var(--bg-section)]" />
      </Suspense>
        <SingleBanner
        bannerUrl="/banner/7.png"
        href="/products"
        alt="Shop New Season Arrivals"
        priority
      />

      <VideoSlider  />

       <Suspense fallback={<div>Loading...</div>}>
      <FeaturedProducts products={products} title="New Arrivals" />
      </Suspense>
    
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
