// src/lib/orders.ts
const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`${apiUrl}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    credentials: "include", // cookie: customer_token
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || "Request failed")
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const getAddresses = () => request("/customers/addresses")

export const addAddress = (payload) =>
  request("/customers/addresses", { method: "POST", body: payload })

export const createCODOrder = (payload) =>
  request("/orders", { method: "POST", body: payload })

export const createRazorpayOrder = (payload) =>
  request("/orders/razorpay", { method: "POST", body: payload })

export const verifyRazorpayPayment = (payload) =>
  request("/orders/razorpay/verify", { method: "POST", body: payload })



export const sendOtp = ({ email, phone,  }) =>
  request("/customers/otp/send", {method :'post', body : {email, phone} })

export const verifyOtp = ({ email, code, phone }) =>
  request("/customers/otp/verify", { method : "post", body : { email, code, phone} })