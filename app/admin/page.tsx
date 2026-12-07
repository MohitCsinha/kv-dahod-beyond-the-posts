"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  Activity,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  Unlock,
  Upload,
  X,
} from "lucide-react"
import type { ArchiveAlbum, ArchivePhoto, PhotoCategory } from "@/lib/archive-data"
import { CATEGORIES } from "@/lib/archive-data"
import { notifyArchiveUpdated } from "@/hooks/use-archive-sync"

type AdminTab =
  | "overview"
  | "photos"
  | "albums"
  | "content"
  | "privacy"
  | "activity"

interface AdminUser {
  id: string
  email: string
  name: string
  role: string
}

interface ArchiveRequest {
  id: string
  type: "general" | "correction" | "removal"
  name: string
  email: string
  frameNumber?: string
  message: string
  status: "pending" | "resolved" | "dismissed"
  createdAt: string
}

interface ActivityLog {
  id: string
  actorEmail: string
  action: string
  targetType: string
  details: string
  timestamp: string
}

interface SiteSettings {
  announcement: string
  aboutLead: string
  contactEmail: string
  campusLocation: string
  instagramUrl?: string
  youtubeUrl?: string
  twitterUrl?: string
}

export default function AdminDashboardPage() {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [loginEmail, setLoginEmail] = useState("admin@kvdahod.edu.in")
  const [loginPassword, setLoginPassword] = useState("")
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)

  const [activeTab, setActiveTab] = useState<AdminTab>("overview")
  const [photos, setPhotos] = useState<ArchivePhoto[]>([])
  const [albums, setAlbums] = useState<(ArchiveAlbum & { photoCount?: number })[]>([])
  const [requests, setRequests] = useState<ArchiveRequest[]>([])
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [settings, setSettings] = useState<SiteSettings>({
    announcement: "",
    aboutLead: "",
    contactEmail: "",
    campusLocation: "",
  })
  const [categories, setCategories] = useState<string[]>([...CATEGORIES])
  const [newCategoryName, setNewCategoryName] = useState("")
  const [newAlbumCoverFile, setNewAlbumCoverFile] = useState<File | null>(null)

  // Photo filters & modals
  const [photoFilter, setPhotoFilter] = useState<"all" | "published" | "pending">("all")
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([])
  const [bulkBusy, setBulkBusy] = useState(false)
  const [previewPhoto, setPreviewPhoto] = useState<ArchivePhoto | null>(null)
  const [editingPhoto, setEditingPhoto] = useState<ArchivePhoto | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{
    type: "photo" | "album"
    id: string
    label: string
  } | null>(null)

  // Multi-upload state
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploadFiles, setUploadFiles] = useState<FileList | null>(null)
  const [uploadAlbumSlug, setUploadAlbumSlug] = useState("")
  const [uploadCategory, setUploadCategory] = useState<PhotoCategory>("Campus Life")
  const [uploadPhotographer, setUploadPhotographer] = useState("")
  const [uploadDownloadPermitted, setUploadDownloadPermitted] = useState(true)
  const [uploading, setUploading] = useState(false)

  // New album state
  const [newAlbumOpen, setNewAlbumOpen] = useState(false)
  const [newAlbumTitle, setNewAlbumTitle] = useState("")
  const [newAlbumEvent, setNewAlbumEvent] = useState("")
  const [newAlbumDate, setNewAlbumDate] = useState("")
  const [newAlbumDesc, setNewAlbumDesc] = useState("")
  const [newAlbumCover, setNewAlbumCover] = useState(
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=85"
  )

  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    notifyArchiveUpdated()
    setToast(msg)
    setTimeout(() => setToast(null), 3500)
  }

  const loadAllData = useCallback(async () => {
    const [pRes, aRes, rRes, lRes, sRes, cRes] = await Promise.all([
      fetch("/api/photos?includeUnapproved=true"),
      fetch("/api/albums?includeUnapproved=true"),
      fetch("/api/requests"),
      fetch("/api/logs"),
      fetch("/api/settings"),
      fetch("/api/categories"),
    ])

    if (pRes.ok) {
      const pData = await pRes.json()
      setPhotos(pData.photos || [])
    }
    if (aRes.ok) {
      const aData = await aRes.json()
      setAlbums(aData.albums || [])
      if (aData.albums?.length && !uploadAlbumSlug) {
        setUploadAlbumSlug(aData.albums[0].slug)
      }
    }
    if (rRes.ok) {
      const rData = await rRes.json()
      setRequests(rData.requests || [])
    }
    if (lRes.ok) {
      const lData = await lRes.json()
      setLogs(lData.logs || [])
    }
    if (sRes.ok) {
      const sData = await sRes.json()
      if (sData.settings) setSettings(sData.settings)
    }
    if (cRes.ok) {
      const cData = await cRes.json()
      if (cData.categories) setCategories(cData.categories)
    }
  }, [uploadAlbumSlug])

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setUser(data.user)
          loadAllData()
        }
      })
      .finally(() => setCheckingAuth(false))
  }, [loadAllData])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoggingIn(true)
    setLoginError(null)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        setLoginError(data?.error || "Sign-in failed.")
        return
      }
      setUser(data.user)
      await loadAllData()
    } catch {
      setLoginError("Network error.")
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
  }

  const patchPhoto = async (
    id: string,
    payload: Partial<ArchivePhoto>,
    successMsg: string
  ) => {
    const res = await fetch(`/api/photos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      showToast(successMsg)
      await loadAllData()
    }
  }

  const handleMultiUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!uploadFiles || uploadFiles.length === 0 || !uploadAlbumSlug) return
    setUploading(true)
    try {
      for (const file of Array.from(uploadFiles)) {
        const fd = new FormData()
        fd.append("file", file)
        const upRes = await fetch("/api/upload", { method: "POST", body: fd })
        if (!upRes.ok) continue
        const { imageUrl } = await upRes.json()

        const cleanTitle = `${uploadCategory} Frame`
        await fetch("/api/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: cleanTitle,
            caption: `Captured for ${uploadCategory}.`,
            imageUrl,
            category: uploadCategory,
            albumSlug: uploadAlbumSlug,
            photographer: uploadPhotographer || "Archive Team",
            downloadPermitted: uploadDownloadPermitted,
          }),
        })
      }
      setUploadOpen(false)
      setUploadFiles(null)
      showToast("Photographs uploaded as unpublished drafts.")
      await loadAllData()
    } finally {
      setUploading(false)
    }
  }

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault()
    let coverUrl = newAlbumCover
    if (newAlbumCoverFile) {
      const fd = new FormData()
      fd.append("file", newAlbumCoverFile)
      const upRes = await fetch("/api/upload", { method: "POST", body: fd })
      if (upRes.ok) {
        const upData = await upRes.json()
        coverUrl = upData.imageUrl
      }
    }

    const res = await fetch("/api/albums", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newAlbumTitle,
        event: newAlbumEvent,
        date: newAlbumDate,
        description: newAlbumDesc,
        coverUrl,
        approved: true,
      }),
    })
    if (res.ok) {
      setNewAlbumOpen(false)
      setNewAlbumTitle("")
      setNewAlbumEvent("")
      setNewAlbumDate("")
      setNewAlbumDesc("")
      setNewAlbumCoverFile(null)
      showToast("Album created.")
      await loadAllData()
    }
  }

  const [updatingCoverId, setUpdatingCoverId] = useState<string | null>(null)

  const compressCoverImage = (file: File): Promise<File> =>
    new Promise((resolve) => {
      const img = new Image()
      const url = URL.createObjectURL(file)
      img.onload = () => {
        const maxW = 1200
        const scale = img.width > maxW ? maxW / img.width : 1
        const canvas = document.createElement("canvas")
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          URL.revokeObjectURL(url)
          resolve(file)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url)
            if (blob) {
              resolve(new File([blob], "cover.jpg", { type: "image/jpeg" }))
            } else {
              resolve(file)
            }
          },
          "image/jpeg",
          0.82
        )
      }
      img.onerror = () => {
        URL.revokeObjectURL(url)
        resolve(file)
      }
      img.src = url
    })

  const handleChangeAlbumCover = async (albumId: string, file: File) => {
    setUpdatingCoverId(albumId)
    try {
      const compressed = await compressCoverImage(file)
      const fd = new FormData()
      fd.append("file", compressed)
      const upRes = await fetch("/api/upload", { method: "POST", body: fd })
      if (!upRes.ok) {
        const err = await upRes.json().catch(() => ({}))
        showToast(err?.error || "Failed to upload cover image.")
        return
      }
      const { imageUrl } = await upRes.json()
      const res = await fetch(`/api/albums/${albumId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverUrl: imageUrl }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        showToast(err?.error || "Failed to save album cover.")
        return
      }
      setAlbums((prev) =>
        prev.map((a) => (a.id === albumId ? { ...a, coverUrl: imageUrl } : a))
      )
      showToast("Album cover updated.")
    } finally {
      setUpdatingCoverId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    const endpoint =
      confirmDelete.type === "photo"
        ? `/api/photos/${confirmDelete.id}`
        : `/api/albums/${confirmDelete.id}`
    const res = await fetch(endpoint, { method: "DELETE" })
    if (res.ok) {
      showToast(`Deleted ${confirmDelete.label}.`)
      setConfirmDelete(null)
      await loadAllData()
    }
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    })
    if (res.ok) {
      showToast("Site content & announcements updated.")
      await loadAllData()
    }
  }

  const handleUpdateRequestStatus = async (
    id: string,
    status: "resolved" | "dismissed" | "pending"
  ) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      showToast(`Request marked as ${status}.`)
      await loadAllData()
    }
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0C0C0E] font-mono text-xs text-white/60">
        Verifying administrator session...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0C0C0E] px-4 text-[#F2EFE9]">
        <div className="w-full max-w-md rounded-sm border border-white/10 bg-[#131317] p-8">
          <p className="font-mono text-[10px] tracking-[0.22em] text-amber-300/80 uppercase">
            KV DAHOD — BEYOND THE POSTS
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium">
            Administrator Sign-In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-white/60">
            Authorized personnel only. All administrative actions are logged.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm outline-none focus:border-white/50"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm outline-none focus:border-white/50"
              />
            </div>

            {loginError && (
              <p className="rounded-sm border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#F2EFE9] py-2.5 font-mono text-xs font-medium tracking-[0.16em] text-[#0C0C0E] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loggingIn ? "Signing In..." : "Enter Dashboard"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              href="/"
              className="font-mono text-[11px] text-white/50 hover:text-white"
            >
              ← Return to Public Archive
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const publishedCount = photos.filter((p) => p.approved).length
  const pendingCount = photos.filter((p) => !p.approved).length
  const pendingRequestsCount = requests.filter((r) => r.status === "pending").length

  const filteredPhotos = photos.filter((p) => {
    if (photoFilter === "published") return p.approved
    if (photoFilter === "pending") return !p.approved
    return true
  })

  const allFilteredSelected =
    filteredPhotos.length > 0 &&
    filteredPhotos.every((p) => selectedPhotoIds.includes(p.id))

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedPhotoIds([])
    } else {
      setSelectedPhotoIds(filteredPhotos.map((p) => p.id))
    }
  }

  const toggleSelectPhoto = (id: string) => {
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const runBulkPatch = async (
    payload: Partial<ArchivePhoto>,
    successMsg: string
  ) => {
    if (selectedPhotoIds.length === 0) return
    setBulkBusy(true)
    try {
      await Promise.all(
        selectedPhotoIds.map((id) =>
          fetch(`/api/photos/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        )
      )
      setSelectedPhotoIds([])
      showToast(successMsg)
      await loadAllData()
    } finally {
      setBulkBusy(false)
    }
  }

  const runBulkDelete = async () => {
    if (selectedPhotoIds.length === 0) return
    setBulkBusy(true)
    try {
      await Promise.all(
        selectedPhotoIds.map((id) =>
          fetch(`/api/photos/${id}`, { method: "DELETE" })
        )
      )
      setSelectedPhotoIds([])
      showToast("Deleted selected photographs.")
      await loadAllData()
    } finally {
      setBulkBusy(false)
    }
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: "photos",
      label: pendingCount > 0 ? `Photographs (${pendingCount} pending)` : "Photographs",
      icon: <ImageIcon className="h-4 w-4" />,
    },
    { id: "albums", label: "Albums", icon: <FolderOpen className="h-4 w-4" /> },
    { id: "content", label: "Content", icon: <FileText className="h-4 w-4" /> },
    { id: "privacy", label: "Privacy & Requests", icon: <ShieldAlert className="h-4 w-4" /> },
    { id: "activity", label: "Activity Log", icon: <Activity className="h-4 w-4" /> },
  ]

  return (
    <div className="min-h-screen bg-[#0C0C0E] text-[#F2EFE9]">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#111114] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl font-semibold">KV DAHOD</span>
            <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.16em] text-amber-300 uppercase">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-xs text-white/60 sm:inline">
              {user.email}
            </span>
            <Link
              href="/"
              className="font-mono text-xs text-white/70 hover:text-white"
            >
              Public Site ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-xs text-white/80 hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-56">
          <nav className="flex flex-wrap gap-1.5 lg:flex-col">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 rounded-sm px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${activeTab === item.id
                  ? "bg-[#F2EFE9] text-[#0C0C0E]"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          {toast && (
            <div className="mb-4 rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-emerald-300">
              {toast}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  {
                    label: "Total Photos",
                    value: photos.length,
                    onClick: () => {
                      setPhotoFilter("all")
                      setActiveTab("photos")
                    },
                  },
                  {
                    label: "Total Albums",
                    value: albums.length,
                    onClick: () => setActiveTab("albums"),
                  },
                  {
                    label: "Published",
                    value: publishedCount,
                    onClick: () => {
                      setPhotoFilter("published")
                      setActiveTab("photos")
                    },
                  },
                  {
                    label: "Pending / Draft",
                    value: pendingCount,
                    onClick: () => {
                      setPhotoFilter("pending")
                      setActiveTab("photos")
                    },
                  },
                  {
                    label: "Open Requests",
                    value: pendingRequestsCount,
                    onClick: () => setActiveTab("privacy"),
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={stat.onClick}
                    className="cursor-pointer rounded-sm border border-white/10 bg-[#131317] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-amber-300/40 active:scale-[0.98]"
                  >
                    <p className="font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-serif text-3xl font-medium">
                      {stat.value}
                    </p>
                  </button>
                ))}
              </div>

              <div className="rounded-sm border border-white/10 bg-[#131317] p-5">
                <h2 className="font-serif text-2xl font-medium">
                  Recent Administrative Activity
                </h2>
                <div className="mt-4 divide-y divide-white/10">
                  {logs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-col justify-between gap-1 py-3 text-xs sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="font-mono text-amber-300/90">
                          {log.action}
                        </span>{" "}
                        <span className="text-white/80">— {log.details}</span>
                      </div>
                      <span className="font-mono text-[10px] text-white/45">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PHOTOGRAPHS */}
          {activeTab === "photos" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  {(["all", "published", "pending"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setPhotoFilter(f)}
                      className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase ${photoFilter === f
                        ? "bg-[#F2EFE9] text-[#0C0C0E]"
                        : "border border-white/15 text-white/70"
                        }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setUploadOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F2EFE9] px-4 py-2 font-mono text-xs font-medium text-[#0C0C0E] uppercase"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Photos</span>
                </button>
              </div>

              {selectedPhotoIds.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-amber-300/30 bg-amber-300/10 px-4 py-2.5">
                  <span className="font-mono text-xs text-amber-200">
                    {selectedPhotoIds.length} selected
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() =>
                        runBulkPatch(
                          { approved: true },
                          "Approved & published selected photographs."
                        )
                      }
                      className="rounded-full bg-emerald-500/20 px-3 py-1 font-mono text-[10px] text-emerald-300 uppercase hover:bg-emerald-500/30"
                    >
                      Approve All
                    </button>
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() =>
                        runBulkPatch(
                          { approved: false },
                          "Unpublished selected photographs."
                        )
                      }
                      className="rounded-full bg-amber-500/20 px-3 py-1 font-mono text-[10px] text-amber-300 uppercase hover:bg-amber-500/30"
                    >
                      Unpublish All
                    </button>
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() =>
                        runBulkPatch(
                          { downloadPermitted: true },
                          "Allowed downloads for selected photographs."
                        )
                      }
                      className="rounded-full border border-white/20 px-3 py-1 font-mono text-[10px] text-white/80 uppercase hover:bg-white/10"
                    >
                      Allow Download
                    </button>
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() =>
                        runBulkPatch(
                          { downloadPermitted: false },
                          "Restricted downloads for selected photographs."
                        )
                      }
                      className="rounded-full border border-white/20 px-3 py-1 font-mono text-[10px] text-white/80 uppercase hover:bg-white/10"
                    >
                      Restrict Download
                    </button>
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={runBulkDelete}
                      className="rounded-full bg-red-500/20 px-3 py-1 font-mono text-[10px] text-red-300 uppercase hover:bg-red-500/30"
                    >
                      Delete Selected
                    </button>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto rounded-sm border border-white/10 bg-[#131317]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase">
                    <tr>
                      <th className="p-3">
                        <input
                          type="checkbox"
                          checked={allFilteredSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all photographs"
                          className="h-3.5 w-3.5 accent-amber-300"
                        />
                      </th>
                      <th className="p-3">Frame</th>
                      <th className="p-3">Title &amp; Album</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Download</th>
                      <th className="p-3">Featured</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredPhotos.map((photo) => (
                      <tr key={photo.id} className="hover:bg-white/[0.02]">
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selectedPhotoIds.includes(photo.id)}
                            onChange={() => toggleSelectPhoto(photo.id)}
                            aria-label={`Select ${photo.title}`}
                            className="h-3.5 w-3.5 accent-amber-300"
                          />
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setPreviewPhoto(photo)}
                            className="h-12 w-16 overflow-hidden rounded-sm border border-white/10"
                          >
                            <img
                              src={photo.imageUrl}
                              alt={photo.title}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        </td>
                        <td className="p-3">
                          <p className="font-medium text-white">{photo.title}</p>
                          <p className="font-mono text-[10px] text-white/50">
                            {photo.frameNumber} · {photo.albumTitle}
                          </p>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() =>
                              patchPhoto(
                                photo.id,
                                { approved: !photo.approved },
                                photo.approved
                                  ? "Photograph unpublished."
                                  : "Photograph approved & published."
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase ${photo.approved
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                              }`}
                          >
                            {photo.approved ? (
                              <>
                                <Eye className="h-3 w-3" /> Published
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" /> Pending
                              </>
                            )}
                          </button>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() =>
                              patchPhoto(
                                photo.id,
                                { downloadPermitted: !photo.downloadPermitted },
                                "Updated download permission."
                              )
                            }
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-white/75 hover:text-white"
                          >
                            {photo.downloadPermitted ? (
                              <>
                                <Unlock className="h-3.5 w-3.5 text-emerald-400" />{" "}
                                Allowed
                              </>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5 text-white/45" />{" "}
                                Restricted
                              </>
                            )}
                          </button>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() =>
                              patchPhoto(
                                photo.id,
                                { featured: !photo.featured },
                                "Updated featured status."
                              )
                            }
                            aria-label="Toggle featured"
                          >
                            <Star
                              className={`h-4 w-4 ${photo.featured
                                ? "fill-amber-300 text-amber-300"
                                : "text-white/30"
                                }`}
                            />
                          </button>
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingPhoto(photo)}
                              className="rounded-sm border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase hover:bg-white/10"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  type: "photo",
                                  id: photo.id,
                                  label: photo.title,
                                })
                              }
                              aria-label="Delete photograph"
                              className="rounded-sm border border-red-500/30 p-1.5 text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ALBUMS */}
          {activeTab === "albums" && (
            <div className="space-y-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setNewAlbumOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F2EFE9] px-4 py-2 font-mono text-xs font-medium text-[#0C0C0E] uppercase"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Album</span>
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {albums.map((alb) => (
                  <div
                    key={alb.id}
                    className="overflow-hidden rounded-sm border border-white/10 bg-[#131317]"
                  >
                    <div className="relative">
                      <img
                        src={alb.coverUrl}
                        alt={alb.title}
                        className="aspect-[16/9] w-full object-cover"
                      />
                      {updatingCoverId === alb.id && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/70 font-mono text-xs text-amber-300 uppercase">
                          Updating Cover...
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between font-mono text-[10px] text-white/50 uppercase">
                        <span>{alb.date}</span>
                        <span>{alb.photoCount ?? 0} frames</span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-xl font-medium">
                        {alb.title}
                      </h3>
                      <p className="mt-1 text-xs text-white/60">{alb.event}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch(`/api/albums/${alb.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ approved: !alb.approved }),
                            })
                            if (res.ok) {
                              showToast("Updated album visibility.")
                              await loadAllData()
                            }
                          }}
                          className="font-mono text-[10px] uppercase text-white/75 hover:text-white"
                        >
                          {alb.approved ? "Visible (Public)" : "Restricted"}
                        </button>
                        <label className="cursor-pointer font-mono text-[10px] text-amber-300 uppercase hover:underline">
                          Change Cover
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) handleChangeAlbumCover(alb.id, file)
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              type: "album",
                              id: alb.id,
                              label: alb.title,
                            })
                          }
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTENT */}
          {activeTab === "content" && (
            <div className="space-y-6">
              <div className="max-w-2xl rounded-sm border border-white/10 bg-[#131317] p-6">
                <h2 className="font-serif text-2xl font-medium">
                  Event Categories
                </h2>
                <p className="mt-1 text-xs text-white/60">
                  Add or remove event categories shown across the gallery and
                  upload forms.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 font-mono text-xs"
                    >
                      {cat}
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(
                            `/api/categories?name=${encodeURIComponent(cat)}`,
                            { method: "DELETE" }
                          )
                          if (res.ok) {
                            showToast(`Removed category "${cat}".`)
                            await loadAllData()
                          }
                        }}
                        className="text-white/50 hover:text-red-400"
                        aria-label={`Remove ${cat}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    if (!newCategoryName.trim()) return
                    const res = await fetch("/api/categories", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: newCategoryName.trim() }),
                    })
                    if (res.ok) {
                      setNewCategoryName("")
                      showToast("Category added.")
                      await loadAllData()
                    }
                  }}
                  className="mt-4 flex gap-2"
                >
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name (e.g. NCC)"
                    className="h-9 flex-1 rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#F2EFE9] px-4 py-1.5 font-mono text-xs text-[#0C0C0E] uppercase"
                  >
                    Add
                  </button>
                </form>
              </div>

              <form
                onSubmit={handleSaveSettings}
                className="max-w-2xl space-y-5 rounded-sm border border-white/10 bg-[#131317] p-6"
              >
                <h2 className="font-serif text-2xl font-medium">
                  Website Announcements &amp; Info
                </h2>
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                    Homepage Announcement
                  </label>
                  <input
                    type="text"
                    value={settings.announcement}
                    onChange={(e) =>
                      setSettings({ ...settings, announcement: e.target.value })
                    }
                    className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                    About Page Lead
                  </label>
                  <textarea
                    rows={3}
                    value={settings.aboutLead}
                    onChange={(e) =>
                      setSettings({ ...settings, aboutLead: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-black/30 p-3 text-sm"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) =>
                        setSettings({ ...settings, contactEmail: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                      Campus Location
                    </label>
                    <input
                      type="text"
                      value={settings.campusLocation}
                      onChange={(e) =>
                        setSettings({ ...settings, campusLocation: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={settings.instagramUrl ?? ""}
                      onChange={(e) =>
                        setSettings({ ...settings, instagramUrl: e.target.value })
                      }
                      placeholder="https://instagram.com/..."
                      className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                      YouTube URL
                    </label>
                    <input
                      type="url"
                      value={settings.youtubeUrl ?? ""}
                      onChange={(e) =>
                        setSettings({ ...settings, youtubeUrl: e.target.value })
                      }
                      placeholder="https://youtube.com/..."
                      className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                      X / Twitter URL
                    </label>
                    <input
                      type="url"
                      value={settings.twitterUrl ?? ""}
                      onChange={(e) =>
                        setSettings({ ...settings, twitterUrl: e.target.value })
                      }
                      placeholder="https://x.com/..."
                      className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#F2EFE9] px-6 py-2.5 font-mono text-xs font-medium text-[#0C0C0E] uppercase"
                >
                  Save Content
                </button>
              </form>
            </div>
          )}

          {/* PRIVACY & REQUESTS */}
          {activeTab === "privacy" && (
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="rounded-sm border border-white/10 bg-[#131317] p-10 text-center text-sm text-white/60">
                  No removal or correction requests submitted yet.
                </div>
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-sm border border-white/10 bg-[#131317] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-amber-300 uppercase">
                        {req.type} {req.frameNumber ? `· ${req.frameNumber}` : ""}
                      </span>
                      <span className="font-mono text-[10px] text-white/50 uppercase">
                        {req.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-white/90">{req.message}</p>
                    <p className="mt-2 font-mono text-[11px] text-white/50">
                      From {req.name} ({req.email})
                    </p>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRequestStatus(req.id, "resolved")
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 px-3 py-1 font-mono text-[10px] text-emerald-300 uppercase"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRequestStatus(req.id, "dismissed")
                        }
                        className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] text-white/70 uppercase"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ACTIVITY LOG */}
          {activeTab === "activity" && (
            <div className="rounded-sm border border-white/10 bg-[#131317] p-5">
              <div className="divide-y divide-white/10">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-1 py-3 text-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="font-mono text-amber-300">
                        {log.action}
                      </span>{" "}
                      <span className="text-white/80">— {log.details}</span>
                    </div>
                    <span className="font-mono text-[10px] text-white/45">
                      {log.actorEmail} ·{" "}
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Preview Modal */}
      {previewPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="relative max-w-3xl rounded-sm border border-white/15 bg-[#131317] p-4">
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute top-3 right-3 rounded-full bg-black/60 p-1.5 text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={previewPhoto.imageUrl}
              alt={previewPhoto.title}
              className="max-h-[70vh] w-auto rounded-sm object-contain"
            />
            <p className="mt-3 font-serif text-xl">{previewPhoto.title}</p>
            <p className="mt-1 text-xs text-white/65">{previewPhoto.caption}</p>
          </div>
        </div>
      )}

      {/* Edit Photo Modal */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              await patchPhoto(
                editingPhoto.id,
                {
                  title: editingPhoto.title,
                  caption: editingPhoto.caption,
                  category: editingPhoto.category,
                  photographer: editingPhoto.photographer,
                },
                "Photograph details updated."
              )
              setEditingPhoto(null)
            }}
            className="w-full max-w-md space-y-4 rounded-sm border border-white/15 bg-[#131317] p-6"
          >
            <h3 className="font-serif text-2xl">Edit Photograph</h3>
            <input
              type="text"
              value={editingPhoto.title}
              onChange={(e) =>
                setEditingPhoto({ ...editingPhoto, title: e.target.value })
              }
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
            />
            <textarea
              rows={3}
              value={editingPhoto.caption}
              onChange={(e) =>
                setEditingPhoto({ ...editingPhoto, caption: e.target.value })
              }
              className="w-full rounded-sm border border-white/15 bg-black/30 p-3 text-sm"
            />
            <select
              value={editingPhoto.category}
              onChange={(e) =>
                setEditingPhoto({
                  ...editingPhoto,
                  category: e.target.value as PhotoCategory,
                })
              }
              className="h-10 w-full rounded-sm border border-white/15 bg-[#0C0C0E] px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={editingPhoto.photographer}
              onChange={(e) =>
                setEditingPhoto({
                  ...editingPhoto,
                  photographer: e.target.value,
                })
              }
              placeholder="Photographer credit"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#F2EFE9] px-5 py-1.5 font-mono text-xs text-[#0C0C0E] uppercase"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Multi-Upload Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <form
            onSubmit={handleMultiUpload}
            className="w-full max-w-md space-y-4 rounded-sm border border-white/15 bg-[#131317] p-6"
          >
            <h3 className="font-serif text-2xl">Upload Photographs</h3>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              required
              onChange={(e) => setUploadFiles(e.target.files)}
              className="w-full text-xs text-white/75"
            />
            <select
              value={uploadAlbumSlug}
              onChange={(e) => setUploadAlbumSlug(e.target.value)}
              className="h-10 w-full rounded-sm border border-white/15 bg-[#0C0C0E] px-3 text-sm"
            >
              {albums.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.title}
                </option>
              ))}
            </select>
            <select
              value={uploadCategory}
              onChange={(e) =>
                setUploadCategory(e.target.value as PhotoCategory)
              }
              className="h-10 w-full rounded-sm border border-white/15 bg-[#0C0C0E] px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={uploadPhotographer}
              onChange={(e) => setUploadPhotographer(e.target.value)}
              placeholder="Photographer credit"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-white/75">
              <input
                type="checkbox"
                checked={uploadDownloadPermitted}
                onChange={(e) => setUploadDownloadPermitted(e.target.checked)}
              />
              Allow public download once approved
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-full bg-[#F2EFE9] px-5 py-1.5 font-mono text-xs text-[#0C0C0E] uppercase"
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Album Modal */}
      {newAlbumOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <form
            onSubmit={handleCreateAlbum}
            className="w-full max-w-md space-y-4 rounded-sm border border-white/15 bg-[#131317] p-6"
          >
            <h3 className="font-serif text-2xl">Create Album</h3>
            <input
              type="text"
              required
              value={newAlbumTitle}
              onChange={(e) => setNewAlbumTitle(e.target.value)}
              placeholder="Album title"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
            />
            <input
              type="text"
              required
              value={newAlbumEvent}
              onChange={(e) => setNewAlbumEvent(e.target.value)}
              placeholder="Event name"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
            />
            <input
              type="text"
              required
              value={newAlbumDate}
              onChange={(e) => setNewAlbumDate(e.target.value)}
              placeholder="Event date (e.g. December 10, 2026)"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm"
            />
            <textarea
              rows={2}
              required
              value={newAlbumDesc}
              onChange={(e) => setNewAlbumDesc(e.target.value)}
              placeholder="Album description"
              className="w-full rounded-sm border border-white/15 bg-black/30 p-3 text-sm"
            />
            <div>
              <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                Upload Cover from Device
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setNewAlbumCoverFile(e.target.files?.[0] ?? null)
                }
                className="mt-1.5 w-full text-xs text-white/75"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewAlbumOpen(false)}
                className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#F2EFE9] px-5 py-1.5 font-mono text-xs text-[#0C0C0E] uppercase"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-sm rounded-sm border border-white/15 bg-[#131317] p-6">
            <h3 className="font-serif text-2xl">Confirm Deletion</h3>
            <p className="mt-2 text-xs text-white/70">
              Are you sure you want to permanently delete{" "}
              <strong className="text-white">{confirmDelete.label}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-red-600 px-5 py-1.5 font-mono text-xs text-white uppercase"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
