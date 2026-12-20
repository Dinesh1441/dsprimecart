"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Loader2, Package, MapPin, Gift, IndianRupee } from "lucide-react"
import { useCustomerAuth } from "@/lib/customer-auth-context"
import { getMyOrders, getAddresses } from "@/lib/profile-api"

export default function ProfilePage() {
  const { customer } = useCustomerAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [ordersRes, addrRes] = await Promise.all([
          getMyOrders(),
          getAddresses(),
        ])
        if (cancelled) return
        const orders = ordersRes.orders ?? []
        const spent = orders
          .filter((o) => o.paymentStatus === "paid" || o.paymentMethod === "cod")
          .reduce((sum, o) => sum + (o.total || 0), 0)
        setStats({
          orders: orders.length,
          spent,
          addresses: (addrRes.addresses ?? []).length,
        })
      } catch {
        if (!cancelled) setStats({ orders: 0, spent: 0, addresses: 0 })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="space-y-6">
      {/* Header card */}
      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-600">
            {(customer?.name || customer?.email || "U")[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">
              {customer?.name || "Welcome"}
            </h1>
            <p className="truncate text-sm text-slate-500">{customer?.email}</p>
            {customer?.phone && (
              <p className="text-sm text-slate-500">{customer.phone}</p>
            )}
          </div>
        </div>
      </section>

      {/* Stat cards */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={Package}
            label="Orders"
            value={stats?.orders ?? 0}
            href="/profile/orders"
          />
          <StatCard
            icon={IndianRupee}
            label="Total spent"
            value={`₹${(stats?.spent ?? 0).toFixed(0)}`}
            href="/profile/orders"
          />
          <StatCard
            icon={MapPin}
            label="Addresses"
            value={stats?.addresses ?? 0}
            href="/profile/addresses"
          />
        </section>
      )}

      {/* Quick actions */}
      <section className="grid gap-3 sm:grid-cols-2">
        <QuickLink
          href="/profile/referrals"
          icon={Gift}
          title="Invite friends"
          desc="Share your referral code and earn rewards."
        />
        <QuickLink
          href="/profile/orders"
          icon={Package}
          title="Track your orders"
          desc="See the status of everything you've bought."
        />
      </section>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, href }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl border bg-white p-4 shadow-sm transition hover:border-red-200 hover:shadow"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </Link>
  )
}

function QuickLink({ href, icon: Icon, title, desc }) {
  return (
    <Link
      href={href}
      className="rounded-xl border bg-white p-4 shadow-sm transition hover:border-red-200 hover:shadow"
    >
      <div className="mb-2 flex items-center gap-2 font-semibold">
        <Icon className="h-4 w-4 text-red-600" />
        {title}
      </div>
      <p className="text-sm text-slate-500">{desc}</p>
    </Link>
  )
}