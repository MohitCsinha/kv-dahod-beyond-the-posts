"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Lock, Search, X } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PhotoViewer } from "@/components/photo-viewer"
import { BlurText } from "@/components/motion/blur-text"
import { useArchiveSync } from "@/hooks/use-archive-sync"
import {
  CATEGORIES,
  getApprovedAlbums,
  getApprovedPhotos,
  type ArchiveAlbum,
  type ArchivePhoto,
  type PhotoCategory,
} from "@/lib/archive-data"

const PAGE_SIZE = 6

function GalleryContent() {
  const searchParams = useSearchParams()
  const initialAlbum = searchParams.get("album") ?? "All"
  const initialEvent = searchParams.get("event") ?? "All"

  const [allPhotos, setAllPhotos] = useState<ArchivePhoto[]>(() =>
    getApprovedPhotos()
  )
  const [albums, setAlbums] = useState<ArchiveAlbum[]>(() =>
    getApprovedAlbums()
  )
  const [categories, setCategories] = useState<string[]>([...CATEGORIES])

  const refreshGallery = useCallback(() => {
    fetch("/api/photos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.photos) setAllPhotos(data.photos)
      })
      .catch(() => {})

    fetch("/api/albums", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.albums) setAlbums(data.albums)
      })
      .catch(() => {})

    fetch("/api/categories", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.categories) setCategories(data.categories)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    refreshGallery()
  }, [refreshGallery])

  useArchiveSync(refreshGallery)

  const events = useMemo(
    () => Array.from(new Set(allPhotos.map((p) => p.event))),
    [allPhotos]
  )

  const [selectedCategory, setSelectedCategory] = useState<
    PhotoCategory | "All"
  >("All")
  const [selectedEvent, setSelectedEvent] = useState<string>(initialEvent)
  const [selectedAlbum, setSelectedAlbum] = useState<string>(initialAlbum)
  const [searchQuery, setSearchQuery] = useState("")
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allPhotos.filter((photo) => {
      if (selectedCategory !== "All" && photo.category !== selectedCategory) {
        return false
      }
      if (selectedEvent !== "All" && photo.event !== selectedEvent) {
        return false
      }
      if (selectedAlbum !== "All" && photo.albumSlug !== selectedAlbum) {
        return false
      }
      if (q) {
        const haystack =
          `${photo.title} ${photo.caption} ${photo.event} ${photo.albumTitle} ${photo.photographer} ${photo.frameNumber}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [allPhotos, selectedCategory, selectedEvent, selectedAlbum, searchQuery])

  const visiblePhotos = filteredPhotos.slice(0, visibleCount)
  const hasMore = visibleCount < filteredPhotos.length
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!hasMore || !loadMoreRef.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => c + PAGE_SIZE)
        }
      },
      { rootMargin: "240px" }
    )
    observer.observe(loadMoreRef.current)
    return () => observer.disconnect()
  }, [hasMore])

  const clearFilters = () => {
    setSelectedCategory("All")
    setSelectedEvent("All")
    setSelectedAlbum("All")
    setSearchQuery("")
    setVisibleCount(PAGE_SIZE)
  }

  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedEvent !== "All" ||
    selectedAlbum !== "All" ||
    searchQuery.trim() !== ""

  return (
    <>
      <section className="border-b border-black/10 py-14 sm:py-20 dark:border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
            Approved Archive · {allPhotos.length} Frames
          </p>
          <BlurText
            text="The Photography Gallery"
            as="h1"
            className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl lg:text-6xl"
          />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every photograph shown here has been reviewed and approved for the
            KV Dahod archive. Click any frame to open the darkroom viewer.
          </p>

          {/* Search & Filters */}
          <div className="mt-10 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setVisibleCount(PAGE_SIZE)
                  }}
                  placeholder="Search by title, caption, event, or photographer..."
                  className="h-11 w-full rounded-full border border-black/15 bg-transparent pr-4 pl-10 text-sm outline-none transition-colors focus:border-foreground dark:border-white/15"
                />
              </div>

              <select
                value={selectedEvent}
                onChange={(e) => {
                  setSelectedEvent(e.target.value)
                  setVisibleCount(PAGE_SIZE)
                }}
                aria-label="Filter by event"
                className="h-11 rounded-full border border-black/15 bg-[#F7F5F0] px-4 text-sm outline-none dark:border-white/15 dark:bg-[#0C0C0E]"
              >
                <option value="All">All Events</option>
                {events.map((ev) => (
                  <option key={ev} value={ev}>
                    {ev}
                  </option>
                ))}
              </select>

              <select
                value={selectedAlbum}
                onChange={(e) => {
                  setSelectedAlbum(e.target.value)
                  setVisibleCount(PAGE_SIZE)
                }}
                aria-label="Filter by album"
                className="h-11 rounded-full border border-black/15 bg-[#F7F5F0] px-4 text-sm outline-none dark:border-white/15 dark:bg-[#0C0C0E]"
              >
                <option value="All">All Albums</option>
                {albums.map((alb) => (
                  <option key={alb.slug} value={alb.slug}>
                    {alb.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All")
                  setVisibleCount(PAGE_SIZE)
                }}
                className={`rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                  selectedCategory === "All"
                    ? "bg-foreground text-background"
                    : "border border-black/15 text-muted-foreground hover:text-foreground dark:border-white/15"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat as PhotoCategory)
                    setVisibleCount(PAGE_SIZE)
                  }}
                  className={`rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                    selectedCategory === cat
                      ? "bg-foreground text-background"
                      : "border border-black/15 text-muted-foreground hover:text-foreground dark:border-white/15"
                  }`}
                >
                  {cat}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Masonry Grid */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {visiblePhotos.length === 0 ? (
            <div className="rounded-sm border border-dashed border-black/15 py-20 text-center dark:border-white/15">
              <p className="font-serif text-2xl">No matching photographs</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try clearing your filters or searching for another event.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-full border border-black/15 px-5 py-2 font-mono text-xs uppercase hover:bg-foreground hover:text-background dark:border-white/15"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
                {visiblePhotos.map((photo, index) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setViewerIndex(index)}
                    className="group relative block w-full break-inside-avoid overflow-hidden rounded-sm border border-black/10 bg-card text-left transition-all hover:border-black/30 dark:border-white/10 dark:hover:border-white/30"
                  >
                    <div className="overflow-hidden">
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                      <span>{photo.category}</span>
                      {!photo.downloadPermitted && (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" />
                          View Only
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {hasMore && (
                <div
                  ref={loadMoreRef}
                  className="mt-10 py-4 text-center font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
                >
                  Loading more frames...
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <PhotoViewer
        photos={visiblePhotos}
        currentIndex={viewerIndex}
        onClose={() => setViewerIndex(null)}
        onNavigate={(idx) => setViewerIndex(idx)}
      />
    </>
  )
}

export default function GalleryPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-20 font-mono text-xs text-muted-foreground">
              Loading archive...
            </div>
          }
        >
          <GalleryContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
