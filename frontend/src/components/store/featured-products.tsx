"use client"

import Link from "next/link"
import { ProductCard } from "@/components/store/product-card"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"



export function FeaturedProducts(props: { products : any, title?: string, className? :string }) {
  const { products, title, className } = props

  return (
    <section className={`${className} `}>
      <div className="max-w-7xl mx-auto container mx-auto px-4 md:px-8 py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-xl md:text-3xl font-bold tracking-tight">{title}</h2>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Hand-picked items from our catalog.
          </p>
        </div>
        <Button
          variant="ghost"
          render={<Link href="/products">View All →</Link>}
        />
      </div>

      <Carousel
        opts={{
          align: "start",
          loop: false,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {products?.map((product) => (
            <CarouselItem
              key={product._id}
              className="pl-4 basis-1/2 sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/4"
            >
              <ProductCard product={product} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex -left-4" />
        <CarouselNext className="hidden md:flex -right-4" />
      </Carousel>
      </div>
    </section>
  )
}