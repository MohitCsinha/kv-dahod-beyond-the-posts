"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BlurText } from "@/components/motion/blur-text"
import { PhotoRibbon } from "@/components/motion/photo-ribbon"
import { PhotoViewer } from "@/components/photo-viewer"
import { useArchiveSync } from "@/hooks/use-archive-sync"
import { getFeaturedPhotos, type ArchivePhoto } from "@/lib/archive-data"

export default function HomePage() {
  const [featuredPhotos, setFeaturedPhotos] = useState<ArchivePhoto[]>(() =>
    getFeaturedPhotos()
  )
  const [announcement, setAnnouncement] = useState<string | null>(null)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  const refreshHome = useCallback(() => {
    fetch("/api/photos?featured=true", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.photos) setFeaturedPhotos(data.photos)
      })
      .catch(() => {})

    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings?.announcement !== undefined) {
          setAnnouncement(data.settings.announcement)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    refreshHome()
  }, [refreshHome])

  useArchiveSync(refreshHome)

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {announcement && (
        <div className="border-b border-black/10 bg-[#111114] px-4 py-2 text-center font-mono text-[11px] tracking-[0.12em] text-amber-300/90 dark:border-white/10">
          {announcement}
        </div>
      )}

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="relative overflow-hidden border-b border-black/10 bg-[#111114] text-[#F2EFE9] dark:border-white/10">
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, rgba(217, 179, 118, 0.25), transparent 45%), radial-gradient(circle at 80% 70%, rgba(120, 140, 180, 0.18), transparent 45%)",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] tracking-[0.26em] text-amber-300/85 uppercase">
                Kendriya Vidyalaya Dahod · Digital Photography Archive
              </p>

              <BlurText
                text="KV DAHOD — BEYOND THE POSTS"
                as="h1"
                className="mt-5 font-serif text-4xl leading-[1.05] font-medium tracking-tight text-white sm:text-6xl lg:text-7xl"
              />

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                A quiet, permanent home for school photographs that never made
                it to social feeds—preserving unscripted assemblies, backstage
                rehearsals, and shared campus memories.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F2EFE9] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#111114] uppercase transition-transform hover:scale-[1.02]"
                >
                  <span>Explore the Gallery</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/albums"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-medium tracking-[0.16em] text-white uppercase transition-colors hover:bg-white/10"
                >
                  <span>Browse Albums</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>

      <Footer />

      <PhotoViewer
        photos={featuredPhotos}
        currentIndex={viewerIndex}
        onClose={() => setViewerIndex(null)}
        onNavigate={(idx) => setViewerIndex(idx)}
      />
    </div>
  )
}
