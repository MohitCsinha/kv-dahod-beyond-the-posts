import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import {
  appendActivityLog,
  readDatabaseAsync,
  writeDatabaseAsync,
} from "@/lib/server/store"
import { ALLOWED_CATEGORIES, sanitizeText } from "@/lib/server/validation"

export async function GET() {
  const db = await readDatabaseAsync()
  const categories =
    db.categories && db.categories.length > 0
      ? db.categories
      : [...ALLOWED_CATEGORIES]
  return NextResponse.json({ categories })
}

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  try {
    const body = await request.json()
    const name = sanitizeText(body?.name, 40)
    if (!name) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      )
    }

    const db = await readDatabaseAsync()
    const current =
      db.categories && db.categories.length > 0
        ? db.categories
        : [...ALLOWED_CATEGORIES]

    if (current.some((c) => c.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json(
        { error: "Category already exists." },
        { status: 409 }
      )
    }

    db.categories = [...current, name]
    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "CATEGORY_ADDED",
      targetType: "auth",
      details: `Added event category "${name}".`,
    })
    await writeDatabaseAsync(db)

    return NextResponse.json({ categories: db.categories }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  try {
    const { searchParams } = new URL(request.url)
    const name = sanitizeText(searchParams.get("name"), 40)
    if (!name) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      )
    }

    const db = await readDatabaseAsync()
    const current =
      db.categories && db.categories.length > 0
        ? db.categories
        : [...ALLOWED_CATEGORIES]

    db.categories = current.filter(
      (c) => c.toLowerCase() !== name.toLowerCase()
    )
    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "CATEGORY_REMOVED",
      targetType: "auth",
      details: `Removed event category "${name}".`,
    })
    await writeDatabaseAsync(db)

    return NextResponse.json({ categories: db.categories })
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    )
  }
}
