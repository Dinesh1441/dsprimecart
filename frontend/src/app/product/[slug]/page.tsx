import { Suspense } from "react"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import {
  getProductBySlug,
  getRelatedProducts,
  getProducts,
  getProductVideo,
} from "@/lib/products"
import { getReviewsByProduct } from "@/lib/reviews"
import { ProductDetail } from "@/components/store/product-detail"

interface PageProps {
  params: Promise<{ slug: string }>
}

// export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
//   const { slug } = await params
//   const product = await getProductBySlug(slug)
//   if (!product) return { title: "Product not found" }

//   return {
//     title: product.name,
//     description: product.description,
//     openGraph: {
//       title: product.name,
//       description: product.description,
//       images: [{ url: product.image }],
//     },
//   }
// }


export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: "Product not found" }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dsprimecart.vercel.app"
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  const imageUrl = product.image?.startsWith("http")
    ? product.image
    : `${backendUrl}${product.image || ""}`

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      url: `${siteUrl}/products/${slug}`,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description,
      images: [imageUrl],
    },
  }
}


// ── Inner component (reads params INSIDE Suspense) ────────────
async function ProductContent({ params }: PageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const reviews = getReviewsByProduct(product._id)
  const rating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0

  // Fetch related products + this product's video in parallel
  const [related, video] = await Promise.all([
    getProducts(10, 1),
    getProductVideo(product._id),
  ])

  return (
    <ProductDetail
      product={product}
      reviews={reviews}
      rating={rating}
      related={related}
      video={video} // 👈 pass the video
    />
  )
}

function ProductSkeleton() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-6">
      <div className="h-4 w-64 rounded bg-slate-100 mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        <div className="aspect-square w-full rounded-xl bg-slate-100" />
        <div className="flex flex-col gap-4">
          <div className="h-6 w-24 rounded bg-slate-100" />
          <div className="h-9 w-3/4 rounded bg-slate-100" />
          <div className="h-8 w-32 rounded bg-slate-100" />
          <div className="h-24 w-full rounded bg-slate-100" />
          <div className="h-11 w-full rounded bg-slate-100" />
        </div>
      </div>
    </div>
  )
}

// ── Page: Suspense + child ───────────────────────────────
export default function ProductPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  )
}