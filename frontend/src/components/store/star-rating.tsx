import { Star } from "lucide-react"

interface StarRatingProps {
  /** 0–5, can be fractional (e.g. 4.3) */
  rating: number
  /** Pixel size of each star */
  size?: number
  className?: string
}

export function StarRating({ rating, size = 16, className = "" }: StarRatingProps) {
  return (
    <div className={`flex  items-center gap-0.5 ${className}`} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        // fill percentage for this star (0, 50, 100)
        const fill = Math.max(0, Math.min(1, rating - (star - 1))) * 100
        return (
          <span
            key={star}
            className="relative inline-block"
            style={{ width: size, height: size }}
            aria-hidden="true"
          >
            {/* empty star background */}
            <Star
              className="absolute inset-0 text-slate-300"
              style={{ width: size, height: size }}
              strokeWidth={1.5}
            />
            {/* filled portion */}
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill}%` }}
            >
              <Star
                className="text-amber-400 fill-amber-400"
                style={{ width: size, height: size, minWidth: size }}
                strokeWidth={1.5}
              />
            </span>
          </span>
        )
      })}
    </div>
  )
}