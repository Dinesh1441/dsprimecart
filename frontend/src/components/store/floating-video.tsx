"use client"

import { useRef, useState } from "react"
import { Maximize2, X, Volume2, VolumeX } from "lucide-react"

interface FloatingVideoProps {
  src: string
  poster?: string
  title?: string
}

export function FloatingVideo({
  src,
  poster,
  title = "Watch how it works",
}: FloatingVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [expanded, setExpanded] = useState(false)

  function toggleMute(e: React.MouseEvent) {
    e.stopPropagation()
    const el = videoRef.current
    if (!el) return
    el.muted = !el.muted
    setMuted(el.muted)
  }

  return (
    <>
      {/* Floating video (right middle) */}
      <div className="fixed right-4 bottom-3 md:top-3/4 -translate-y-1/2 z-40  md:flex flex-col items-end gap-2">
        <div className="relative w-18 lg:w-24 overflow-hidden rounded-md   md:rounded-xl shadow-lg bg-black group">
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            muted
            autoPlay
            loop
            playsInline
            preload="metadata"
            className="w-full aspect-[9/16] object-cover"
          />

          {/* Mute toggle */}
          <button
            onClick={toggleMute}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className="absolute top-2 flex justify-center items-center right-2 h-7 w-7 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur"
          >
            {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          </button>

          {/* Maximize button */}
          <button
            onClick={() => setExpanded(true)}
            aria-label="Expand video"
            className="absolute top-2 left-2 h-7 w-7 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur opacity-0 justify-center items-center flex group-hover:opacity-100 transition-opacity"
          >
            <Maximize2 className="h-3 w-3" />
          </button>

          {/* Click anywhere on video to expand */}
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label="Expand video"
            className="absolute inset-0 cursor-zoom-in"
          />
        </div>
      </div>

      {/* Expanded modal */}
      {expanded && (
        <div
          className="fixed  inset-0 z-[100] flex items-center justify-center  p-4"
          onClick={() => setExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <button

            onClick={() => setExpanded(false)}
            aria-label="Close video"
            className="absolute right-4 top-4 h-10 w-10 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="w-full h-full bg-black  absolute opacity-80"></div>

          <div
            className="z-[101] max-h-full max-w-full overflow-hidden rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              src={src}
              poster={poster}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[90vh] md:max-h-[80vh] rounded-lg bg-black"
            />
            {/* <p className="mt-3 text-center text-sm text-white/70">{title}</p> */}
          </div>
        </div>
      )}
    </>
  )
}