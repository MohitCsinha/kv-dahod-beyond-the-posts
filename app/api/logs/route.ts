import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import { readDatabaseAsync } from "@/lib/server/store"

export async function GET() {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  const db = await readDatabaseAsync()
  return NextResponse.json({ logs: db.activityLogs })
}
