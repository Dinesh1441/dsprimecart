"use client"

import { useState } from "react"
import { X } from "lucide-react"

// WhatsApp SVG icon (lucide doesn't have a brand icon)
function WhatsAppIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.11 17.205c-.372 0-1.088 1.894-1.518 1.894-.63 0-2.669-2.41-2.669-2.94 0-.464.762-.99 1.157-1.32.16-.132.29-.264.29-.495 0-.362-.96-2.622-1.285-2.622-.36 0-.836.174-1.1.174-.96 0-2.196 1.974-2.196 3.11 0 1.416 1.29 3.022 1.782 3.69.887 1.21 2.462 2.32 3.95 2.32 1.42 0 2.86-1.13 3.24-2.58.09-.32.15-.74.15-1.08 0-.15-.03-.3-.07-.41-.33-.22-.96-.42-1.34-.6zM16.04 29.6c-2.4 0-4.74-.72-6.74-2.06l-4.7 1.54 1.56-4.57A11.9 11.9 0 014.1 17.6c0-6.6 5.36-11.96 11.94-11.96 6.58 0 11.94 5.36 11.94 11.96 0 6.6-5.36 12-11.94 12zm0-26.04C8.2 3.56 1.82 9.94 1.82 17.78c0 2.6.68 5.14 1.96 7.37L1.5 31.2l6.2-2.03a14.1 14.1 0 008.34 2.72c7.8 0 14.18-6.38 14.18-14.22S23.84 3.56 16.04 3.56z" />
    </svg>
  )
}

/**
 * Floating WhatsApp chat button.
 *
 * @param {object} props
 * @param {string} props.phone       - WhatsApp number with country code, no + or spaces (e.g. "919999999999")
 * @param {string} [props.message]   - Default prefilled message
 * @param {string} [props.businessName] - Shown in the popup header
 * @param {string} [props.avatarUrl] - Optional avatar image URL
 */
export default function FloatingWhatsApp({
  phone = "919999999999", // 👈 replace with your number
  message = "Hi DS PrimeCart! I have a question about a product.",
  businessName = "DS PrimeCart",
  avatarUrl = "",
}) {
  const [open, setOpen] = useState(false)

  const waLink = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

  const handleChat = () => {
    window.open(waLink, "_blank", "noopener,noreferrer")
    setOpen(false)
  }

  return (
    <>
      {/* ── Chat Popup ─────────────────────────────────── */}
      {open && (
        <div
          className="fixed bottom-36 left-4 z-[10] w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-200 sm:right-6"
          role="dialog"
          aria-label="WhatsApp chat"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="relative">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={businessName}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 font-bold">
                    {businessName[0]}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#075E54] bg-green-400" />
              </div>
              <div>
                <p className="text-sm font-semibold">{businessName}</p>
                <p className="text-[11px] text-white/70">Typically replies instantly</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="bg-[#ECE5DD] p-4">
            <div className="max-w-[85%] rounded-lg rounded-tl-none bg-white p-3 text-sm text-slate-700 shadow-sm">
              Hi there 👋 <br />
              How can we help you today?
            </div>
          </div>

          {/* Footer */}
          <div className="bg-[#ECE5DD] px-4 pb-4">
            <button
              onClick={handleChat}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#20bd5a] active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Start Chat on WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* ── Floating Button ────────────────────────────── */}
      <div className="fixed bottom-20 left-4 z-[10] sm:right-6">
        {/* Tooltip */}
        {!open && (
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 sm:block">
            Chat with us
          </span>
        )}

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close WhatsApp chat" : "Chat on WhatsApp"}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.5)] transition-transform hover:scale-105 active:scale-95"
        >
          {/* Pulse ring */}
          {!open && (
            <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-40" />
          )}

          {open ? (
            <X className="relative h-6 w-6" />
          ) : (
            <WhatsAppIcon className="relative h-7 w-7" />
          )}
        </button>
      </div>
    </>
  )
}