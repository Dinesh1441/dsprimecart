import { ProductBreadcrumbs } from "@/components/store/product-breadcrumbs"
import { ProductGallery } from "@/components/store/product-gallery"
import { ProductInfo } from "@/components/store/product-info"
import { ProductActions } from "@/components/store/product-actions"
import { ProductAccordion } from "@/components/store/product-tabs"
import { ReviewsSection } from "@/components/store/reviews-section"
import { ProductCard } from "@/components/store/product-card"
import ProductUsesGallery from "./product-uses-gallery"
import { SingleBanner } from "./single-banner"
import { StickyBuyBar } from "./sticky-buy-bar"
import Image from "next/image"
import { FloatingVideo } from "./floating-video"
import Link from "next/link"
import { Headset, RotateCcw, ShieldCheck, TruckElectric } from "lucide-react"
import { LinkedProducts } from "./linked-products"

export function ProductDetail({
  product,
  reviews = [],
  rating = 0,
  related = [],
  video = null, // 👈 new prop
}) {
  const BackendUrl =
    process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || ""
  const firstCategory = product.categoryIds?.[0]

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(firstCategory
      ? [
          {
            label: firstCategory.name,
            href: `/products?category=${firstCategory.slug}`,
          },
        ]
      : []),
    { label: product.name },
  ]

  // Resolve absolute video URL (local /uploads or external https)
  const videoSrc = video?.videoUrl
    ? video.videoUrl.startsWith("http")
      ? video.videoUrl
      : `${BackendUrl}${video.videoUrl}`
    : null

  // Product images for the gallery
  const galleryImages = [
    product.image,
    ...(product.multiImage || []),
  ].filter(Boolean)


  // console.log(product)

  return (
    <div className="bg-[var(--bg-section)]">
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-6">
        <ProductBreadcrumbs items={breadcrumbs} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mt-6">
          <ProductGallery
            images={galleryImages}
            name={product.name}
           
          />

          <div className="flex flex-col gap-6">
            <ProductInfo
              product={product}
              rating={rating}
              reviewCount={reviews.length}
            />
            
                   {/* 👇 Linked products (variants / related items) */}
        {product.linkProductIds?.length > 0 && (
          <LinkedProducts
            items={product.linkProductIds}
            backendUrl={BackendUrl}
          />
        )}


            <ProductActions product={product} />

            {/* <razorpay-trusted-business
              key={process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID}
              dark-mode="true"
              hide_attributes="age, transaction_history, return_policy"
            /> */}



            <div className="flex justify-between gap-4 p-3 bg-white rounded-lg shadow border-2 border-red-600">
              <div className="flex flex-col items-center justify-center">
                <TruckElectric className="w-7 md:w-10 h-13 text-red-600" />
                <p className="text-xs md:text-md text-center">Free Shipping</p>
              </div>
              <div className="flex flex-col items-center justify-center">
                <RotateCcw className="w-7 md:w-10 h-13 text-red-600" />
                <p className="text-xs md:text-md text-center">Easy Return</p>
              </div>
              <div className="flex flex-col items-center justify-center">
                <ShieldCheck className="w-7 md:w-10 h-13 text-red-600" />
                <p className="text-xs md:text-md text-center">Secure Payment</p>
              </div>
              <div className="flex flex-col items-center justify-center">
                <Headset className="w-7 md:w-10 h-13 text-red-600" />
                <p className="text-xs md:text-md text-center">24/7 Support</p>
              </div>
            </div>

            {(product.amazonLink || product.flipkartLink || product.meeshoLink) && (
              <div>
              <h3 className="text-lg font-semibold">Also Buy On</h3>
            </div>
            )}
            

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full items-center justify-start">
              {product.amazonLink && (
                <div className="p-3 bg-white rounded-lg shadow-lg border-2 border-red-400">
                  <Link
                    target="_blank"
                    href={product.amazonLink}
                    rel="noopener noreferrer"
                  >
                    <Image src="/amazon.webp" alt="Amazon" width={240} height={24} />
                  </Link>
                </div>
              )}
              {product.flipkartLink && (
                <div className="p-3 bg-white rounded-lg shadow-lg border-2 border-red-400">
                  <Link
                    target="_blank"
                    href={product.flipkartLink}
                    rel="noopener noreferrer"
                  >
                    <Image src="/flipkart.webp" alt="Flipkart" width={240} height={24} />
                  </Link>
                </div>
              )}
              {product.meeshoLink && (
                <div className="p-3 bg-white rounded-lg shadow-lg border-2 border-red-400">
                  <Link
                    target="_blank"
                    href={product.meeshoLink}
                    rel="noopener noreferrer"
                  >
                    <Image src="/meesho.webp" alt="Meesho" width={240} height={24} />
                  </Link>
                </div>
              )}
            </div>

            <ProductAccordion product={product} />
          </div>
        </div>

     

        <ProductUsesGallery images={galleryImages} />

        {reviews.length > 0 && <ReviewsSection items={reviews} />}

        <SingleBanner
          bannerUrl="/banner/7.png"
          href="/products?category=Electronics"
          alt="Shop New Season Arrivals"
          priority
        />

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold tracking-tight mb-6">
              You may also like
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}

        <StickyBuyBar product={product} />

        {/* FloatingVideo: only show when the product has a real video */}
        {videoSrc && <FloatingVideo src={videoSrc} poster={product.image} />}
      </div>
    </div>
  )
}