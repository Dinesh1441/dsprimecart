import Link from "next/link"
import { getCategories } from "@/lib/categories"
import Image from "next/image"


export async function CategorySection() {
  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  const categories = await getCategories();
  // console.log(categories)
  return (
    <section className="">
      <div className=" container mx-auto px-4 md:px-8 py-16 max-w-7xl">
      <div className="mb-8 text-center">
        <h2 className="tect-xl md:text-3xl font-bold tracking-tight ">Shop by Category</h2>
        <p className="text-xs md:text-sm text-muted-foreground mt-1">
          Find exactly what you're looking for.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-6 md:gap-8">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/products/${category.slug}`}
            className="group flex flex-col items-center gap-3"
          >
            <div
              className={``}
            >
              <Image src={`${BackendUrl}${category.image}` || "/product.webp"} alt={category.name} width={120} height={48} className="shadow-lg  w-full h-full rounded-full aspect-square"  />
            </div>
            <span className="text-sm md:text-md font-medium text-center leading-tight group-hover:text-red-600 transition-colors">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
      </div>
    </section>
  )
}