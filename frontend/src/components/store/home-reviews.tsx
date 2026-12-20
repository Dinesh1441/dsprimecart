import Link from "next/link"
import { reviews, getAverageRating } from "@/lib/reviews"
import { TestimonialCard } from "@/components/store/testimonial-card"
import { StarRating } from "@/components/store/star-rating"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

export function HomeReviews() {
  const average = getAverageRating(reviews)
  const featured = reviews.slice(0, 6)

  return (
    <section  className=" py-16 bg-[var(--bg-section)]">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        {/* Heading + overall rating */}
        <div className="flex flex-col items-center text-center mb-10 gap-3">
          <h2 className="md:text-3xl text-xl font-bold tracking-tight">
            Loved by Our Customers
          </h2>
          <div className=" flex-col  md:flex items-center gap-2">
            <StarRating rating={average} size={20} />
            <span className=" text-sm text-muted-foreground">
              {average.toFixed(1)} average from {reviews.length} reviews
            </span>
          </div>
        </div>

        {/* Slider of testimonial cards */}
        <Carousel opts={{ align: "start", loop: true }} className="w-full">
          <CarouselContent className="-ml-4">
            {featured.map((review) => (
              <CarouselItem
                key={review.id}
                className="pl-4 basis-full sm:basis-1/2 lg:basis-1/3"
              >
                <TestimonialCard review={review} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-4" />
          <CarouselNext className="hidden md:flex -right-4" />
        </Carousel>

        {/* CTA */}
        <div className="mt-10 text-center">
          <button>Read all reviews →</button>
        </div>
      </div>
    </section>
  )
}