import Link from "next/link"
import { Heart, ShoppingCart, User } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SearchBar } from "@/components/store/search-bar"
import { MegaMenu } from "@/components/store/mega-menu"
import { MobileMenu } from "@/components/store/mobile-menu"
import { CartButton } from "@/components/store/cart-button"


import Image from "next/image"


import { Suspense } from "react";
import { WishlistButton } from "./wishlist-button"
import { HeaderUserButton } from "./header-user-button"
 

export function Header() {
  

  return (
    <header className="sticky top-0 z-50 bg-white border-b">
      {/* Top row: logo, search, icons */}
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center gap-4 h-16">
          <MobileMenu />
          <Link href="/" className="text-xl font-bold tracking-tight shrink-0 ">
           <Image
              src="/logo.png"
              alt="Logo"
              width={210}
              height={40}
              sizes="(min-width: 768px) 210px, 100vw"
              className="md:w-[210px] md:h-[40px] w-[130px]"
            />
          </Link>
          <div className="hidden md:flex flex-1 justify-center">
            <SearchBar />
          </div>
          <div className="flex items-center md:gap-5  ml-auto min-w-[10%] justify-end">
         
              
          
                <HeaderUserButton />

                 <WishlistButton />
                  <CartButton />
           
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button  aria-label="Account" > </button>
                }
              >
                <User className="h-10 w-10" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  render={<Link href="/account">My Account</Link>}
                />
                <DropdownMenuItem
                  render={<Link href="/account/orders">Orders</Link>}
                />
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  render={<Link href="/login">Sign In</Link>}
                />
                <DropdownMenuItem
                  render={<Link href="/register">Create Account</Link>}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {/* Mobile search */}
        <div className="md:hidden pb-3">
          <SearchBar />
        </div>
      </div>

      {/* Bottom row: mega menu */}
      <div className="border-t hidden md:block bg-[var(--bg-secondary)]">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-center h-12">
            <Suspense fallback={<div>Loading menu...</div>}>
            <MegaMenu />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  )
}