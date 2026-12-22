"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import {
  Copy, Check, Share2, IndianRupee, Sparkles, Link2,
  Loader2, Trash2, Plus, ExternalLink, ChevronDown, Play,
  AlertTriangle, Video, Wallet, Building2, Smartphone, CheckCircle2,
  Search, X,
} from "lucide-react"
import { useCustomerAuth } from "@/lib/customer-auth-context"
import Image from "next/image"
import {
  getReels, addReel, deleteReel,
  getPayoutMethod, updatePayoutMethod,
  searchProductsForReel,
} from "@/lib/profile-api"

function getYouTubeId(url) {
  if (!url) return null
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/
  const match = url.match(regExp)
  return match && match[2].length === 11 ? match[2] : null
}

/* ── Product search dropdown ──────────────────────────── */
function ProductPicker({ selected, onSelect }) {
const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState("")
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const containerRef = useRef(null)
  const listRef = useRef(null)
  const debounceRef = useRef(null)

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!term.trim()) {
      setItems([])
      setHasNext(false)
      setPage(1)
      return
    }
    debounceRef.current = setTimeout(() => {
      loadPage(1, false)
    }, 300)
    return () => clearTimeout(debounceRef.current)
  }, [term])

  async function loadPage(pageNum, append) {
    if (pageNum === 1) setLoading(true)
    else setLoadingMore(true)
    try {
      const res = await searchProductsForReel(term, pageNum, 10)
      setItems((prev) => (append ? [...prev, ...res.items] : res.items))
      setHasNext(res.hasNext)
      setPage(pageNum)
    } catch {
      if (!append) setItems([])
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  // Infinite scroll within dropdown
  function handleScroll(e) {
    const el = e.currentTarget
    if (loadingMore || loading || !hasNext) return
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
      loadPage(page + 1, true)
    }
  }

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <div className="relative flex-1" ref={containerRef}>
      {/* Selected product chip */}
      {selected ? (
        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
          {selected.image && (
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border bg-white">
              <Image
                src={`${BackendUrl}${selected.image}`}
                alt={selected.name}
                fill
                sizes="32px"
                className="object-contain p-0.5"
              />
            </div>
          )}
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
            {selected.name}
          </span>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
            aria-label="Remove product"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left text-sm text-slate-500 outline-none focus:border-red-400"
        >
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">
            {selected ? selected.name : "Select product for this reel..."}
          </span>
        </button>
      )}

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1 rounded-md border bg-white shadow-lg">
          <div className="border-b p-2">
            <div className="flex items-center gap-2 rounded-md border px-2 py-1.5">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search products..."
                className="flex-1 bg-transparent text-sm outline-none"
              />
              {term && (
                <button
                  type="button"
                  onClick={() => setTerm("")}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div
            ref={listRef}
            onScroll={handleScroll}
            className="max-h-60 overflow-y-auto"
          >
            {!term.trim() ? (
              <p className="p-3 text-xs text-slate-400">
                Type to search products.
              </p>
            ) : loading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              </div>
            ) : items.length === 0 ? (
              <p className="p-3 text-xs text-slate-400">No products found.</p>
            ) : (
              <>
                {items.map((p) => (
                  <button
                    key={p._id}
                    type="button"
                    onClick={() => {
                      onSelect(p)
                      setOpen(false)
                      setTerm("")
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50"
                  >
                    {p.image && (
                      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border bg-white">
                        <Image
                          src={`${BackendUrl}${p.image}`}
                          alt={p.name}
                          fill
                          sizes="32px"
                          className="object-contain p-0.5"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-800">{p.name}</p>
                      {p.price != null && (
                        <p className="text-xs text-slate-500">₹{p.price}</p>
                      )}
                    </div>
                  </button>
                ))}
                {loadingMore && (
                  <div className="flex justify-center p-2">
                    <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ReferralsPage() {

  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  const { customer, refresh } = useCustomerAuth()
  const [copied, setCopied] = useState(null)

  const [reels, setReels] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadingReels, setLoadingReels] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [reelInput, setReelInput] = useState("")
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const [earnings, setEarnings] = useState({
    walletBalance: 0,
    totalEarned: 0,
    pendingEarnings: 0,
  })
  const [payout, setPayout] = useState({
    type: "", accountNumber: "", ifscCode: "",
    accountHolderName: "", bankName: "", upiId: "",
  })
  const [loadingPayout, setLoadingPayout] = useState(true)
  const [savingPayout, setSavingPayout] = useState(false)
  const [payoutError, setPayoutError] = useState("")
  const [payoutSuccess, setPayoutSuccess] = useState(false)
  const [payoutType, setPayoutType] = useState("bank")

  const origin = typeof window !== "undefined" ? window.location.origin : ""

  const loadReels = useCallback(async (pageNum = 1, append = false) => {
    if (pageNum === 1) setLoadingReels(true)
    else setLoadingMore(true)
    try {
      const res = await getReels(pageNum, 10)
      const list = res.data ?? []
      setReels((prev) => (append ? [...prev, ...list] : list))
      
      setHasMore(res.pagination?.hasMore ?? false)
      setPage(pageNum)
    } catch (err) {
      setError(err.message || "Failed to load reels.")
    } finally {
      setLoadingReels(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => { loadReels(1, false) }, [loadReels])


  // console.log(reels);

  useEffect(() => {
    let cancelled = false
    getPayoutMethod()
      .then((res) => {
        if (cancelled) return
        setEarnings({
          walletBalance: res.walletBalance ?? 0,
          totalEarned: res.totalEarned ?? 0,
          pendingEarnings: res.pendingEarnings ?? 0,
        })
        if (res.payoutMethod) {
          setPayout(res.payoutMethod)
          setPayoutType(res.payoutMethod.type || "bank")
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingPayout(false) })
    return () => { cancelled = true }
  }, [])

  async function handleSavePayout(e) {
    e.preventDefault()
    setPayoutError(""); setPayoutSuccess(false); setSavingPayout(true)
    try {
      const payload = { type: payoutType }
      if (payoutType === "bank") {
        payload.accountNumber = payout.accountNumber
        payload.ifscCode = payout.ifscCode
        payload.accountHolderName = payout.accountHolderName
        payload.bankName = payout.bankName
      } else {
        payload.upiId = payout.upiId
      }
      const res = await updatePayoutMethod(payload)
      setPayout(res.payoutMethod)
      setEarnings({
        walletBalance: res.walletBalance ?? earnings.walletBalance,
        totalEarned: res.totalEarned ?? earnings.totalEarned,
        pendingEarnings: earnings.pendingEarnings,
      })
      setPayoutSuccess(true)
      setTimeout(() => setPayoutSuccess(false), 3000)
      await refresh()
    } catch (err) {
      setPayoutError(err.message || "Failed to save payout method.")
    } finally {
      setSavingPayout(false)
    }
  }

  async function copy(text, key) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(null), 1500)
    } catch {}
  }

  async function share(url, text) {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Join DSPrimeCart", text, url })
      } catch {}
    } else {
      copy(url, "share")
    }
  }

  async function handleAddReel(e) {
    e.preventDefault()
    setError("")
    if (!reelInput.trim()) return setError("Please paste a reel link.")
    if (!selectedProduct) return setError("Please select a product.")
    setAdding(true)
    try {
      // console.log("selectedProduct", selectedProduct)
      const res = await addReel(reelInput.trim(), selectedProduct._id)
      setReels((prev) => [res.data, ...prev])
      setReelInput("")
      setSelectedProduct(null)
    } catch (err) {
      setError(err.message || "Failed to add reel.")
    } finally {
      setAdding(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeletingId(deleteTarget)
    try {
      await deleteReel(deleteTarget)
      setReels((prev) => prev.filter((r) => r._id !== deleteTarget))
      setDeleteTarget(null)
    } catch (err) {
      setError(err.message || "Failed to delete reel.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-5 relative">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Creator Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track your reels, earnings, and payout method.
        </p>
      </div>

      <Image
        src="/creatorproccess.png"
        width={1920}
        height={800}
        alt="Referral process"
        className="mx-auto w-full rounded shadow border-2 border-slate-100"
      />

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
              <Wallet className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Wallet Balance</p>
              <p className="text-xl font-bold">₹{earnings.walletBalance.toFixed(2)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400">Available for withdrawal</p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <IndianRupee className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Pending (5-day hold)</p>
              <p className="text-xl font-bold">₹{earnings.pendingEarnings.toFixed(2)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400">Credited 5 days after delivery</p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Total Earned</p>
              <p className="text-xl font-bold">₹{earnings.totalEarned.toFixed(2)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400">Lifetime commission (10% of orders)</p>
        </div>
      </section>

      {/* Payout Method */}
      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <Wallet className="h-5 w-5 text-red-600" />
          <h2 className="text-lg font-semibold">Payout Method</h2>
        </div>
        <p className="mb-4 text-sm text-slate-500">
          Choose how you want to receive your creator commissions. Commissions are
          credited 5 days after the order is delivered.
        </p>

        {loadingPayout ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          </div>
        ) : (
          <form onSubmit={handleSavePayout} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayoutType("bank")}
                className={`flex items-center justify-center gap-2 rounded-lg border-2 p-3 text-sm font-medium transition ${
                  payoutType === "bank"
                    ? "border-red-500 bg-red-50 text-red-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Building2 className="h-4 w-4" /> Bank Transfer
              </button>
              <button
                type="button"
                onClick={() => setPayoutType("upi")}
                className={`flex items-center justify-center gap-2 rounded-lg border-2 p-3 text-sm font-medium transition ${
                  payoutType === "upi"
                    ? "border-red-500 bg-red-50 text-red-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Smartphone className="h-4 w-4" /> UPI
              </button>
            </div>

            {payoutType === "bank" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Account Holder Name *" value={payout.accountHolderName || ""}
                  onChange={(v) => setPayout({ ...payout, accountHolderName: v })}
                  placeholder="Full name as on bank account" />
                <Field label="Account Number *" value={payout.accountNumber || ""}
                  onChange={(v) => setPayout({ ...payout, accountNumber: v })}
                  placeholder="1234567890" />
                <Field label="IFSC Code *" value={payout.ifscCode || ""}
                  onChange={(v) => setPayout({ ...payout, ifscCode: v.toUpperCase() })}
                  placeholder="SBIN0001234" />
                <Field label="Bank Name" value={payout.bankName || ""}
                  onChange={(v) => setPayout({ ...payout, bankName: v })}
                  placeholder="State Bank of India" />
              </div>
            ) : (
              <div className="grid gap-3">
                <Field label="UPI ID *" value={payout.upiId || ""}
                  onChange={(v) => setPayout({ ...payout, upiId: v })}
                  placeholder="yourname@upi" />
              </div>
            )}

            {payoutError && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{payoutError}</p>
            )}
            {payoutSuccess && (
              <p className="flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
                <CheckCircle2 className="h-4 w-4" /> Payout method saved!
              </p>
            )}

            <div className="flex items-center gap-3">
              <button type="submit" disabled={savingPayout}
                className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                {savingPayout ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Save Payout Method
              </button>
              {payout.confirmedAt && (
                <span className="text-xs text-slate-400">
                  Confirmed on {new Date(payout.confirmedAt).toLocaleDateString("en-IN")}
                </span>
              )}
            </div>
          </form>
        )}
      </section>

      {/* Reels */}
      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <Video className="h-5 w-5 text-red-600" />
          <h2 className="text-lg font-semibold">Your Reels</h2>
        </div>
        <p className="mb-4 text-sm text-slate-500">
          Add your social media reel links and link each one to a product. Each reel gets
          a unique shareable code so you can track which reel brings in customers.
          You earn 10% commission on every completed order.
        </p>

        <form onSubmit={handleAddReel} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={reelInput}
            onChange={(e) => setReelInput(e.target.value)}
            placeholder="https://instagram.com/reel/... or https://youtube.com/shorts/..."
            className="flex-1 rounded-md border px-3 py-2 text-sm outline-none focus:border-red-400"
          />
          <ProductPicker selected={selectedProduct} onSelect={setSelectedProduct} />
          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center justify-center gap-1 rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add reel
          </button>
        </form>

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        <div className="mt-5 space-y-3">
          {loadingReels ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : reels.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <Video className="mx-auto mb-2 h-10 w-10 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">No reels added yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Paste a link above and pick a product to generate your first tracking code.
              </p>
            </div>
          ) : (
            reels.map((r) => {
              const reelShareUrl = `${origin}/product/${r.productId.slug}/?ref=${r.reelCode}`
              const isYouTube = r.reel.includes("youtube.com") || r.reel.includes("youtu.be")
              const isInstagram = r.reel.includes("instagram.com")
              const isDirectVideo = r.reel.match(/\.(mp4|webm|mov)(\?.*)?$/i)
              const ytId = isYouTube ? getYouTubeId(r.reel) : null
              const product = r.productId && typeof r.productId === "object" ? r.productId : null
              return (
                <div key={r._id}
                  className="flex flex-col gap-3 rounded-xl border bg-slate-50/50 p-3 transition-colors hover:bg-white sm:flex-row sm:items-start">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border bg-slate-200">
                    {isDirectVideo ? (
                      <video src={r.reel} className="h-full w-full object-cover" muted playsInline />
                    ) : ytId ? (
                      <img src={`https://img.youtube.com/vi/${ytId}/0.jpg`} alt="YouTube Preview"
                        className="h-full w-full object-cover" />
                    ) : isInstagram ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500 text-white">
                        <Play className="h-6 w-6 fill-white" />
                        <span className="mt-1 text-[10px] font-bold">Reel</span>
                      </div>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <Link2 className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div>
                      <a href={r.reel} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 truncate text-sm font-semibold text-slate-800 hover:text-blue-600 hover:underline me-2">
                        {isYouTube ? "YouTube Video" : isInstagram ? "Instagram Reel" : r.reel}
                        <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
                      </a>

                  

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1">
                          <span className="text-[10px] font-semibold uppercase text-slate-400">Code:</span>
                          <code className="font-mono text-xs font-bold text-red-600">{r.reelCode}</code>
                        </div>
                        <span className="text-xs text-slate-400">
                          {new Date(r.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short", year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                        {/* Product chip */}
                      {product && (
                        <div className="mt-2 w-fit inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-1 ">
                          {product.image && (
                            <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded border bg-slate-50">
                              <Image src={`${BackendUrl}${product.image}`} alt={product.name} fill sizes="24px"
                                className="object-contain p-0.5" />
                            </div>
                          )}
                          <span className="max-w-[180px] truncate text-xs font-medium text-slate-700">
                            {product.name}
                          </span>
                          {product.slug && (
                            <a href={`/product/${product.slug}`} target="_blank" rel="noopener noreferrer"
                              className="text-slate-400 hover:text-red-600">
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                      <button onClick={() => copy(`${reelShareUrl}`, r._id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium shadow-sm transition hover:bg-slate-50">
                        {copied === r._id ? (
                          <><Check className="h-3.5 w-3.5 text-green-600" /> <span className="text-green-600">Copied</span></>
                        ) : (
                          <><Copy className="h-3.5 w-3.5" /> Copy Link</>
                        )}
                      </button>
                      <button
                        onClick={() => share(reelShareUrl, `Check out this product! Use my code ${r.reelCode} for 10% off.`)}
                        className="inline-flex items-center gap-1 rounded-md bg-black px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800">
                        <Share2 className="h-3.5 w-3.5" /> Share
                      </button>
                      <button onClick={() => setDeleteTarget(r._id)} aria-label="Delete reel"
                        className="ml-auto rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}

          {hasMore && !loadingReels && (
            <button onClick={() => loadReels(page + 1, true)} disabled={loadingMore}
              className="mx-auto mt-4 flex items-center gap-1 rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50">
              {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronDown className="h-4 w-4" />}
              Load more
            </button>
          )}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Step n="1" icon={Share2} title="Post a Reel" desc="Create a video featuring our products." />
        <Step n="2" icon={Link2} title="Get your Link" desc="Paste the link and pick the product." />
        <Step n="3" icon={IndianRupee} title="Earn 10%" desc="Earn 10% commission 5 days after the order is delivered." />
      </section>

      <p className="pb-8 text-center text-xs text-slate-500">
        Commissions are credited to your wallet 5 days after the order is delivered.
        Customer must use your Reel Link at checkout for you to earn.
      </p>

      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="h-7 w-7 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Delete Reel?</h3>
              <p className="mt-2 text-sm text-slate-500">
                Are you sure you want to delete this reel? If you delete it, the tracking link will stop working immediately.
              </p>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleteTarget(null)} disabled={!!deletingId}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                Cancel
              </button>
              <button onClick={confirmDelete} disabled={!!deletingId}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                {deletingId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Step({ n, icon: Icon, title, desc }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-600">{n}</span>
        <Icon className="h-4 w-4 text-red-600" />
      </div>
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{desc}</p>
    </div>
  )
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-red-400" />
    </label>
  )
}