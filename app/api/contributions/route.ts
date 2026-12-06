import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { getSessionFromCookies } from "@/lib/server/auth"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"
import {
  appendActivityLog,
  readDatabaseAsync,
  writeDatabaseAsync,
} from "@/lib/server/store"
import {
  isValidCategory,
  isValidUrlOrPath,
  sanitizeText,
} from "@/lib/server/validation"

export async function POST(request: Request) {
  const session = await getSessionFromCookies()
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to contribute photographs." },
      { status: 401 }
    )
  }

  const ip = getClientIp(request)
  const rl = checkRateLimit(`contrib:${ip}`, 15, 60_000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a moment." },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const title = sanitizeText(body?.title, 140)
    const caption = sanitizeText(body?.caption, 800)
    const imageUrl = sanitizeText(body?.imageUrl, 500)
    const category = sanitizeText(body?.category, 40)
    const albumSlug = sanitizeText(body?.albumSlug, 100)

    if (!title || !caption || !isValidUrlOrPath(imageUrl)) {
      return NextResponse.json(
        { error: "Title, caption, and a valid image URL are required." },
        { status: 400 }
      )
    }
    if (!isValidCategory(category)) {
      return NextResponse.json({ error: "Invalid category." }, { status: 400 })
    }

    const db = await readDatabaseAsync()
    const album = db.albums.find((a) => a.slug === albumSlug)
    if (!album) {
      return NextResponse.json(
        { error: "Selected album not found." },
        { status: 400 }
      )
    }

    const newPhoto = {
      id: `ph-${crypto.randomUUID().slice(0, 8)}`,
      frameNumber: `KVD-${new Date().getFullYear()}-${String(
        db.photos.length + 1
      ).padStart(3, "0")}`,
      title,
      caption,
      imageUrl,
      aspectRatio: "landscape" as const,
      category,
      albumSlug: album.slug,
      albumTitle: album.title,
      event: album.event,
      date: album.date,
      photographer: session.name,
      featured: false,
      // Community contributions always require admin approval
      approved: false,
      downloadPermitted: false,
    }

    db.photos.unshift(newPhoto)
    appendActivityLog(db, {
      actorId: session.userId,
      actorEmail: session.email,
      action: "USER_CONTRIBUTION",
      targetType: "photo",
      targetId: newPhoto.id,
      details: `${session.name} contributed "${newPhoto.title}" (pending approval).`,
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
