"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CheckCircle2, LogOut, Upload, User } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import {
  CATEGORIES,
  getApprovedAlbums,
  type ArchiveAlbum,
  type PhotoCategory,
} from "@/lib/archive-data"

interface SessionUser {
  id: string
  email: string
  name: string
  role: string
}

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [albums, setAlbums] = useState<ArchiveAlbum[]>(() => getApprovedAlbums())
  const [categories, setCategories] = useState<string[]>([...CATEGORIES])

  const [title, setTitle] = useState("")
  const [caption, setCaption] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [category, setCategory] = useState<PhotoCategory>("Campus Life")
  const [albumSlug, setAlbumSlug] = useState("annual-day-2026")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setUser(data.user)
        }
      })
      .finally(() => setLoading(false))

    fetch("/api/albums", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.albums?.length) {
          setAlbums(data.albums)
          setAlbumSlug(data.albums[0].slug)
        }
      })
      .catch(() => {})

    fetch("/api/categories", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.categories?.length) {
          setCategories(data.categories)
          setCategory(data.categories[0] as PhotoCategory)
        }
      })
      .catch(() => {})
  }, [])

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
    router.push("/")
    router.refresh()
  }

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) {
      setError("Please select a photograph from your device.")
      return
    }
    setSubmitting(true)
    setError(null)
    setSubmitted(false)
    try {
      const fd = new FormData()
      fd.append("file", selectedFile)
      const upRes = await fetch("/api/contributions/upload", {
        method: "POST",
        body: fd,
      })
      const upData = await upRes.json()
      if (!upRes.ok) {
        setError(upData?.error || "Failed to upload image.")
        return
      }

      const res = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          caption,
          imageUrl: upData.imageUrl,
          category,
          albumSlug,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Failed to submit photograph.")
        return
      }
      setSubmitted(true)
      setTitle("")
      setCaption("")
      setSelectedFile(null)
      setPreviewUrl(null)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <p className="font-mono text-xs text-muted-foreground">
            Loading profile...
          </p>
        ) : !user ? (
          <div className="rounded-sm border border-black/10 bg-card p-8 text-center dark:border-white/10">
            <h1 className="font-serif text-3xl font-medium">
              Sign In Required
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Please sign in or create an account to view your profile and
              contribute photographs.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block rounded-full bg-foreground px-6 py-2.5 font-mono text-xs tracking-[0.16em] text-background uppercase"
            >
              Sign In / Sign Up
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Profile Header */}
            <div className="flex flex-col justify-between gap-4 rounded-sm border border-black/10 bg-card p-6 sm:flex-row sm:items-center dark:border-white/10">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-black/15 dark:border-white/15">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl font-medium">
                    {user.name}
                  </h1>
                  <p className="font-mono text-xs text-muted-foreground">
                    {user.email} · {user.role.replace("_", " ")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-4 py-2 font-mono text-xs uppercase hover:bg-foreground hover:text-background dark:border-white/15"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Contribute Photograph */}
            <form
              onSubmit={handleContribute}
              className="space-y-5 rounded-sm border border-black/10 bg-card p-6 sm:p-8 dark:border-white/10"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                <Upload className="h-3.5 w-3.5" />
                <span>Contribute a Photograph</span>
              </div>
              <h2 className="font-serif text-3xl font-medium">
                Submit an Unposted Frame
              </h2>
              <p className="text-sm text-muted-foreground">
                Submitted photographs are credited to{" "}
                <strong className="text-foreground">{user.name}</strong> and
                remain unpublished until reviewed by the archive team.
              </p>

              {submitted && (
                <div className="flex items-center gap-2 rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-600 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Thank you! Your photograph has been submitted for editorial
                    approval.
                  </span>
                </div>
              )}

              {error && (
                <p className="rounded-sm border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                  {error}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Photograph Title"
                  className="h-10 rounded-sm border border-black/15 bg-transparent px-3 text-sm outline-none focus:border-foreground dark:border-white/15"
                />
                <input
                  type="file"
                  accept="image/*,video/*"
                  required
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null
                    setSelectedFile(file)
                    setPreviewUrl(file ? URL.createObjectURL(file) : null)
                  }}
                  className="h-10 rounded-sm border border-black/15 bg-transparent px-3 py-2 text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-foreground file:px-3 file:py-1 file:font-mono file:text-[10px] file:text-background file:uppercase dark:border-white/15"
                />
              </div>

              {previewUrl && (
                <div className="overflow-hidden rounded-sm border border-black/10 dark:border-white/10">
                  <img
                    src={previewUrl}
                    alt="Selected preview"
                    className="max-h-56 w-auto object-contain"
                  />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={albumSlug}
                  onChange={(e) => setAlbumSlug(e.target.value)}
                  className="h-10 rounded-sm border border-black/15 bg-[#F7F5F0] px-3 text-sm dark:border-white/15 dark:bg-[#0C0C0E]"
                >
                  {albums.map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.title}
                    </option>
                  ))}
                </select>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as PhotoCategory)
                  }
                  className="h-10 rounded-sm border border-black/15 bg-[#F7F5F0] px-3 text-sm dark:border-white/15 dark:bg-[#0C0C0E]"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={3}
                required
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a short caption or story behind this photograph..."
                className="w-full rounded-sm border border-black/15 bg-transparent p-3 text-sm outline-none focus:border-foreground dark:border-white/15"
              />

              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-foreground px-6 py-2.5 font-mono text-xs tracking-[0.16em] text-background uppercase hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit for Approval"}
              </button>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
