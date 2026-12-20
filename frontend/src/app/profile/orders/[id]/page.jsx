"use client"

import { use, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"
import { getOrder } from "@/lib/profile-api"

export default function OrderDetailPage({ params }) {
  const { id } = use(params) // Next.js 15: params is a Promise
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  useEffect(() => {
    let cancelled = false
    getOrder(id)
      .then((res) => {
        if (!cancelled) setOrder(res.order)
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
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">
        <AlertCircle className="h-4 w-4" /> {error || "Order not found."}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Link
        href="/profile/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold">#{order.orderNumber}</h1>
            <p className="text-xs text-slate-500">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleString("en-IN")}
            </p>
          </div>
          <span className="rounded-full border px-3 py-1 text-xs font-medium capitalize">
            {order.status}
          </span>
        </div>
      </div>

      {/* Items */}
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold">Items</h2>
        <ul className="space-y-3">
          {order.items.map((item, i) => {
            const src = item.image?.startsWith("http")
              ? item.image
              : `${BackendUrl}${item.image ?? ""}`
            return (
              <li key={i} className="flex gap-3 text-sm">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border bg-slate-50">
                  <Image
                    src={src || "/product.webp"}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-medium">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    ₹{item.price} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </p>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Address + summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-sm font-semibold">Delivery address</h2>
          <p className="text-sm font-medium">{order.address?.fullName}</p>
          <p className="text-sm text-slate-600">
            {order.address?.line1}
            {order.address?.line2 ? `, ${order.address.line2}` : ""}
            <br />
            {order.address?.city}, {order.address?.state} -{" "}
            {order.address?.pincode}
            <br />
            {order.address?.country}
          </p>
          <p className="mt-1 text-sm text-slate-600">{order.address?.phone}</p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-sm font-semibold">Payment summary</h2>
          <dl className="space-y-1 text-sm">
            <Row label="Subtotal" value={`₹${order.subtotal.toFixed(2)}`} />
            {order.discount > 0 && (
              <Row
                label="Discount"
                value={`-₹${order.discount.toFixed(2)}`}
                highlight
              />
            )}
            <Row label="Shipping" value={`₹${order.shipping.toFixed(2)}`} />
            <div className="mt-2 border-t pt-2">
              <Row
                label="Total"
                value={`₹${order.total.toFixed(2)}`}
                bold
              />
            </div>
            <p className="mt-2 text-xs capitalize text-slate-500">
              {order.paymentMethod === "cod" ? "Cash on delivery" : "Online"} ·{" "}
              {order.paymentStatus}
            </p>
          </dl>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, bold, highlight }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={bold ? "font-semibold" : "text-slate-600"}>{label}</dt>
      <dd
        className={`${bold ? "font-bold" : ""} ${
          highlight ? "text-green-700" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  )
}