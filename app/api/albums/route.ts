import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { getSessionFromCookies, requireAdmin } from "@/lib/server/auth"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"
import {
  appendActivityLog,
  readDatabaseAsync,
  writeDatabaseAsync,
} from "@/lib/server/store"
import { isValidUrlOrPath, sanitizeText } from "@/lib/server/validation"

export async function GET(request: Request) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(`albums-get:${ip}`, 120, 60_000)
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 })
  }

  const { searchParams } = new URL(request.url)
  const includeUnapproved = searchParams.get("includeUnapproved") === "true"

  let allowUnapproved = false
  if (includeUnapproved) {
    const session = await getSessionFromCookies()
    allowUnapproved = Boolean(session)
  }

  const db = await readDatabaseAsync()
  const albums = db.albums
    .filter((album) => allowUnapproved || album.approved)
    .map((album) => ({
      ...album,
      photoCount: db.photos.filter(
        (p) => p.albumSlug === album.slug && (allowUnapproved || p.approved)
      ).length,
    }))

  return NextResponse.json({ albums, total: albums.length })
}

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  try {
    const body = await request.json()
    const title = sanitizeText(body?.title, 140)
    const event = sanitizeText(body?.event, 120)
    const date = sanitizeText(body?.date, 60)
    const year = sanitizeText(body?.year, 10) || String(new Date().getFullYear())
    const description = sanitizeText(body?.description, 600)
    const coverUrl = sanitizeText(body?.coverUrl, 2_000_000)
    const approved = Boolean(body?.approved)

    if (!title || !event || !date || !description || !isValidUrlOrPath(coverUrl)) {
      return NextResponse.json(
        { error: "Title, event, date, description, and valid coverUrl are required." },
        { status: 400 }
      )
    }

    const db = await readDatabaseAsync()
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 4)}`

    const newAlbum = {
      id: `alb-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title,
      event,
      date,
      year,
      description,
      coverUrl,
      featured: false,
      popular: false,
      approved,
    }

    db.albums.unshift(newAlbum)
    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "ALBUM_CREATED",
      targetType: "album",
      targetId: newAlbum.id,
      details: `Created album "${newAlbum.title}" (${newAlbum.event}).`,
    })
    await writeDatabaseAsync(db)

    return NextResponse.json({ album: newAlbum }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
