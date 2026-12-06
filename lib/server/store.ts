import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { getDatabase } from "@netlify/database"
import {
  ARCHIVE_ALBUMS,
  ARCHIVE_PHOTOS,
  type ArchiveAlbum,
  type ArchivePhoto,
} from "@/lib/archive-data"

export type UserRole = "super_admin" | "admin" | "viewer"

export interface AdminUser {
  id: string
  username: string
  email: string
  name: string
  role: UserRole
  passwordHash: string
  permittedAlbumSlugs?: string[]
  failedAttempts?: number
  lockedUntil?: number
  resetTokenHash?: string
  resetTokenExp?: number
}

export interface ArchiveRequest {
  id: string
  type: "general" | "correction" | "removal"
  name: string
  email: string
  frameNumber?: string
  message: string
  status: "pending" | "resolved" | "dismissed"
  createdAt: string
  resolvedAt?: string
}

export interface ActivityLog {
  id: string
  actorId: string
  actorEmail: string
  action: string
  targetType: "photo" | "album" | "request" | "auth"
  targetId?: string
  details: string
  timestamp: string
}

export interface SiteSettings {
  announcement: string
  aboutLead: string
  contactEmail: string
  campusLocation: string
  instagramUrl?: string
  youtubeUrl?: string
  twitterUrl?: string
}

export interface ArchiveDatabase {
  users: AdminUser[]
  albums: ArchiveAlbum[]
  photos: ArchivePhoto[]
  requests: ArchiveRequest[]
  activityLogs: ActivityLog[]
  categories?: string[]
  settings?: SiteSettings
}

const DATA_DIR = path.join(process.cwd(), "data")
const DB_PATH = path.join(DATA_DIR, "archive.json")
const TMP_DB_PATH = "/tmp/kvdahod-archive.json"

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex")
  const derived = crypto.scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":")
  if (!salt || !key) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const keyBuf = Buffer.from(key, "hex")
  if (derived.length !== keyBuf.length) return false
  return crypto.timingSafeEqual(derived, keyBuf)
}

function createInitialDatabase(): ArchiveDatabase {
  return {
    users: [
      {
        id: "usr-super-01",
        username: "superadmin",
        email: "admin@kvdahod.edu.in",
        name: "KV Dahod Super Admin",
        role: "super_admin",
        passwordHash: hashPassword("kvdahod-admin-2026"),
        failedAttempts: 0,
      },
      {
        id: "usr-viewer-01",
        username: "viewer",
        email: "viewer@kvdahod.edu.in",
        name: "Private Album Viewer",
        role: "viewer",
        passwordHash: hashPassword("kvdahod-viewer-2026"),
        permittedAlbumSlugs: ["class-xii-farewell-2026"],
        failedAttempts: 0,
      },
    ],
    albums: ARCHIVE_ALBUMS,
    photos: ARCHIVE_PHOTOS,
    requests: [],
    activityLogs: [
      {
        id: "log-init-01",
        actorId: "usr-admin-01",
        actorEmail: "admin@kvdahod.edu.in",
        action: "ARCHIVE_INITIALIZED",
        targetType: "auth",
        details: "Initial KV DAHOD — BEYOND THE POSTS archive seeded.",
        timestamp: new Date().toISOString(),
      },
    ],
  }
}

export function readDatabase(): ArchiveDatabase {
  if (fs.existsSync(TMP_DB_PATH)) {
    try {
      const raw = fs.readFileSync(TMP_DB_PATH, "utf-8")
      return JSON.parse(raw) as ArchiveDatabase
    } catch {
      // Fallback to bundled data
    }
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDatabase()
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true })
      }
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8")
    } catch {
      // Read-only filesystem on serverless
    }
    return initial
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8")
  return JSON.parse(raw) as ArchiveDatabase
}

export function writeDatabase(db: ArchiveDatabase): void {
  const payload = JSON.stringify(db, null, 2)
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true })
    }
    fs.writeFileSync(DB_PATH, payload, "utf-8")
  } catch {
    // Serverless read-only filesystem fallback
    fs.writeFileSync(TMP_DB_PATH, payload, "utf-8")
  }
}

export async function readDatabaseAsync(): Promise<ArchiveDatabase> {
  if (process.env.NETLIFY_DB_URL) {
    try {
      const db = getDatabase()
      await db.sql`CREATE TABLE IF NOT EXISTS archive_state (id INTEGER PRIMARY KEY, data JSONB NOT NULL)`
      const rows = await db.sql`SELECT data FROM archive_state WHERE id = 1`
      if (rows.length > 0 && rows[0]?.data) {
        return rows[0].data as ArchiveDatabase
      }
      const initial = readDatabase()
      await db.sql`INSERT INTO archive_state (id, data) VALUES (1, ${JSON.stringify(initial)}::jsonb) ON CONFLICT (id) DO NOTHING`
      return initial
    } catch {
      // Fallback to local/tmp
    }
  }
  return readDatabase()
}

export async function writeDatabaseAsync(data: ArchiveDatabase): Promise<void> {
  if (process.env.NETLIFY_DB_URL) {
    try {
      const db = getDatabase()
      await db.sql`CREATE TABLE IF NOT EXISTS archive_state (id INTEGER PRIMARY KEY, data JSONB NOT NULL)`
      await db.sql`INSERT INTO archive_state (id, data) VALUES (1, ${JSON.stringify(data)}::jsonb) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`
      return
    } catch {
      // Fallback to local/tmp
    }
  }
  writeDatabase(data)
}

export function appendActivityLog(
  db: ArchiveDatabase,
  entry: Omit<ActivityLog, "id" | "timestamp">
): ActivityLog {
  const log: ActivityLog = {
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  }
  db.activityLogs.unshift(log)
  if (db.activityLogs.length > 500) {
    db.activityLogs = db.activityLogs.slice(0, 500)
  }
  return log
}
