import type { Review } from "@/types"
import { StarRating } from "@/components/store/star-rating"

interface TestimonialCardProps {
  review: Review
}

export function TestimonialCard({ review }: TestimonialCardProps) {
  const initials = review.author
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const date = new Date(review.createdAt).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })

  return (
    <figure className="flex h-full flex-col gap-4 rounded-xl border bg-white p-6 shadow-sm">
      {/* Quote mark */}
      <div className="text-4xl leading-none text-slate-200 select-none" aria-hidden>
        &ldquo;
      </div>

      <StarRating rating={review.rating} />

      <blockquote className="flex-1">
        <p className="font-medium leading-tight mb-2">{review.title}</p>
        <p className="text-sm text-muted-foreground line-clamp-5">{review.body}</p>
      </blockquote>

      <figcaption className="flex items-center gap-3 pt-2 border-t">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white text-sm font-semibold">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-medium truncate">{review.author}</div>
          <div className="text-xs text-muted-foreground">{date}</div>
        </div>
      </figcaption>
    </figure>
  )
}