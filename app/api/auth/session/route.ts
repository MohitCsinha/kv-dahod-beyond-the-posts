import { NextResponse } from "next/server"
import { getSessionFromCookies } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

export async function GET() {
  const session = await getSessionFromCookies()
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 })
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      name: session.name,
      role: session.role,
    },
  })
}
