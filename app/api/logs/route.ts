import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import { readDatabase } from "@/lib/server/store"

export async function GET() {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  const db = readDatabase()
  return NextResponse.json({ logs: db.activityLogs })
}
