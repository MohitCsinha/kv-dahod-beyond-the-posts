import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import {
  appendActivityLog,
  readDatabaseAsync,
  writeDatabaseAsync,
  type SiteSettings,
} from "@/lib/server/store"
import { sanitizeText } from "@/lib/server/validation"

const DEFAULT_SETTINGS: SiteSettings = {
  announcement:
    "Annual Day 2026 & KVS Regional Sports Meet frames are now open for archival review.",
  aboutLead:
    "KV DAHOD — BEYOND THE POSTS preserves unposted school photographs, candid campus mornings, and shared memories of Kendriya Vidyalaya Dahod.",
  contactEmail: "archive@kvdahod.edu.in",
  campusLocation: "Kendriya Vidyalaya Dahod, Gujarat",
  instagramUrl: "https://instagram.com/kvdahod",
  youtubeUrl: "https://youtube.com/@kvdahod",
  twitterUrl: "https://x.com/kvdahod",
}

export async function GET() {
  const db = await readDatabaseAsync()
  return NextResponse.json({
    settings: db.settings ?? DEFAULT_SETTINGS,
  })
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  try {
    const body = await request.json()
    const db = await readDatabaseAsync()
    const current = db.settings ?? DEFAULT_SETTINGS

    const updated: SiteSettings = {
      announcement:
        typeof body.announcement === "string"
          ? sanitizeText(body.announcement, 300)
          : current.announcement,
      aboutLead:
        typeof body.aboutLead === "string"
          ? sanitizeText(body.aboutLead, 600)
          : current.aboutLead,
      contactEmail:
        typeof body.contactEmail === "string"
          ? sanitizeText(body.contactEmail, 120)
          : current.contactEmail,
      campusLocation:
        typeof body.campusLocation === "string"
          ? sanitizeText(body.campusLocation, 160)
          : current.campusLocation,
      instagramUrl:
        typeof body.instagramUrl === "string"
          ? sanitizeText(body.instagramUrl, 240)
          : current.instagramUrl,
      youtubeUrl:
        typeof body.youtubeUrl === "string"
          ? sanitizeText(body.youtubeUrl, 240)
          : current.youtubeUrl,
      twitterUrl:
        typeof body.twitterUrl === "string"
          ? sanitizeText(body.twitterUrl, 240)
          : current.twitterUrl,
    }

    db.settings = updated
    appendActivityLog(db, {
      actorId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "SETTINGS_UPDATED",
      targetType: "auth",
      details: "Updated website announcement and About/Contact information.",
    })
    await writeDatabaseAsync(db)

    return NextResponse.json({ settings: updated })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
