import Link from "next/link"
import { Star, ArrowRight, ShieldCheck } from "lucide-react"
import { marketplaces } from "@/lib/marketplaces"

export function MarketplaceSection() {
  return (
    <section className="">
      <div className="max-w-7xl container mx-auto px-4 md:px-8 py-16">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-medium mb-3">
          <ShieldCheck className="h-3.5 w-3.5" />
          Trusted across marketplaces
        </div>
        <h2 className="text-xl md:text-3xl font-bold tracking-tight">
          Also Available On
        </h2>
        <p className="text-sm md:text-base text-muted-foreground mt-1">
          Shop our products on the platforms you already love.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {marketplaces.map((store) => (
          <Link
            key={store.id}
            href={store.href}
            className="group relative flex flex-col rounded md:rounded-lg border bg-white p-2 md:p-5 transition-all hover:shadow-md hover:-translate-y-0.5 border-2 border-red-400"
          >
            {/* Logo tile */}
            <div
              className={`mb-4 flex w-fit px-3 py-3 border border-gray-600 items-center justify-start rounded md:rounded-lg  text-white font-bold text-xl shadow-md`}
            >
              {store.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={store.logo}
                  alt={store.name}
                  className="w-[100]"
                />
              ) : (
                store.name.charAt(0)
              )}
            </div>

            <h3 className="font-semibold leading-tight">{store.name}</h3>
            <p className="text-xs text-muted-foreground mb-3">{store.tagline}</p>

            <div className="mt-auto flex items-center justify-between">
              <div className="flex items-center gap-1 text-sm">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="font-medium">{store.rating}</span>
                <span className="text-muted-foreground text-xs">
                  ({store.reviews})
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
      </div>
    </section>
  )
}