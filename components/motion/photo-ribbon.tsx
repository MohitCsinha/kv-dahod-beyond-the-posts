"use client"

import { useState } from "react"
import { Lock } from "lucide-react"
import type { ArchivePhoto } from "@/lib/archive-data"

interface PhotoRibbonProps {
  photos: ArchivePhoto[]
  onSelectPhoto: (index: number) => void
}

export function PhotoRibbon({ photos, onSelectPhoto }: PhotoRibbonProps) {
  const [paused, setPaused] = useState(false)

  // Duplicate list for seamless infinite loop
  const trackPhotos = [...photos, ...photos]

  return (
    <div
      className="relative overflow-hidden py-4 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Left & Right edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#F7F5F0] to-transparent sm:w-28 dark:from-[#0C0C0E]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#F7F5F0] to-transparent sm:w-28 dark:from-[#0C0C0E]" />

      {/* Ribbon Track 1 (Leftward) */}
      <div
        className="flex w-max gap-5 will-change-transform"
        style={{
          animation: "ribbon-scroll 38s linear infinite",
          animationPlayState: paused ? "paused" : "running",
        }}
      >
        {trackPhotos.map((photo, idx) => {
          const originalIndex = idx % photos.length
          return (
            <button
              key={`${photo.id}-row1-${idx}`}
              type="button"
              onClick={() => onSelectPhoto(originalIndex)}
              className="group relative w-72 shrink-0 overflow-hidden rounded-sm border border-black/10 bg-card text-left transition-all duration-300 hover:-translate-y-1 hover:border-black/30 sm:w-80 dark:border-white/10 dark:hover:border-white/30"
            >
              <div className="aspect-[16/10] overflow-hidden bg-black/10">
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <p className="truncate font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  {photo.category}
                </p>
                {!photo.downloadPermitted && (
                  <Lock className="ml-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                )}
              </div>
            </button>
          )
        })}
      </div>

      <style jsx>{`
        @keyframes ribbon-scroll {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  )
}
