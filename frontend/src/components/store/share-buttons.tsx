"use client"

import { Check, Copy, Share2 } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface ShareButtonsProps {
  /** Full URL to share. Passed from the server via props. */
  url: string
  title: string
}

export function ShareButtons({ url, title }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard API can fail in insecure contexts
    }
  }

  const wa = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`
  const tw = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground inline-flex items-center gap-1">
        <Share2 className="h-4 w-4" /> Share
      </span>
      <Button type="button" variant="outline" size="sm" onClick={copy}>
        {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
        {copied ? "Copied" : "Copy link"}
      </Button>
      <Button asChild variant="outline" size="sm" nativeButton={false} render={<a href={wa} target="_blank" rel="noopener noreferrer" />}>
        WhatsApp
      </Button>
      <Button asChild variant="outline" size="sm" nativeButton={false} render={<a href={tw} target="_blank" rel="noopener noreferrer" />}>
        X
      </Button>
    </div>
  )
}