"use client"

import { createContext, useContext, useEffect, useState } from "react"

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

const CustomerAuthContext = createContext(null)

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const res = await fetch(`${apiUrl}/customers/me`, {
          credentials: "include",
          cache: "no-store",
        })
        if (!res.ok) {
          if (!cancelled) setCustomer(null)
          return
        }
        const json = await res.json()
        if (!cancelled) setCustomer(json.customer ?? null)
      } catch {
        if (!cancelled) setCustomer(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  async function login({ email, password }) {
    const res = await fetch(`${apiUrl}/customers/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    })
    const json = await res.json()
    if (json.success) setCustomer(json.customer)
    return json
  }

  async function register(payload) {
    const res = await fetch(`${apiUrl}/customers/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.success) setCustomer(json.customer)
    return json
  }

  async function logout() {
    try {
      await fetch(`${apiUrl}/customers/logout`, {
        method: "POST",
        credentials: "include",
      })
    } catch {
      // ignore
    }
    setCustomer(null)
  }

  async function refresh() {
    const res = await fetch(`${apiUrl}/customers/me`, {
      credentials: "include",
      cache: "no-store",
    })
    if (!res.ok) {
      setCustomer(null)
      return null
    }
    const json = await res.json()
    setCustomer(json.customer ?? null)
    return json.customer ?? null
  }

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isLoggedIn: !!customer,
        loading,
        login,
        register,
        logout,
        refresh,
        setCustomer,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  )
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext)
  if (!ctx) {
    throw new Error("useCustomerAuth must be used inside <CustomerAuthProvider>")
  }
  return ctx
}