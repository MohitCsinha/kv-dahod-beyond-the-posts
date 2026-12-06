export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, maxLength)
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidUrlOrPath(value: string): boolean {
  if (!value) return false
  if (
    value.startsWith("/uploads/") ||
    value.startsWith("data:image/") ||
    value.startsWith("data:video/")
  ) {
    return true
  }
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

export const ALLOWED_CATEGORIES = [
  "Campus Life",
  "Cultural",
  "Sports",
  "Academics",
  "Assemblies",
  "Farewell",
] as const

export type ValidCategory = (typeof ALLOWED_CATEGORIES)[number]

export function isValidCategory(value: string): value is ValidCategory {
  return (ALLOWED_CATEGORIES as readonly string[]).includes(value)
}
