

import Link from "next/link"
import { getCategories } from "@/lib/categories"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

export async function MegaMenu() {
  const categories = await getCategories();


  return (
    <NavigationMenu className="hidden md:flex justify-center flex-1 ">
      <NavigationMenuList className="flex gap-2">

        <NavigationMenuList

            key='all-products'
            render={<Link href={`/products/`} />}
            className="text-white hover:text-red-500"
          >
            All Products
          </NavigationMenuList>

        {categories.map((category) => (
          <NavigationMenuItem className="text-white" key={category.name}>
            <NavigationMenuTrigger className='capitalize'>{category.name}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid grid-cols-2 gap-2 p-4 w-[400px]">
                {category.subcategories.map((sub) => (
             
                  <NavigationMenuLink
                    key={sub.name}
                    render={<Link href={`/products/${category.slug}/${sub.slug}`} />}
                    className="block rounded-md p-2 text-sm hover:bg-slate-100"
                  >
                    {sub.name}
                  </NavigationMenuLink>
))}
                <div className="col-span-2 border-t pt-2 mt-2">
                  <NavigationMenuLink
                    render={<Link href={`/products/${category.slug}`} />}
                    className="block rounded-md p-2 text-sm font-semibold text-red-600 hover:bg-slate-100"
                  >
                    View all {category.name} →
                  </NavigationMenuLink>
                </div>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}