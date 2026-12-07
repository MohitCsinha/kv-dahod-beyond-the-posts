import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { getSessionFromCookies, requireAdmin } from "@/lib/server/auth"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"
import {
  appendActivityLog,
  readDatabaseAsync,
  writeDatabaseAsync,
} from "@/lib/server/store"
import {
  ALLOWED_CATEGORIES,
  isValidUrlOrPath,
  sanitizeText,
} from "@/lib/server/validation"

export async function GET(request: Request) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(`photos-get:${ip}`, 120, 60_000)
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 })
  }

  const { searchParams } = new URL(request.url)
  const category = searchParams.get("category")
  const event = searchParams.get("event")
  const album = searchParams.get("album")
  const q = searchParams.get("q")?.trim().toLowerCase()
  const featured = searchParams.get("featured")
  const includeUnapproved = searchParams.get("includeUnapproved") === "true"

  let allowUnapproved = false
  if (includeUnapproved) {
    const session = await getSessionFromCookies()
    allowUnapproved = Boolean(session)
  }

  const db = await readDatabaseAsync()
  const photos = db.photos.filter((photo) => {
    if (!allowUnapproved && !photo.approved) return false
    if (category && category !== "All" && photo.category !== category) {
      return false
    }
    if (event && event !== "All" && photo.event !== event) return false
    if (album && album !== "All" && photo.albumSlug !== album) return false
    if (featured === "true" && !photo.featured) return false
    if (q) {
      const hay =
        `${photo.title} ${photo.caption} ${photo.event} ${photo.albumTitle} ${photo.photographer} ${photo.frameNumber}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return NextResponse.json({ photos, total: photos.length })
}

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  try {
    const body = await request.json()
    const title = sanitizeText(body?.title, 140)
    const caption = sanitizeText(body?.caption ?? body?.description, 800)
    const imageUrl = sanitizeText(body?.imageUrl, 2_000_000)
    const category = sanitizeText(body?.category, 40)
    const albumSlug = sanitizeText(body?.albumSlug, 100)
    const photographer = sanitizeText(body?.photographer, 120) || "Archive Team"
    const camera = sanitizeText(body?.camera, 120)
    const aspectRatio =
      body?.aspectRatio === "portrait" || body?.aspectRatio === "square"
        ? body.aspectRatio
        : "landscape"
    const downloadPermitted = Boolean(body?.downloadPermitted)

    if (!title || !caption || !isValidUrlOrPath(imageUrl)) {
      return NextResponse.json(
        { error: "Title, description, and a valid imageUrl are required." },
        { status: 400 }
      )
    }

    const db = await readDatabaseAsync()
    const validCategories =
      db.categories && db.categories.length > 0
        ? db.categories
        : [...ALLOWED_CATEGORIES]
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: "Invalid photograph category." },
        { status: 400 }
      )
    }

    const album = db.albums.find((a) => a.slug === albumSlug)
    if (!album) {
      return NextResponse.json(
        { error: "Associated album not found." },
        { status: 400 }
      )
    }

    const id = `ph-${crypto.randomUUID().slice(0, 8)}`
    const frameNumber = `KVD-${new Date().getFullYear()}-${String(
      db.photos.length + 1
    ).padStart(3, "0")}`

    const newPhoto = {
      id,
      frameNumber,
      title,
      caption,
      imageUrl,
      aspectRatio: aspectRatio as "portrait" | "landscape" | "square",
      category,
      albumSlug: album.slug,
      albumTitle: album.title,
      event: album.event,
      date: album.date,
      photographer,
      camera: camera || undefined,
      featured: false,
      // Newly uploaded photographs must remain unpublished until admin approval
      approved: false,
      downloadPermitted,
    }

    db.photos.unshift(newPhoto)
    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "PHOTO_UPLOADED",
      targetType: "photo",
      targetId: newPhoto.id,
      details: `Uploaded "${newPhoto.title}" (${newPhoto.frameNumber}) as unpublished draft.`,
    })
    await writeDatabaseAsync(db)

    return NextResponse.json({ photo: newPhoto }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
