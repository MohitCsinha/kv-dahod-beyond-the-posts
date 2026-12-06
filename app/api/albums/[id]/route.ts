import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import {
  appendActivityLog,
  readDatabaseAsync,
  writeDatabaseAsync,
} from "@/lib/server/store"
import { isValidUrlOrPath, sanitizeText } from "@/lib/server/validation"

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  const { id } = await context.params

  try {
    const body = await request.json()
    const db = await readDatabaseAsync()
    const index = db.albums.findIndex((a) => a.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "Album not found." }, { status: 404 })
    }

    const updated = { ...db.albums[index] }
    if (typeof body.title === "string") {
      const title = sanitizeText(body.title, 140)
      if (title) updated.title = title
    }
    if (typeof body.description === "string") {
      const description = sanitizeText(body.description, 600)
      if (description) updated.description = description
    }
    if (typeof body.event === "string") {
      const event = sanitizeText(body.event, 120)
      if (event) updated.event = event
    }
    if (typeof body.date === "string") {
      const date = sanitizeText(body.date, 60)
      if (date) updated.date = date
    }
    if (typeof body.coverUrl === "string" && isValidUrlOrPath(body.coverUrl)) {
      updated.coverUrl = body.coverUrl
    }
    if (typeof body.approved === "boolean") {
      updated.approved = body.approved
    }
    if (typeof body.featured === "boolean") {
      updated.featured = body.featured
    }
    if (typeof body.popular === "boolean") {
      updated.popular = body.popular
    }

    db.albums[index] = updated
    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "ALBUM_UPDATED",
      targetType: "album",
      targetId: updated.id,
      details: `Updated album "${updated.title}".`,
    })
    await writeDatabaseAsync(db)

    return NextResponse.json({ album: updated })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  const { id } = await context.params
  const db = await readDatabaseAsync()
  const index = db.albums.findIndex((a) => a.id === id)
  if (index === -1) {
    return NextResponse.json({ error: "Album not found." }, { status: 404 })
  }

  const [removed] = db.albums.splice(index, 1)
  appendActivityLog(db, {
    actorId: auth.session.userId,
    actorEmail: auth.session.email,
    action: "ALBUM_DELETED",
    targetType: "album",
    targetId: removed.id,
    details: `Deleted album "${removed.title}".`,
  })
  await writeDatabaseAsync(db)

  return NextResponse.json({ ok: true, id: removed.id })
}
