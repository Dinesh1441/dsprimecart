"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"

export function ReferralCapture() {
  const params = useSearchParams()

  useEffect(() => {
    const ref = params.get("ref")
    if (!ref) return

    // Optional but recommended: Check if a cookie already exists so we don't overwrite it
    const hasRefCookie = document.cookie.split('; ').some(row => row.startsWith('ref_code='))
    if (hasRefCookie) return

    // Add 'secure' if in production (requires HTTPS)
    const secure = process.env.NODE_ENV === "production" ? "; secure" : ""

    document.cookie = `ref_code=${encodeURIComponent(ref)}; path=/; max-age=${
      60 * 60 * 24 * 30
    }; samesite=lax${secure}`
    
  }, [params])

  return null
}