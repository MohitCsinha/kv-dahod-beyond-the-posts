"use client"

import { useEffect } from "react"
import Link from "next/link"
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  X,
  Camera,
  Calendar,
  FolderOpen,
} from "lucide-react"
import type { ArchivePhoto } from "@/lib/archive-data"

interface PhotoViewerProps {
  photos: ArchivePhoto[]
  currentIndex: number | null
  onClose: () => void
  onNavigate: (index: number) => void
}

export function PhotoViewer({
  photos,
  currentIndex,
  onClose,
  onNavigate,
}: PhotoViewerProps) {
  const isOpen = currentIndex !== null && photos[currentIndex] !== undefined
  const photo = isOpen ? photos[currentIndex] : null

  useEffect(() => {
    if (!isOpen || currentIndex === null) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") {
        onNavigate((currentIndex + 1) % photos.length)
      }
      if (e.key === "ArrowLeft") {
        onNavigate((currentIndex - 1 + photos.length) % photos.length)
      }
    }

    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, currentIndex, photos.length, onClose, onNavigate])

  if (!isOpen || !photo || currentIndex === null) return null

  const handleDownload = async () => {
    if (!photo.downloadPermitted) return
    try {
      const response = await fetch(photo.imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${photo.frameNumber}-${photo.title.toLowerCase().replace(/\s+/g, "-")}.jpg`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      window.open(photo.imageUrl, "_blank", "noopener,noreferrer")
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      className="fixed inset-0 z-50 flex flex-col bg-[#0A0A0C]/97 text-[#F2EFE9] backdrop-blur-md"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 font-mono text-xs text-white/70">
          <span>{photo.frameNumber}</span>
          <span className="text-white/30">/</span>
          <span>
            {currentIndex + 1} of {photos.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {photo.downloadPermitted ? (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-xs text-white transition-colors hover:bg-white hover:text-[#0A0A0C]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-white/60">
              <Lock className="h-3 w-3" />
              <span>Archival View Only</span>
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* Image Stage */}
        <div className="relative flex flex-1 items-center justify-center p-4 sm:p-8 lg:p-12">
          <button
            type="button"
            onClick={() =>
              onNavigate((currentIndex - 1 + photos.length) % photos.length)
            }
            aria-label="Previous photograph"
            className="absolute left-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/85 backdrop-blur-sm transition-colors hover:bg-white hover:text-black sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {photo.imageUrl.startsWith("data:video/") ||
          /\.(mp4|webm|mov)(\?|$)/i.test(photo.imageUrl) ? (
            <video
              src={photo.imageUrl}
              controls
              autoPlay
              className="max-h-[65vh] w-auto max-w-full rounded-sm object-contain shadow-2xl lg:max-h-[80vh]"
            />
          ) : (
            <img
              src={photo.imageUrl}
              alt={photo.title}
              className="max-h-[65vh] w-auto max-w-full rounded-sm object-contain shadow-2xl lg:max-h-[80vh]"
            />
          )}

          <button
            type="button"
            onClick={() => onNavigate((currentIndex + 1) % photos.length)}
            aria-label="Next photograph"
            className="absolute right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/85 backdrop-blur-sm transition-colors hover:bg-white hover:text-black sm:right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Metadata Sidebar */}
        <aside className="w-full shrink-0 border-t border-white/10 bg-[#111114] p-6 lg:w-96 lg:overflow-y-auto lg:border-t-0 lg:border-l">
          <span className="font-mono text-[11px] tracking-[0.2em] text-amber-300/80 uppercase">
            {photo.event}
          </span>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-white">
            {photo.category}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            {photo.caption}
          </p>

          <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-xs">
            <div className="flex items-start gap-3">
              <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-white/45" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                  Album
                </p>
                <Link
                  href={`/gallery?album=${photo.albumSlug}`}
                  onClick={onClose}
                  className="mt-0.5 inline-block text-sm text-white underline-offset-4 hover:underline"
                >
                  {photo.albumTitle}
                </Link>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-white/45" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                  Event &amp; Date
                </p>
                <p className="mt-0.5 text-sm text-white/90">
                  {photo.event} · {photo.date}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Camera className="mt-0.5 h-4 w-4 shrink-0 text-white/45" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                  Photographed By
                </p>
                <p className="mt-0.5 text-sm text-white/90">
                  {photo.photographer}
                </p>
                {photo.camera && (
                  <p className="mt-0.5 font-mono text-[11px] text-white/50">
                    {photo.camera}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            <Link
              href={`/contact?frame=${photo.frameNumber}`}
              onClick={onClose}
              className="font-mono text-[11px] tracking-[0.14em] text-white/55 uppercase transition-colors hover:text-white"
            >
              Request correction or removal →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
