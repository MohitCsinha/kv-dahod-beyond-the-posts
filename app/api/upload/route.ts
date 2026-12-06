import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
])
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024 // 50 MB

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  const ip = getClientIp(request)
  const rl = checkRateLimit(`upload:${ip}`, 30, 60_000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit exceeded." },
      { status: 429 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file")

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required." },
        { status: 400 }
      )
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Use JPEG, PNG, WebP, or AVIF." },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 10 MB limit." },
        { status: 400 }
      )
    }

    const ext = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1]
    const filename = `kvd-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
    const uploadDir = path.join(process.cwd(), "public", "uploads")

    const buffer = Buffer.from(await file.arrayBuffer())
    try {
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }
      fs.writeFileSync(path.join(uploadDir, filename), buffer)
      return NextResponse.json(
        {
          imageUrl: `/uploads/${filename}`,
          size: file.size,
          mimeType: file.type,
        },
        { status: 201 }
      )
    } catch {
      const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`
      return NextResponse.json(
        {
          imageUrl: dataUrl,
          size: file.size,
          mimeType: file.type,
        },
        { status: 201 }
      )
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to process image upload." },
      { status: 500 }
    )
  }
}
