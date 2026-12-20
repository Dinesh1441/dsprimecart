import Image from "next/image"
import Link from "next/link"

interface SingleBannerProps {
  /** Image path in /public, e.g. "/banner1.png" */
  bannerUrl: string
  /** Where the banner links to, e.g. "/products?category=Electronics" */
  href: string
  /** Accessible alt text / link label */
  alt: string
  /** Optional: set true if this banner is above the fold (fixes LCP warning) */
  priority?: boolean
  /** Optional Tailwind height classes, defaults to responsive heights */
  heightClass?: string
}

export function SingleBanner({
  bannerUrl,
  href,
  alt,
  priority = false,
  heightClass = "",
}: SingleBannerProps) {
  return (
    <section className=" ">
      <div className="max-w-7xl mx-auto container px-4 md:px-8 py-4 md:py-16 ">
     
      <Link
        href={href}
        aria-label={alt}
        className="block group relative overflow-hidden rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300"
      >
        <div className={`relative w-full  h-full `}>
          <Image
            src={bannerUrl}
            alt={alt}
            
            priority={priority}
            
            width={1920}
            height={500}
            className=" w-full h-full transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </Link>
       </div>
    </section>
  )
}