"use client"

import { useEffect, useRef, useState } from "react"
import { Plus, ShoppingCart, Volume2, VolumeX, X } from "lucide-react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { AddToCartButton } from "./add-to-cart"

/* ── types ─────────────────────────────────────────────── */
interface ProductVideo {
  id: string
  productId: string
  title: string
  price: number
  src: string
  poster?: string
}

interface SlidesPerView {
  base: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
}

interface VideoSliderProps {
  slidesPerView?: SlidesPerView
  title?: string
  subtitle?: string
  limit?: number
}

/* ── responsive basis map ──────────────────────────────── */
const basisMap: Record<number, string> = {
  1: "basis-full",
  2: "basis-1/2",
  3: "basis-1/3",
  4: "basis-1/4",
  5: "basis-1/5",
  6: "basis-1/6",
}

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || ""
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

function resolveMedia(url?: string) {
  if (!url) return ""
  return url.startsWith("http") ? url : `${BACKEND_URL}${url}`
}

/* ── VideoCard ─────────────────────────────────────────── */
function VideoCard({
  video,
  onZoom,
}: {
  video: ProductVideo
  onZoom: (video: ProductVideo) => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [loaded, setLoaded] = useState(false)

  function toggleMute(e: React.MouseEvent) {
    e.stopPropagation()
    const el = videoRef.current
    if (!el) return
    el.muted = !el.muted
    setMuted(el.muted)
  }

  return (
    <div className="group relative overflow-hidden rounded-md md:rounded-xl bg-black">
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-slate-800" />
      )}
      <video
        ref={videoRef}
        src={video.src}
        poster={video.poster}
        muted
        autoPlay
        loop
        playsInline
        preload="metadata"
        onLoadedData={() => setLoaded(true)}
        className="aspect-[9/16] h-full w-full cursor-zoom-in object-cover opacity-0 transition-opacity duration-500 data-[loaded=true]:opacity-100"
        data-loaded={loaded}
        onClick={() => onZoom(video)}
      />

      <button
        onClick={toggleMute}
        aria-label={muted ? "Unmute video" : "Mute video"}
        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
        <div className="flex-col md:flex flex-row items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium leading-tight text-white">
              {video.title}
            </h3>
            <p className="text-sm text-white/80">₹{video.price.toFixed(2)}</p>
          </div>
          <AddToCartButton product={video.product}/>
        </div>
      </div>
    </div>
  )
}

/* ── ZoomModal ─────────────────────────────────────────── */
function ZoomModal({
  video,
  onClose,
}: {
  video: ProductVideo
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${video.title} video`}
    >
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>

      <div
        className="flex max-h-full flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <video
          src={video.src}
          poster={video.poster}
          controls
          autoPlay
          playsInline
          className="h-auto max-h-[80vh] max-w-fit rounded-lg border-2 border-white"
        />
        <div className="mt-4 flex items-center justify-between gap-3 text-white">
          <h3 className="text-lg font-medium">{video.title}</h3>
         <AddToCartButton product={video.product}/>
        </div>
      </div>
    </div>
  )
}

/* ── Skeleton ──────────────────────────────────────────── */
function CardSkeleton() {
  return (
    <div className="aspect-[9/16] w-full animate-pulse rounded-xl bg-slate-200" />
  )
}

/* ── VideoSlider ───────────────────────────────────────── */
export function VideoSlider({
  slidesPerView = { base: 2, sm: 2, md: 3, lg: 4 },
  title = "See It in Motion",
  subtitle = "Watch products in action. Click any video to zoom.",
  limit = 5,
}: VideoSliderProps) {
  const [videos, setVideos] = useState<ProductVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [zoomed, setZoomed] = useState<ProductVideo | null>(null)

  const itemClasses = [
    basisMap[slidesPerView.base],
    slidesPerView.sm && `sm:${basisMap[slidesPerView.sm]}`,
    slidesPerView.md && `md:${basisMap[slidesPerView.md]}`,
    slidesPerView.lg && `lg:${basisMap[slidesPerView.lg]}`,
    slidesPerView.xl && `xl:${basisMap[slidesPerView.xl]}`,
  ]
    .filter(Boolean)
    .join(" ")

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError("")
      try {
        const res = await fetch(
          `${API_URL}/product-videos?page=1&limit=${limit}`,
          { cache: "no-store" }
        )
        if (!res.ok) throw new Error("Failed to fetch videos")
        const json = await res.json()
   
        if (cancelled) return

        const list = json.videos ?? []
        
        const mapped: ProductVideo[] = list
          .filter((v: any) => v?.videoUrl)
          .map((v: any) => {
            const p = v.productId
            const isObj = p && typeof p === "object"
            return {
              id: v._id,
              productId: isObj ? p._id : p,
              title: isObj ? p.name : "Product",
              price: isObj ? p.price ?? 0 : 0,
              src: resolveMedia(v.videoUrl),
              product : p,
              poster: isObj && p.image ? resolveMedia(p.image) : undefined,
            }
          })

        setVideos(mapped)


      } catch (err: any) {
        if (!cancelled) setError(err.message || "Could not load videos")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [limit])

  if (!loading && !error && videos.length === 0) return null

  return (
    <section className="">
      <div className="container mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-xl md:text-3xl font-bold tracking-tight">{title}</h2>
            <p className="mt-1 text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: limit }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <p className="py-8 text-center text-sm text-red-600">{error}</p>
        ) : (
          <Carousel opts={{ align: "start", loop: false }} className="w-full">
            <CarouselContent className="-ml-4">
              {videos.map((video) => (
                <CarouselItem key={video.id} className={`pl-4 ${itemClasses}`}>
                  <VideoCard video={video} onZoom={setZoomed} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-4 hidden md:flex" />
            <CarouselNext className="-right-4 hidden md:flex" />
          </Carousel>
        )}

        {zoomed && (
          <ZoomModal video={zoomed} onClose={() => setZoomed(null)} />
        )}
      </div>
    </section>
  )
}