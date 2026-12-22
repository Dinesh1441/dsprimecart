"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, Suspense } from "react"
import {
  User,
  Package,
  MapPin,
  Gift,
  LogOut,
  Loader2,
} from "lucide-react"
import { useCustomerAuth } from "@/lib/customer-auth-context"

const NAV = [
  { href: "/profile", label: "Overview", icon: User, exact: true },
  { href: "/profile/orders", label: "My Orders", icon: Package },
  // { href: "/profile/addresses", label: "Addresses", icon: MapPin },
  { href: "/profile/referrals", label: "Creators", icon: Gift },
]

// Inner component: only this calls usePathname()
function ProfileNav({ onLogout }) {
  const pathname = usePathname()

  const isActive = (href, exact) =>
    exact ? pathname === href : pathname.startsWith(href)

  return (
    <>
      {/* Mobile: horizontal scrollable nav */}
      <nav className="md:hidden -mx-4 mb-5 overflow-x-auto px-4">
        <div className="flex min-w-max gap-2 pb-1">
          {NAV.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                isActive(href, exact)
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Link>
          ))}
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </nav>

      {/* Desktop: sidebar */}
      <aside className="hidden md:block h-fit rounded-xl border bg-white p-3 shadow-sm">
        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(href, exact)
                  ? "bg-red-50 text-red-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
          <button
            onClick={onLogout}
            className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>
      </aside>
    </>
  )
}

export default function ProfileLayout({ children }) {
  const router = useRouter()
  const { isLoggedIn, loading, logout } = useCustomerAuth()

  useEffect(() => {
    if (!loading && !isLoggedIn) router.replace("/")
  }, [loading, isLoggedIn, router])

  if (loading || !isLoggedIn) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    )
  }

  const handleLogout = async () => {
    await logout()
    router.replace("/")
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-8 min-h-screen">
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        {/* Only the nav that calls usePathname is wrapped in Suspense */}
        <Suspense fallback={<div className="hidden md:block h-10" />}>
          <ProfileNav onLogout={handleLogout} />
        </Suspense>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}