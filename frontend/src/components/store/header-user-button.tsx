// src/components/store/header-user-button.tsx
"use client"
import { useRouter } from "next/navigation"
import { useCustomerAuth } from "@/lib/customer-auth-context"
import { User } from "lucide-react"
import { QuickCheckoutModal } from "../checkout/QuickCheckoutModal"
import { useState } from "react"

export function HeaderUserButton() {
  const router = useRouter()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  
  const { customer, isLoggedIn, loading } = useCustomerAuth()

  if (loading) return <div className="h-9 w-9 animate-pulse rounded-full bg-slate-100" />

  return (
    <>
    <button
      onClick={() => setCheckoutOpen(true)}
      aria-label={isLoggedIn ? "My profile" : "Login"}
      className="relative flex h-4 w-4 md:w-5 md:h-5 items-center justify-center rounded-full  hover:bg-slate-50"
    >
      <User className="h-4 w-4 md:w-5 md:h-5" />
      {isLoggedIn && (
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-green-500" />
      )}
    </button>

    <QuickCheckoutModal
      isOpen={checkoutOpen}
      redirect="profile"
      onClose={() => setCheckoutOpen(false)}
    />
    </>
  )
}