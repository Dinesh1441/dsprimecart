import { reviews } from "@/lib/reviews"
import { getAverageRating, getRatingDistribution } from "@/lib/reviews"
import type { Review } from "@/types"
import { StarRating } from "@/components/store/star-rating"
import { Badge } from "@/components/ui/badge"

function ReviewCard({ review }: { review: Review }) {
  const date = new Date(review.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <StarRating rating={review.rating} />
        <span className="text-xs text-muted-foreground">{date}</span>
      </div>
      <h4 className="font-medium leading-tight">{review.title}</h4>
      <p className="text-sm text-muted-foreground line-clamp-4">{review.body}</p>
      <div className="mt-auto flex items-center gap-2 pt-2">
        <span className="text-sm font-medium">{review.author}</span>
        {review.verified && (
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
            Verified
          </Badge>
        )}
      </div>
    </div>
  )
}

export function ReviewsSection() {
  const average = getAverageRating(reviews)
  const distribution = getRatingDistribution(reviews)
  const total = reviews.length

  return (
    <section className="">
      <div className="max-w-7xl container mx-auto px-4 md:px-8 py-16">
      <div className="mb-8">
        <h2 className="text-xl md:text-3xl font-bold tracking-tight">Customer Reviews</h2>
        <p className="text-sm  md:text-base text-muted-foreground mt-1">
          What people are saying about our products.
        </p>
      </div>

      {/* Summary block */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10 items-center">
        {/* Average */}
        <div className="flex flex-col items-center md:items-start gap-2">
          <span className="text-5xl font-bold">{average.toFixed(1)}</span>
          <StarRating rating={average} size={20} />
          <span className="text-sm text-muted-foreground">
            Based on {total} review{total !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Distribution bars */}
        <div className="md:col-span-2 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star as 1 | 2 | 3 | 4 | 5]
            const pct = total > 0 ? (count / total) * 100 : 0
            return (
              <div key={star} className="flex items-center gap-3 text-sm">
                <span className="w-8 text-right text-muted-foreground">{star}★</span>
                <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-muted-foreground">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
      </div>
    </section>
  )
}