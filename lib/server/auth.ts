import crypto from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import type { UserRole } from "@/lib/server/store"

export const SESSION_COOKIE_NAME = "kvd_archive_session"

const SESSION_SECRET =
  process.env.ARCHIVE_SESSION_SECRET ||
  "kv-dahod-beyond-the-posts-editorial-secret-2026"

export interface SessionPayload {
  userId: string
  username: string
  email: string
  name: string
  role: UserRole
  permittedAlbumSlugs?: string[]
  exp: number
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest("base64url")
}

export function createSessionToken(
  user: Omit<SessionPayload, "exp">,
  ttlMs = 1000 * 60 * 60 * 12
): string {
  const payload: SessionPayload = {
    ...user,
    exp: Date.now() + ttlMs,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url")
  const signature = sign(encoded)
  return `${encoded}.${signature}`
}

export function verifySessionToken(token: string): SessionPayload | null {
  const [encoded, signature] = token.split(".")
  if (!encoded || !signature) return null
  const expected = sign(encoded)
  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length) return null
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as SessionPayload
    if (payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export async function requireAdmin(): Promise<
  | { session: SessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getSessionFromCookies()
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Administrator sign-in required." },
        { status: 401 }
      ),
    }
  }
  if (session.role !== "super_admin" && session.role !== "admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden. Administrator privileges required." },
        { status: 403 }
      ),
    }
  }
  return { session }
}
