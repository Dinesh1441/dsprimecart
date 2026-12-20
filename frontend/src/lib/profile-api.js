// src/lib/profile-api.js
const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

async function jsonFetch(path, options = {}) {
  const res = await fetch(`${apiUrl}${path}`, {
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`)
  }
  return data
}

/* ── Profile ── */
export const getMe = () => jsonFetch("/customers/me")
export const updateMe = (payload) =>
  jsonFetch("/customers/me", {
    method: "PUT",
    body: JSON.stringify(payload),
  })

/* ── Addresses ── */
export const getAddresses = () => jsonFetch("/customers/addresses")
export const addAddress = (payload) =>
  jsonFetch("/customers/addresses", {
    method: "POST",
    body: JSON.stringify(payload),
  })
export const updateAddress = (id, payload) =>
  jsonFetch(`/customers/addresses/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })
export const deleteAddress = (id) =>
  jsonFetch(`/customers/addresses/${id}`, { method: "DELETE" })



/* ── Orders ── */
export const getMyOrders = () => jsonFetch("/customers/orders")
export const getOrder = (id) => jsonFetch(`/orders/${id}`)

/* ── Reels ── */
export const getReels = (page = 1, limit = 10) =>
  jsonFetch(`/reels?page=${page}&limit=${limit}`)

export const addReel = (reel) =>
  jsonFetch("/reels", {
    method: "POST",
    body: JSON.stringify({ reel }),
  })

export const deleteReel = (id) =>
  jsonFetch(`/reels/${id}`, { method: "DELETE" })

/* ── Payout & Earnings ── */
export const getPayoutMethod = () =>
  jsonFetch("/customers/payout-method")

export const updatePayoutMethod = (payload) =>
  jsonFetch("/customers/payout-method", {
    method: "PUT",
    body: JSON.stringify(payload),
  })