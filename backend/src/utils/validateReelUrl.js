// src/utils/validateReelUrl.js

const IG_REEL = /^https?:\/\/(www\.)?instagram\.com\/(reel|reels)\/[\w-]+\/?/i
const YT_SHORTS = /^https?:\/\/(www\.)?(youtube\.com\/shorts\/|youtu\.be\/)[\w-]+/i
const YT_WATCH = /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[\w-]+/i
const TIKTOK = /^https?:\/\/(www\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/i
const FACEBOOK_REEL = /^https?:\/\/(www\.)?facebook\.com\/reel\/\d+/i
const DIRECT_VIDEO = /\.(mp4|webm|mov|m4v)(\?.*)?$/i

export function detectReelType(url) {
  if (IG_REEL.test(url)) return "instagram"
  if (YT_SHORTS.test(url) || YT_WATCH.test(url)) return "youtube"
  if (TIKTOK.test(url)) return "tiktok"
  if (FACEBOOK_REEL.test(url)) return "facebook"
  if (DIRECT_VIDEO.test(url)) return "direct"
  return null
}

/**
 * Verify the reel exists / is reachable.
 * Returns { valid: boolean, type: string, reason?: string, meta?: {} }
 */
export async function verifyReelUrl(rawUrl) {
  let url
  try {
    url = new URL(rawUrl.trim())
  } catch {
    return { valid: false, reason: "Invalid URL format." }
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    return { valid: false, reason: "Only http(s) links are allowed." }
  }

  const type = detectReelType(url.href)
  if (!type) {
    return {
      valid: false,
      reason:
        "Unsupported link. Please paste an Instagram Reel, YouTube Short, TikTok, Facebook Reel, or direct video URL.",
    }
  }

  try {
    switch (type) {
      case "youtube":
        return await verifyYouTube(url.href)
      case "tiktok":
        return await verifyTikTok(url.href)
      case "instagram":
        return await verifyInstagram(url.href)
      case "facebook":
        return await verifyFacebook(url.href)
      case "direct":
        return await verifyDirectVideo(url.href)
      default:
        return { valid: false, reason: "Unsupported platform." }
    }
  } catch (err) {
    // Network/timeout — treat as unverifiable but not necessarily invalid
    return {
      valid: false,
      type,
      reason: "Could not reach the link. Please check it and try again.",
    }
  }
}

/* ── Platform-specific checks ─────────────────────────── */

async function fetchWithTimeout(url, opts = {}, ms = 6000) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal })
  } finally {
    clearTimeout(t)
  }
}

async function verifyYouTube(href) {
  // Public oEmbed endpoint — confirms the video exists and is public
  const oembed = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    href
  )}&format=json`
  const res = await fetchWithTimeout(oembed)
  if (!res.ok) {
    return {
      valid: false,
      type: "youtube",
      reason: "This YouTube video is private, removed, or not a valid video.",
    }
  }
  const meta = await res.json()
  return {
    valid: true,
    type: "youtube",
    meta: { title: meta.title, author: meta.author_name },
  }
}

async function verifyTikTok(href) {
  const oembed = `https://www.tiktok.com/oembed?url=${encodeURIComponent(href)}`
  const res = await fetchWithTimeout(oembed)
  if (!res.ok) {
    return {
      valid: false,
      type: "tiktok",
      reason: "This TikTok video is unavailable or private.",
    }
  }
  const meta = await res.json()
  return {
    valid: true,
    type: "tiktok",
    meta: { title: meta.title, author: meta.author_name },
  }
}

async function verifyInstagram(href) {
  // Instagram blocks unauthenticated oEmbed for many reels.
  // Fallback: do a HEAD/GET with a browser-like UA and check status.
  const res = await fetchWithTimeout(href, {
    method: "GET",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
      Accept: "text/html",
    },
    redirect: "follow",
  })

  if (res.status === 404) {
    return {
      valid: false,
      type: "instagram",
      reason: "Instagram reel not found.",
    }
  }
  // Instagram often returns 200 even for login walls, so 200 is our best signal.
  if (!res.ok && res.status !== 999) {
    return {
      valid: false,
      type: "instagram",
      reason: "Could not verify this Instagram reel.",
    }
  }
  return { valid: true, type: "instagram" }
}

async function verifyFacebook(href) {
  // Facebook oEmbed is generally not open; check page responds
  const res = await fetchWithTimeout(href, {
    method: "GET",
    headers: { "User-Agent": "Mozilla/5.0" },
    redirect: "follow",
  })
  if (!res.ok) {
    return {
      valid: false,
      type: "facebook",
      reason: "Facebook reel not found or not public.",
    }
  }
  return { valid: true, type: "facebook" }
}

async function verifyDirectVideo(href) {
  // HEAD to check content type and reachability
  const res = await fetchWithTimeout(href, { method: "HEAD" })
  if (!res.ok) {
    return {
      valid: false,
      type: "direct",
      reason: "Video file is not reachable.",
    }
  }
  const ct = res.headers.get("content-type") || ""
  if (!ct.startsWith("video/")) {
    return {
      valid: false,
      type: "direct",
      reason: "Link does not point to a video file.",
    }
  }
  return {
    valid: true,
    type: "direct",
    meta: { contentType: ct, size: res.headers.get("content-length") },
  }
}