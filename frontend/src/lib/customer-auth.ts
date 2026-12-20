"use client"

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

const opts = (body?) => ({
  method: body ? "POST" : "GET",
  headers: body ? { "Content-Type": "application/json" } : undefined,
  credentials: "include", // 👈 required for cookies
  body: body ? JSON.stringify(body) : undefined,
})

export async function customerRegister(payload) {
  const res = await fetch(`${apiUrl}/customers/register`, opts(payload))
  return res.json()
}

export async function customerLogin({ email, password }) {
  const res = await fetch(`${apiUrl}/customers/login`, opts({ email, password }))
  return res.json()
}

export async function customerLogout() {
  const res = await fetch(`${apiUrl}/customers/logout`, opts())
  return res.json()
}

export async function fetchMe() {
  const res = await fetch(`${apiUrl}/customers/me`, {
    credentials: "include",
    cache: "no-store",
  })
  if (!res.ok) return null
  const json = await res.json()
  return json.customer ?? null
}