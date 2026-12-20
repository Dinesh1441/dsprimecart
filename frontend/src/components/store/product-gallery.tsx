
"use client"

import Image from "next/image"
import { useState } from "react"
import { Swiper, SwiperSlide } from "swiper/react"
import { Autoplay, Thumbs } from "swiper/modules"

import "swiper/css"
import "swiper/css/thumbs"

export function ProductGallery({ images = [], name = "" }) {
  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  const gallery =
    images.length > 0
      ? images.map((src) =>
          src.startsWith("http")
            ? src
            : `${BackendUrl}${src}`
        )
      : ["/product.webp"]

  const [thumbsSwiper, setThumbsSwiper] = useState(null)

  return (
    <div className="relative">
      <div className="flex flex-col-reverse md:flex-row gap-3 md:sticky md:top-[130px]">

        {/* Thumbnail gallery */}
        <div className="md:w-16 w-full shrink-0 sm:w-20">
          <Swiper
            onSwiper={(swiper) => {
              if (!swiper.destroyed) {
                setThumbsSwiper(swiper)
              }
            }}
            onBeforeDestroy={() => setThumbsSwiper(null)}
            slidesPerView={Math.min(5, gallery.length)}
            spaceBetween={8}
            watchSlidesProgress
            modules={[Thumbs]}
            breakpoints={{
              0: {
                slidesPerView: 4,
                spaceBetween: 10,
                direction: "horizontal",
              },
              480: {
                slidesPerView: 4,
                spaceBetween: 20,
                direction: "horizontal",
              },
              640: {
                slidesPerView: 5,
                spaceBetween: 20,
                direction: "vertical",
              },
              768: {
                slidesPerView: 6,
                direction: "vertical",
              },
            }}
            className="md:h-[500px]"
          >
            {gallery.map((src, i) => (
              <SwiperSlide key={`${src}-${i}`} className="cursor-pointer">
                <div className="relative border-red-500 border-2 shadow-md aspect-square w-full overflow-hidden rounded-lg">
                  <Image
                    src={src}
                    alt={`${name} thumbnail ${i + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Main product gallery */}
        <div className="min-w-0 flex-1">
          <Swiper
            key={gallery.join("|")}
            thumbs={{
              swiper:
                thumbsSwiper && !thumbsSwiper.destroyed
                  ? thumbsSwiper
                  : null,
            }}
            modules={[Autoplay, Thumbs]}
            autoplay={
              gallery.length > 1
                ? {
                    delay: 3000,
                    disableOnInteraction: false,
                  }
                : false
            }
            loop={gallery.length > 1}
            className="aspect-square w-full shadow-md border-2 rounded-xl bg-slate-50"
          >
            {gallery.map((src, i) => (
              <SwiperSlide key={`${src}-${i}`}>
                <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                  <Image
                    src={src}
                    alt={`${name} image ${i + 1}`}
                    fill
                    priority={i === 0}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-contain"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

      </div>
    </div>
  )
}
