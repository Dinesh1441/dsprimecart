"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Wallet,
  Mail,
  ArrowLeft,
} from "lucide-react"
import { useCustomerAuth } from "@/lib/customer-auth-context"
import { useCartStore } from "@/lib/cart-store"
import {
  getAddresses,
  addAddress,
  createCODOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  sendOtp,
  verifyOtp,
} from "@/lib/orders"
import { Input } from "@/components/ui/input"

const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  label: "Home",
  isDefault: false,
}

/**
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {"Checkout" | "profile"} [props.redirect]
 *   - "Checkout" → after (or if already) login, run the full checkout flow
 *   - "profile"  → after (or if already) login, redirect to /profile
 */
export function QuickCheckoutModal({ isOpen, onClose, redirect = "Checkout" }) {
  const router = useRouter()
  const { isLoggedIn, customer, refresh } = useCustomerAuth()
  const { items, getSubtotal, clearCart, closeCart } = useCartStore()

  // Normalize once so case mismatches never happen again
  const isCheckoutFlow = redirect === "Checkout"

  const [step, setStep] = useState("auth")

  const [authForm, setAuthForm] = useState({ email: "", phone: "" })
  const [otp, setOtp] = useState("")

  const [addresses, setAddresses] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS)

  const [paymentMethod, setPaymentMethod] = useState("cod")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [order, setOrder] = useState(null)

  const subtotal = getSubtotal()
  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  /* ── Reset when modal opens ──────────────────────────── */
  useEffect(() => {
    if (!isOpen) return

    setError("")
    setOrder(null)
    setOtp("")
    setAuthForm({ email: "", phone: "" })
    setPaymentMethod("cod")
    setShowNewForm(false)
    setSelectedId(null)
    setAddresses([])

    if (isLoggedIn) {
      if (isCheckoutFlow) {
        // Already logged in → continue checkout
        setStep("address")
      } else {
        // Already logged in but this is a login-only trigger → go to profile
        onClose?.()
        router.push("/profile")
      }
    } else {
      // Not logged in → login first
      setStep("auth")
    }
  }, [isOpen, isLoggedIn, isCheckoutFlow]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Load addresses when entering address step ───────── */
  useEffect(() => {
    if (!isOpen || step !== "address" || !isLoggedIn) return
    let cancelled = false
    getAddresses()
      .then((data) => {
        if (cancelled) return
        const list = data.addresses ?? []
        setAddresses(list)
        const def = list.find((a) => a.isDefault) || list[0]
        if (def) setSelectedId(def._id)
        else setShowNewForm(true)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [isOpen, step, isLoggedIn])

  if (!isOpen) return null

  const close = () => onClose?.()

  /* ── OTP send ────────────────────────────────────────── */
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

  /* ── OTP verify ──────────────────────────────────────── */
  async function handleVerifyOtp(e) {
    e?.preventDefault?.()
    setError("")
    if (!otp.trim() || otp.length !== 6) {
      return setError("Enter the 6-digit code.")
    }

    setLoading(true)
    try {
      await verifyOtp({ ...authForm, code: otp.trim() })
      await refresh()

      if (isCheckoutFlow) {
        // Logged in for the purpose of buying → continue checkout
        setStep("address")
      } else {
        // Login-only trigger → go to profile
        close()
        router.push("/profile")
      }
    } catch (err) {
      setError(err.message || "Invalid code.")
    } finally {
      setLoading(false)
    }
  }

  /* ── Save address ────────────────────────────────────── */
  async function handleSaveAddress() {
    setError("")
    if (
      !newAddress.fullName.trim() ||
      !newAddress.phone.trim() ||
      !newAddress.line1.trim() ||
      !newAddress.city.trim() ||
      !newAddress.state.trim() ||
      !newAddress.pincode.trim()
    ) {
      return setError("Please fill all required address fields.")
    }

    setLoading(true)
    try {
      const data = await addAddress(newAddress)
      setAddresses((prev) => [...prev, data.address])
      setSelectedId(data.address._id)
      setShowNewForm(false)
      setNewAddress(EMPTY_ADDRESS)
    } catch (err) {
      setError(err.message || "Failed to save address.")
    } finally {
      setLoading(false)
    }
  }

  /* ── Place order (COD or Razorpay) ───────────────────── */
  async function placeOrder() {
    
    setError("")
    
    if (!selectedId) return setError("Please select an address.")
    if (items.length === 0) return setError("Your cart is empty.")

    const payload = {
      items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
      addressId: selectedId,
    }

    setLoading(true)
    try {
      if (paymentMethod === "cod") {
        
        const data = await createCODOrder(payload)
        setOrder(data.order)
        setStep("success")
        clearCart()
        closeCart()
      } else {
        const data = await createRazorpayOrder(payload)
        const { order: localOrder, razorpayOrder, keyId } = data

        if (typeof window === "undefined" || !window.Razorpay) {
          setError("Payment SDK failed to load. Please refresh.")
          return
        }

        const rzp = new window.Razorpay({
          key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: "DSPrimeCart",
          description: `Order ${localOrder.orderNumber}`,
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
            } catch (err) {
              setError(err.message || "Payment verification failed.")
            }
          },
          modal: {
            ondismiss: () => setError("Payment cancelled."),
          },
        })
        rzp.open()
      }
    } catch (err) {
      setError(err.message || "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  /* ── AUTH step ───────────────────────────────────────── */
  if (step === "auth") {
    return (
      <Shell onClose={close} title="Checkout">
        <form
          onSubmit={handleSendOtp}
          className="flex-1 h-full justify-center flex flex-col items-center w-full overflow-y-auto px-6 py-4 space-y-3"
        >
          <h3 className="text-lg font-bold uppercase">Login / Signup</h3>
          <p className="mb-6">
            <em>Let&apos;s get started</em>
          </p>

          <Image
            src="/logo.png"
            alt="Logo"
            width={300}
            height={40}
            style={{ width: 300 }}
          />

          <div className="w-full">
            <label className="text-xs font-medium">Email</label>
            <Input
              type="email"
              value={authForm.email}
              onChange={(e) =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              placeholder="you@example.com"
              required
              className="px-3 py-5 bg-white border-2 border-black rounded-lg"
            />
          </div>

          <div className="w-full">
            <label className="text-xs font-medium">Phone</label>
            <Input
              value={authForm.phone}
              onChange={(e) =>
                setAuthForm({ ...authForm, phone: e.target.value })
              }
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
            className="w-full bg-black text-white py-2 rounded-md flex justify-center items-center"
          >
            {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Continue"}
          </button>
        </Footer>
      </Shell>
    )
  }

  /* ── OTP step ────────────────────────────────────────── */
  if (step === "otp") {
    return (
      <Shell onClose={close} title="Verify email">
        <form
          onSubmit={handleVerifyOtp}
          className="flex-1 overflow-y-auto px-6 py-4 space-y-3"
        >
          <button
            type="button"
            onClick={() => {
              setStep("auth")
              setOtp("")
              setError("")
            }}
            className="flex items-center gap-1 text-xs bg-red-500 text-white p-3 rounded-md font-bold justify-center items-center w-full"
          >
            <ArrowLeft className="h-4 w-4" /> Change details
          </button>

          <div className="rounded-lg bg-white p-3 text-sm shadow">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-500" />
              <span className="text-muted-foreground">
                Code sent to{" "}
                <span className="font-medium text-foreground">
                  {authForm.email}
                </span>
              </span>
            </div>
          </div>

          <Input
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="6-digit code"
            inputMode="numeric"
            maxLength={6}
            className="text-center text-lg tracking-[0.5em] px-3 py-5 bg-white rounded-lg shadow border-2 border-black"
            autoFocus
          />

          {error && <ErrorBox>{error}</ErrorBox>}
        </form>

        <Footer>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={loading || otp.length !== 6}
              className="w-full bg-black p-3 rounded-lg text-white font-medium shadow disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin mx-auto" />
              ) : (
                "Verify & Continue"
              )}
            </button>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={loading}
              className="rounded-lg w-full p-3 border-2 border-green-600 text-center font-medium shadow disabled:opacity-50"
            >
              Resend OTP
            </button>
          </div>
        </Footer>
      </Shell>
    )
  }

  /* ── ADDRESS step ────────────────────────────────────── */
  if (step === "address") {
    return (
      <Shell onClose={close} title="Delivery address">
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {addresses.length === 0 && !showNewForm && (
            <p className="text-sm text-muted-foreground">
              Add a delivery address to continue.
            </p>
          )}

          {addresses.length > 0 && (
            <div className="space-y-2">
              {addresses.map((addr) => (
                <label
                  key={addr._id}
                  className={`flex cursor-pointer gap-3 rounded-lg border-2 p-3 text-sm ${
                    selectedId === addr._id
                      ? "border-red-500 bg-red-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedId === addr._id}
                    onChange={() => setSelectedId(addr._id)}
                    className="mt-1"
                  />
                  <div className="min-w-0">
                    <p className="font-medium">
                      {addr.fullName}
                      {addr.isDefault && (
                        <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase text-slate-600">
                          Default
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                      {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs text-muted-foreground">{addr.phone}</p>
                  </div>
                </label>
              ))}
            </div>
          )}

          {!showNewForm && (
            <button
              type="button"
              onClick={() => setShowNewForm(true)}
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:underline"
            >
              + Add new address
            </button>
          )}

          {showNewForm && (
            <div className="mt-4 space-y-2 rounded-lg border-2 border-red-400 p-3 bg-white">
              <p className="text-sm font-medium">New address</p>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Full name *"
                  value={newAddress.fullName}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, fullName: e.target.value })
                  }
                  className="border-2 px-2 py-5"
                />
                <Input
                  placeholder="Phone *"
                  value={newAddress.phone}
                  type="tel"
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, phone: e.target.value })
                  }
                  className="border-2 px-2 py-5"
                />
              </div>
              <Input
                placeholder="Line 1 (house, street) *"
                value={newAddress.line1}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, line1: e.target.value })
                }
                className="border-2 px-2 py-5"
              />
              <Input
                placeholder="Line 2 (optional)"
                value={newAddress.line2}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, line2: e.target.value })
                }
                className="border-2 px-2 py-5"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="City *"
                  value={newAddress.city}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, city: e.target.value })
                  }
                  className="border-2 px-2 py-5"
                />
                <Input
                  placeholder="State *"
                  value={newAddress.state}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, state: e.target.value })
                  }
                  className="border-2 px-2 py-5"
                />
                <Input
                  placeholder="Pincode *"
                  value={newAddress.pincode}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, pincode: e.target.value })
                  }
                  className="border-2 px-2 py-5"
                />
                <Input
                  value="India"
                  disabled
                  className="border-2 px-2 py-5 bg-slate-50"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveAddress}
                  disabled={loading}
                  className="w-full bg-black rounded-md text-white py-2 flex justify-center items-center disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    "Save address"
                  )}
                </button>
                {addresses.length > 0 && (
                  <button
                    type="button"
                    className="border-2 border-red-500 w-full rounded-md py-2"
                    onClick={() => {
                      setShowNewForm(false)
                      setNewAddress(EMPTY_ADDRESS)
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          )}

          {error && <ErrorBox>{error}</ErrorBox>}
        </div>

        <Footer>
          <button
            type="button"
            onClick={() => {
              if (items.length > 0) setStep("payment")
              else setError("Your cart is empty.")
            }}
            disabled={!selectedId || loading}
            className="w-full bg-black rounded-md text-white py-2 disabled:opacity-50"
          >
            Continue to payment
          </button>
        </Footer>
      </Shell>
    )
  }

  /* ── PAYMENT step ────────────────────────────────────── */
  if (step === "payment") {
    return (
      <Shell onClose={close} title="Payment">
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold">Order summary</p>
            <ul className="space-y-3 rounded-lg bg-white p-3 shadow">
              {items.map((item) => {
                const src = item.image?.startsWith("http")
                  ? item.image
                  : `${BackendUrl}${item.image ?? ""}`
                return (
                  <li key={item._id} className="flex gap-3 text-sm">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border bg-slate-50">
                      <Image
                        src={src || "/product.webp"}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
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

          <div>
            <p className="mb-2 text-sm font-semibold">Payment method</p>
            <div className="space-y-2">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 text-sm ${
                  paymentMethod === "cod"
                    ? "border-red-500 bg-red-50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="pay"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <Wallet className="h-4 w-4" />
                Cash on Delivery
              </label>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 text-sm ${
                  paymentMethod === "online"
                    ? "border-red-500 bg-red-50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="pay"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                />
                <CreditCard className="h-4 w-4" />
                Online payment (Razorpay)
              </label>
            </div>
          </div>

          {error && <ErrorBox>{error}</ErrorBox>}
        </div>

        <Footer>
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total</span>
            <span className="text-lg font-bold">₹{subtotal.toFixed(2)}</span>
          </div>

          <button
            type="button"
            onClick={placeOrder}
            disabled={loading}
            className="w-full bg-black rounded-md text-white py-2 flex justify-center items-center disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : paymentMethod === "cod" ? (
              "Place order (COD)"
            ) : (
              "Pay now"
            )}
          </button>

          <button
            type="button"
            onClick={() => setStep("address")}
            disabled={loading}
            className="mt-2 w-full rounded-md border-2 border-red-500 py-2 text-sm font-medium"
          >
            Back to address
          </button>
        </Footer>
      </Shell>
    )
  }

  /* ── SUCCESS step ────────────────────────────────────── */
  if (step === "success") {
    return (
      <Shell onClose={close} title="Order placed">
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

          <div className="mt-8 flex w-full flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                close()
                router.push("/profile/orders")
              }}
              className="w-full bg-black rounded-md text-white py-2"
            >
              View my orders
            </button>
            <button
              type="button"
              onClick={close}
              className="w-full rounded-md border-2 border-red-500 py-2 font-medium"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </Shell>
    )
  }

  return null
}

/* ── Layout helpers ────────────────────────────────────── */
function Shell({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
      <div className="relative flex h-full w-full max-w-md flex-col overflow-hidden rounded-xl bg-[var(--bg-section)] shadow-2xl md:h-[90vh] md:max-h-[90vh]">
        <div className="flex items-center justify-between border-b bg-white px-5 py-3">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Footer({ children }) {
  return <div className="border-t bg-white px-6 py-4">{children}</div>
}

function ErrorBox({ children }) {
  return (
    <div className="flex items-start justify-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  )
}