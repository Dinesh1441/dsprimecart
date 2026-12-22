"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  X, Loader2, CheckCircle2, AlertCircle, Mail, ArrowLeft,
  XCircle, ShieldCheck, RefreshCw,
} from "lucide-react"
import { useCustomerAuth } from "@/lib/customer-auth-context"
import { useCartStore } from "@/lib/cart-store"
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  sendOtp,
  verifyOtp,
} from "@/lib/orders"
import { Input } from "@/components/ui/input"

export function QuickCheckoutModal({ isOpen, onClose, redirect = "Checkout" }) {
  const router = useRouter()
  const { isLoggedIn, customer, refresh } = useCustomerAuth()
  const { items, clearCart, closeCart } = useCartStore()

  const isCheckoutFlow = redirect === "Checkout"
  const [step, setStep] = useState("auth")
  const [authForm, setAuthForm] = useState({ email: "", phone: "" })
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [order, setOrder] = useState(null)
  const [toast, setToast] = useState(null) // { type: "success" | "error", message }

  /* ── Toast helper ─────────────────────────────────────── */
  const showToast = useCallback((type, message) => {
    setToast({ type, message })
    // auto-dismiss after 3.5s
    setTimeout(() => setToast(null), 3500)
  }, [])

  /* ── Reset when modal opens ───────────────────────────── */
  useEffect(() => {
    if (!isOpen) return
    setError("")
    setOrder(null)
    setOtp("")
    setAuthForm({ email: "", phone: "" })
    setToast(null)

    if (isLoggedIn) {
      if (isCheckoutFlow) {
        // Already logged in → skip login, open Magic Checkout directly
        setStep("payment")
        openMagicCheckout()
      } else {
        onClose?.()
        router.push("/profile")
      }
    } else {
      setStep("auth")
    }
  }, [isOpen, isLoggedIn, isCheckoutFlow]) // eslint-disable-line

  if (!isOpen) return null
  const close = () => onClose?.()

  /* ── OTP send ─────────────────────────────────────────── */
  async function handleSendOtp(e) {
    e?.preventDefault?.()
    setError("")
    if (!authForm.email.trim()) return setError("Email is required.")
    if (!authForm.phone.trim()) return setError("Phone is required.")
    setLoading(true)
    try {
      await sendOtp(authForm)
      setStep("otp")
    } catch (err) {
      setError(err.message || "Failed to send OTP.")
    } finally {
      setLoading(false)
    }
  }

  /* ── OTP verify → open Magic Checkout ─────────────────── */
  async function handleVerifyOtp(e) {
    e?.preventDefault?.()
    setError("")
    if (!otp.trim() || otp.length !== 6) return setError("Enter the 6-digit code.")
    setLoading(true)
    try {
      await verifyOtp({ ...authForm, code: otp.trim() })
      await refresh()
      if (isCheckoutFlow) {
        setStep("payment")
        await openMagicCheckout()
      } else {
        close()
        router.push("/profile")
      }
    } catch (err) {
      setError(err.message || "Invalid code.")
    } finally {
      setLoading(false)
    }
  }

  /* ── Open Razorpay Magic Checkout ─────────────────────── */
  async function openMagicCheckout() {
    setError("")
    if (items.length === 0) {
      setError("Your cart is empty.")
      return
    }

    const payload = {
      items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
    }

    setLoading(true)
    try {
      const data = await createRazorpayOrder(payload)
      const { order: localOrder, razorpayOrder, keyId } = data

      if (typeof window === "undefined" || !window.Razorpay) {
        setError("Payment SDK failed to load. Please refresh.")
        setStep("failed")
        return
      }

      const rzp = new window.Razorpay({
        key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        name: "DSPrimeCart",
        image: "https://dsprimecart.vercel.app/favicon.png",
        show_coupons: true,
        order_id: razorpayOrder.id,
        prefill: {
          name: customer?.name || "",
          email: customer?.email || authForm.email,
          contact: customer?.phone || authForm.phone,
        },
        theme: { color: "#e4362f" },
        handler: async (response) => {
          try {
            const verify = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: localOrder._id,
            })
            setOrder(verify.order)
            clearCart()
            closeCart()
            setStep("success")
            showToast("success", "Payment successful!")
          } catch (err) {
            setError(err.message || "Payment verification failed.")
            setStep("failed")
            showToast("error", err.message || "Payment verification failed.")
          }
        },
        modal: {
          ondismiss: () => {
            // User closed the Razorpay popup → show toast, keep modal open
            showToast("error", "Payment cancelled. You can try again.")
            setStep("payment")
            setError("Payment cancelled.")
          },
        },
      })
      rzp.open()
    } catch (err) {
      setError(err.message || "Something went wrong.")
      setStep("failed")
      showToast("error", err.message || "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  /* ── AUTH step ────────────────────────────────────────── */
  if (step === "auth") {
    return (
      <Shell onClose={close} title="Checkout" toast={toast}>
        <form
          onSubmit={handleSendOtp}
          className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-5 py-6 space-y-4 sm:px-6"
        >
          <h3 className="text-lg font-bold uppercase">Login / Signup</h3>
          <p className="text-sm text-muted-foreground">
            <em>Let&apos;s get started</em>
          </p>

          <Image
            src="/logo.png"
            alt="Logo"
            width={240}
            height={32}
            style={{ width: 240 }}
            className="max-w-full"
          />

          <div className="w-full space-y-1">
            <label className="text-xs font-medium">Email</label>
            <Input
              type="email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              placeholder="you@example.com"
              required
              className="px-3 py-5 bg-white border-2 border-black rounded-lg"
            />
          </div>

          <div className="w-full space-y-1">
            <label className="text-xs font-medium">Phone</label>
            <Input
              value={authForm.phone}
              onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
              placeholder="+91 9999999999"
              required
              className="px-3 py-5 bg-white border-2 border-black rounded-lg"
            />
          </div>

          {error && <ErrorBox>{error}</ErrorBox>}
        </form>

        <Footer>
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={loading}
            className="w-full bg-black text-white py-3 rounded-lg flex justify-center items-center text-sm font-semibold disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Continue"}
          </button>
        </Footer>
      </Shell>
    )
  }

  /* ── OTP step ─────────────────────────────────────────── */
  if (step === "otp") {
    return (
      <Shell onClose={close} title="Verify email" toast={toast}>
        <form
          onSubmit={handleVerifyOtp}
          className="flex flex-1 flex-col overflow-y-auto px-5 py-5 space-y-4 sm:px-6"
        >
          <button
            type="button"
            onClick={() => {
              setStep("auth")
              setOtp("")
              setError("")
            }}
            className="flex items-center gap-1 text-xs bg-red-500 text-white p-3 rounded-lg font-bold justify-center w-full"
          >
            <ArrowLeft className="h-4 w-4" /> Change details
          </button>

          <div className="rounded-lg bg-white p-3 text-sm shadow">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="text-muted-foreground break-all">
                Code sent to{" "}
                <span className="font-medium text-foreground">{authForm.email}</span>
              </span>
            </div>
          </div>

          <Input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="6-digit code"
            inputMode="numeric"
            maxLength={6}
            className="text-center text-lg tracking-[0.5em] px-3 py-5 bg-white rounded-lg shadow border-2 border-black"
            autoFocus
          />

          {error && <ErrorBox>{error}</ErrorBox>}
        </form>

        <Footer>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={loading || otp.length !== 6}
              className="w-full bg-black p-3 rounded-lg text-white font-medium shadow disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Verify & Pay"}
            </button>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={loading}
              className="w-full rounded-lg p-3 border-2 border-green-600 text-center font-medium shadow disabled:opacity-50"
            >
              Resend OTP
            </button>
          </div>
        </Footer>
      </Shell>
    )
  }

  /* ── PAYMENT step (loading / opening checkout) ────────── */
  if (step === "payment") {
    return (
      <Shell onClose={close} title="Payment" toast={toast}>
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          {loading ? (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-slate-400" />
              <p className="mt-4 text-sm text-muted-foreground">
                Opening secure checkout...
              </p>
            </>
          ) : error ? (
            <>
              <AlertCircle className="h-10 w-10 text-red-500" />
              <p className="mt-4 text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setError("")
                  openMagicCheckout()
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black px-6 py-2.5 text-sm font-semibold text-white"
              >
                <RefreshCw className="h-4 w-4" /> Retry payment
              </button>
              <button
                type="button"
                onClick={close}
                className="mt-2 text-xs text-slate-500 underline"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <ShieldCheck className="h-10 w-10 text-emerald-500" />
              <p className="mt-4 text-sm text-muted-foreground">
                Complete the payment in the secure popup.
              </p>
            </>
          )}
        </div>
      </Shell>
    )
  }

  /* ── SUCCESS step ─────────────────────────────────────── */
  if (step === "success") {
    return (
      <Shell onClose={close} title="Order placed" toast={toast}>
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-lg font-bold">Thank you!</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Your order{" "}
            <span className="font-medium text-foreground">
              #{order?.orderNumber}
            </span>{" "}
            has been placed.
          </p>

          <div className="mt-8 flex w-full gap-2">
            <button
              type="button"
              onClick={() => {
                close()
                router.push("/profile/orders")
              }}
              className="w-full bg-black rounded-lg text-white py-3 text-sm font-semibold"
            >
              View my orders
            </button>
            <button
              type="button"
              onClick={close}
              className="w-full rounded-lg border-2 border-red-500 py-3 text-sm font-medium"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </Shell>
    )
  }

  /* ── FAILED step ──────────────────────────────────────── */
  if (step === "failed") {
    return (
      <Shell onClose={close} title="Payment failed" toast={toast}>
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
          <h3 className="text-lg font-bold">Payment failed</h3>
          <p className="mt-1 text-sm text-muted-foreground break-words">
            {error || "Something went wrong. Please try again."}
          </p>

          <div className="mt-8 flex w-full flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setError("")
                setStep("payment")
                openMagicCheckout()
              }}
              className="w-full bg-black rounded-lg text-white py-3 text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
            <button
              type="button"
              onClick={close}
              className="w-full rounded-lg border-2 border-slate-300 py-3 text-sm font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </Shell>
    )
  }

  return null
}

/* ── Layout helpers ─────────────────────────────────────── */
function Shell({ children, onClose, title, toast }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <div
        className="relative flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-[var(--bg-section)] shadow-2xl sm:h-[90vh] sm:max-h-[90vh] sm:max-w-md sm:rounded-xl"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-white px-5 py-3 shrink-0">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 active:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col">{children}</div>

        {/* Toast */}
        {toast && (
          <div
            className={`pointer-events-none absolute left-1/2 top-16 z-10 w-[90%] max-w-sm -translate-x-1/2 rounded-lg px-4 py-3 text-sm shadow-lg ${
              toast.type === "success"
                ? "bg-emerald-600 text-white"
                : "bg-red-600 text-white"
            }`}
            role="status"
          >
            <div className="flex items-center gap-2">
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span className="break-words">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Footer({ children }) {
  return (
    <div
      className="border-t bg-white px-5 py-4 shrink-0 sm:px-6"
      style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
    >
      {children}
    </div>
  )
}

function ErrorBox({ children }) {
  return (
    <div className="flex w-full items-start justify-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="break-words">{children}</span>
    </div>
  )
}