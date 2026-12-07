import crypto from "node:crypto"
import { NextResponse } from "next/server"
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/server/auth"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"
import {
  appendActivityLog,
  hashPassword,
  readDatabaseAsync,
  writeDatabaseAsync,
} from "@/lib/server/store"
import { isValidEmail, sanitizeText } from "@/lib/server/validation"

export async function POST(request: Request) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(`auth-register:${ip}`, 10, 60_000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const name = sanitizeText(body?.name, 100)
    const username = sanitizeText(body?.username, 40)
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
    const email = sanitizeText(body?.email, 120).toLowerCase()
    const password = typeof body?.password === "string" ? body.password : ""

    if (!name || !username || !isValidEmail(email) || password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Name, username, valid email, and a password of at least 8 characters are required.",
        },
        { status: 400 }
      )
    }

    const db = await readDatabaseAsync()
    const exists = db.users.some(
      (u) =>
        u.email.toLowerCase() === email ||
        u.username.toLowerCase() === username
    )
    if (exists) {
      return NextResponse.json(
        { error: "An account with that email or username already exists." },
        { status: 409 }
      )
    }

    // Public registration strictly creates viewer/contributor accounts, never admin
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      username,
      email,
      name,
      role: "viewer" as const,
      passwordHash: hashPassword(password),
      permittedAlbumSlugs: [],
      failedAttempts: 0,
    }

    db.users.push(newUser)
    appendActivityLog(db, {
      actorId: newUser.id,
      actorEmail: newUser.email,
      action: "USER_REGISTERED",
      targetType: "auth",
      details: `New community member registered: ${newUser.username}`,
    })
    await writeDatabaseAsync(db)

    const token = createSessionToken({
      userId: newUser.id,
      username: newUser.username,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      permittedAlbumSlugs: newUser.permittedAlbumSlugs,
    })

    const response = NextResponse.json(
      {
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
        },
      },
      { status: 201 }
    )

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
