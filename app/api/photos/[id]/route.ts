import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import {
  appendActivityLog,
  readDatabaseAsync,
  writeDatabaseAsync,
} from "@/lib/server/store"
import { isValidCategory, sanitizeText } from "@/lib/server/validation"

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
    const index = db.photos.findIndex((p) => p.id === id)
    if (index === -1) {
      return NextResponse.json(
        { error: "Photograph not found." },
        { status: 404 }
      )
    }

    const current = db.photos[index]
    const updated = { ...current }

    if (typeof body.title === "string") {
      const title = sanitizeText(body.title, 140)
      if (title) updated.title = title
    }
    if (typeof body.caption === "string" || typeof body.description === "string") {
      const caption = sanitizeText(body.caption ?? body.description, 800)
      if (caption) updated.caption = caption
    }
    if (typeof body.category === "string" && isValidCategory(body.category)) {
      updated.category = body.category
    }
    if (typeof body.photographer === "string") {
      const photographer = sanitizeText(body.photographer, 120)
      if (photographer) updated.photographer = photographer
    }
    if (typeof body.approved === "boolean") {
      updated.approved = body.approved
    }
    if (typeof body.downloadPermitted === "boolean") {
      updated.downloadPermitted = body.downloadPermitted
    }
    if (typeof body.featured === "boolean") {
      updated.featured = body.featured
    }

    db.photos[index] = updated

    const action =
      body.approved !== undefined && body.approved !== current.approved
        ? body.approved
          ? "PHOTO_APPROVED"
          : "PHOTO_UNPUBLISHED"
        : "PHOTO_UPDATED"

    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action,
      targetType: "photo",
      targetId: updated.id,
      details: `${action} on "${updated.title}" (${updated.frameNumber}).`,
    })
    await writeDatabaseAsync(db)

    return NextResponse.json({ photo: updated })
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
  const index = db.photos.findIndex((p) => p.id === id)
  if (index === -1) {
    return NextResponse.json(
      { error: "Photograph not found." },
      { status: 404 }
    )
  }

  const [removed] = db.photos.splice(index, 1)
  appendActivityLog(db, {
    actorId: auth.session.userId,
    actorEmail: auth.session.email,
    action: "PHOTO_DELETED",
    targetType: "photo",
    targetId: removed.id,
    details: `Deleted "${removed.title}" (${removed.frameNumber}).`,
  })
  await writeDatabaseAsync(db)

  return NextResponse.json({ ok: true, id: removed.id })
}
