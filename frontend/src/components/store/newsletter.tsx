"use client"

import { useState } from "react"
import { Mail, Check, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

type Status = "idle" | "loading" | "success" | "error"

export function Newsletter() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState<string | null>(null)

  function isValidEmail(value: string) {
    // simple, permissive email check
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.")
      setStatus("error")
      return
    }

    setStatus("loading")

    try {
      // TODO: replace with a real API call
      // await fetch("/api/newsletter", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email }),
      // })
      await new Promise((r) => setTimeout(r, 800))
      setStatus("success")
      setEmail("")
    } catch {
      setError("Something went wrong. Please try again.")
      setStatus("error")
    }
  }

  return (
    <section className="bg-slate-900 text-white">
      <div className="container mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          {/* Copy */}
          <div className="max-w-md">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium mb-4">
              <Mail className="h-3.5 w-3.5" />
              Newsletter
            </div>
            {/* <h2 className="text-3xl font-bold tracking-tight mb-3">
              Get 10% off your first order
            </h2> */}
            <p className="text-slate-300">
              Join our list for early access to new drops, exclusive offers, and
              product updates. No spam — unsubscribe anytime.
            </p>
          </div>

          {/* Form */}
          <div className="w-full">
            {status === "success" ? (
              <div className="flex items-center gap-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shrink-0">
                  <Check className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">You're on the list!</p>
                  <p className="text-sm text-slate-300">
                    Check your inbox for your 10% discount code.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (status === "error") setStatus("idle")
                      }}
                      aria-label="Email address"
                      aria-invalid={status === "error"}
                      className="pl-10 bg-white/5 border-white/15 text-white placeholder:text-slate-400 h-11"
                      disabled={status === "loading"}
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={status === "loading"}
                    className="h-11 bg-white text-slate-900 hover:bg-slate-100"
                  >
                    {status === "loading" ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Joining…
                      </>
                    ) : (
                      "Subscribe"
                    )}
                  </Button>
                </div>
                {error && (
                  <p className="text-sm text-red-400" role="alert">
                    {error}
                  </p>
                )}
                <p className="text-xs text-slate-400">
                  By subscribing you agree to our Privacy Policy.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}