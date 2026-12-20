import Link from "next/link"
import Image from "next/image"

interface BannerItem {
  bannerUrl: string
  href: string
  alt: string
  priority?: boolean
  heightClass?: string
}

interface BannerSectionProps {
  /** First banner — usually the full-width hero */
  primary: BannerItem
  /** Second banner — smaller, sits below or beside */
  secondary: BannerItem
  /** "stack" (default) = vertical, "split" = side-by-side on md+ */
  layout?: "stack" | "split"
  className? : string
}

function BannerCard({
  bannerUrl,
  href,
  alt,
  priority = false,
  heightClass = "h-[220px] sm:h-[320px] md:h-[420px]",
}: BannerItem) {
  return (
    <Link
      href={href}
      aria-label={alt}
      className="block group relative overflow-hidden shadow border-2 border-white rounded-xl "
    >
      <div className={`w-full]`}>
        <Image
          src={bannerUrl}
          alt={alt}
          width={1900}
          height={1000}
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
          className="w-full transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    </Link>
  )
}

export function BannerSection({
  primary,
  secondary,
  layout = "stack",
  className
}: BannerSectionProps) {
  if (layout === "split") {
    return (
      <section className={`${className}`}>
        <div className="max-w-7xl container mx-auto px-4 md:px-8 py-16">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <BannerCard
            {...primary}
            heightClass={primary.heightClass ?? "h-[220px] md:h-[380px]"}
          />
          <BannerCard
            {...secondary}
            heightClass={secondary.heightClass ?? "h-[220px] md:h-[380px]"}
          />
        </div>
        </div>
      </section>
    )
  }

  // stack
  return (
    <section className="">
      <div className="container mx-auto px-4 md:px-8 pt-6 flex flex-col gap-4 md:gap-6 max-w-7xl">

      
      <BannerCard {...primary} />
      <BannerCard
        {...secondary}
        heightClass={secondary.heightClass ?? "h-[180px] sm:h-[240px] md:h-[300px]"}
      />
      </div>
    </section>
  )
}