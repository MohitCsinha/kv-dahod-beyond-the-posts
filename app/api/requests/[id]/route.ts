import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import {
  appendActivityLog,
  readDatabase,
  writeDatabase,
} from "@/lib/server/store"

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  const { id } = await context.params

  try {
    const body = await request.json()
    const status = body?.status
    if (status !== "pending" && status !== "resolved" && status !== "dismissed") {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 })
    }

    const db = readDatabase()
    const index = db.requests.findIndex((r) => r.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 })
    }

    db.requests[index] = {
      ...db.requests[index],
      status,
      resolvedAt: status === "pending" ? undefined : new Date().toISOString(),
    }

    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "REQUEST_UPDATED",
      targetType: "request",
      targetId: id,
      details: `Marked request ${id} as ${status}.`,
    })
    writeDatabase(db)

    return NextResponse.json({ request: db.requests[index] })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
