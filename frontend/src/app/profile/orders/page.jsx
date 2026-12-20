"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import Image from "next/image"
import { Loader2, Package, ChevronRight, AlertCircle } from "lucide-react"
import { getMyOrders } from "@/lib/profile-api"

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
}

const PAYMENT_STYLES = {
  pending: "text-amber-700",
  paid: "text-green-700",
  failed: "text-red-700",
  refunded: "text-slate-600",
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  useEffect(() => {
    let cancelled = false
    getMyOrders()
      .then((res) => {
        if (!cancelled) setOrders(res.orders ?? [])
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">
        <AlertCircle className="h-4 w-4" /> {error}
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center shadow-sm">
        <Package className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <h2 className="text-lg font-semibold">No orders yet</h2>
        <p className="mt-1 text-sm text-slate-500">
          When you place an order, it will show up here.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
        >
          Start shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">My Orders</h1>
      {orders.map((order) => (
        <Link
          key={order._id}
          href={`/profile/orders/${order._id}`}
          className="block rounded-xl border bg-white p-4 shadow-sm transition hover:border-red-200 hover:shadow"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">#{order.orderNumber}</p>
              <p className="text-xs text-slate-500">
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                  STATUS_STYLES[order.status] ||
                  "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                {order.status}
              </span>
              <span
                className={`text-xs font-medium ${
                  PAYMENT_STYLES[order.paymentStatus] || ""
                }`}
              >
                {order.paymentMethod === "cod" ? "COD" : "Online"} ·{" "}
                {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Thumbnails */}
          <div className="mt-3 flex items-center gap-2 overflow-x-auto">
            {order.items?.slice(0, 4).map((item, i) => {
              const src = item.image?.startsWith("http")
                ? item.image
                : `${BackendUrl}${item.image ?? ""}`
              return (
                <div
                  key={i}
                  className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border bg-slate-50"
                >
                  <Image
                    src={src || "/product.webp"}
                    alt={item.name}
                    fill
                    sizes="48px"
                    className="object-contain p-1"
                  />
                </div>
              )
            })}
            {order.items?.length > 4 && (
              <span className="text-xs text-slate-500">
                +{order.items.length - 4} more
              </span>
            )}
            <div className="ml-auto flex items-center gap-1 text-sm font-semibold">
              ₹{order.total.toFixed(2)}
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}