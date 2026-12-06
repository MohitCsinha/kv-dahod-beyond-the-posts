"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Calendar, Images } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BlurText } from "@/components/motion/blur-text"
import { SpotlightCard } from "@/components/motion/spotlight-card"
import { useArchiveSync } from "@/hooks/use-archive-sync"
import {
  getApprovedAlbums,
  getAlbumPhotoCount,
  type ArchiveAlbum,
} from "@/lib/archive-data"

export default function AlbumsPage() {
  const [albums, setAlbums] = useState<
    (ArchiveAlbum & { photoCount?: number })[]
  >(() => getApprovedAlbums())

  const refreshAlbums = useCallback(() => {
    fetch("/api/albums", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.albums) setAlbums(data.albums)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    refreshAlbums()
  }, [refreshAlbums])

  useArchiveSync(refreshAlbums)

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-black/10 py-14 sm:py-20 dark:border-white/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
              Curated Event Collections · {albums.length} Albums
            </p>
            <BlurText
              text="School Event Albums"
              as="h1"
              className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl lg:text-6xl"
            />
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Each album gathers approved photographs from a single Kendriya
              Vidyalaya Dahod event—preserving the full story beyond what was
              posted online.
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
            {albums.map((album) => {
              const count = album.photoCount ?? getAlbumPhotoCount(album.slug)
              return (
                <SpotlightCard
                  key={album.id}
                  className="group flex flex-col overflow-hidden rounded-sm border border-black/10 bg-card transition-colors hover:border-black/25 dark:border-white/10 dark:hover:border-white/25"
                >
                  <Link
                    href={`/gallery?album=${album.slug}`}
                    className="flex flex-1 flex-col"
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={album.coverUrl}
                        alt={album.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3 w-3" />
                          {album.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Images className="h-3 w-3" />
                          {count} {count === 1 ? "photo" : "photos"}
                        </span>
                      </div>

                      <h2 className="mt-3 font-serif text-2xl font-medium tracking-tight">
                        {album.title}
                      </h2>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {album.event}
                      </p>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {album.description}
                      </p>

                      <div className="mt-6 flex items-center gap-1.5 font-mono text-xs tracking-[0.14em] text-foreground uppercase">
                        <span>Open Album</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>
                  </Link>
                </SpotlightCard>
              )
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
