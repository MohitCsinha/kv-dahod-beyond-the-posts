import { NextResponse } from "next/server"
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/server/auth"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"
import {
  appendActivityLog,
  readDatabaseAsync,
  verifyPassword,
  writeDatabaseAsync,
} from "@/lib/server/store"
import { sanitizeText } from "@/lib/server/validation"

const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000

export async function POST(request: Request) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(`auth-login:${ip}`, 15, 60_000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts from this IP. Please wait a minute." },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const identifier = sanitizeText(
      body?.identifier ?? body?.email ?? body?.username,
      120
    ).toLowerCase()
    const password = typeof body?.password === "string" ? body.password : ""

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email or username and password are required." },
        { status: 400 }
      )
    }

    const db = await readDatabaseAsync()
    const userIndex = db.users.findIndex(
      (u) =>
        u.email.toLowerCase() === identifier ||
        (u.username && u.username.toLowerCase() === identifier)
    )

    if (userIndex === -1) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      )
    }

    const user = db.users[userIndex]

    if (user.lockedUntil && user.lockedUntil > Date.now()) {
      const minsLeft = Math.ceil((user.lockedUntil - Date.now()) / 60_000)
      return NextResponse.json(
        {
          error: `Account temporarily locked due to repeated failed attempts. Try again in ${minsLeft} minute(s).`,
        },
        { status: 423 }
      )
    }

    if (!verifyPassword(password, user.passwordHash)) {
      const attempts = (user.failedAttempts ?? 0) + 1
      const lockedUntil =
        attempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_MS : undefined
      db.users[userIndex] = {
        ...user,
        failedAttempts: attempts,
        lockedUntil,
      }
      await writeDatabaseAsync(db)

      return NextResponse.json(
        {
          error: lockedUntil
            ? "Account locked for 15 minutes after 5 failed attempts."
            : `Invalid credentials. ${MAX_FAILED_ATTEMPTS - attempts} attempt(s) remaining.`,
        },
        { status: lockedUntil ? 423 : 401 }
      )
    }

    // Clear lockout on successful login
    db.users[userIndex] = {
      ...user,
      failedAttempts: 0,
      lockedUntil: undefined,
    }

    const token = createSessionToken({
      userId: user.id,
      username: user.username || user.email.split("@")[0],
      email: user.email,
      name: user.name,
      role: user.role,
      permittedAlbumSlugs: user.permittedAlbumSlugs,
    })

    appendActivityLog(db, {
      actorId: user.id,
      actorEmail: user.email,
      action: "USER_LOGIN",
      targetType: "auth",
      details: `Signed in (${user.role}) from ${ip}`,
    })
    await writeDatabaseAsync(db)

    const response = NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        permittedAlbumSlugs: user.permittedAlbumSlugs,
      },
    })

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    })

    return response
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
