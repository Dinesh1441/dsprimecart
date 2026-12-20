"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { banners } from "@/lib/banners"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Image from "next/image"
import Autoplay from "embla-carousel-autoplay"

export function BannerSlider() {
  return (
    <section className=" mx-auto ">
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: 5000,
            stopOnInteraction: true,
          }),
        ]}
        className="w-full"
      >
        <CarouselContent>
          {banners.map((banner) => (
            <CarouselItem key={banner.id}>
              <Link
                href={banner.href}
                className="block group relative overflow-hidden "
                aria-label={`${banner.title} — ${banner.cta}`}
              >
                <Image 
                  src={banner.image!}
                  alt={banner.title}
                    width={1200}
                    height={400}
                    className="w-full h-auto"
                />
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex !left-5" />
        <CarouselNext className="hidden md:flex !right-5" />
      </Carousel>
    </section>
  )
}