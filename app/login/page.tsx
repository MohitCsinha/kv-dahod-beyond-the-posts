"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export default function UserLoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register"
      const payload =
        mode === "login"
          ? { identifier, password }
          : { name, username, email, password }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Authentication failed.")
        return
      }
      router.push("/profile")
      router.refresh()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-sm border border-black/10 bg-card p-8 dark:border-white/10">
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
            KV DAHOD Community
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium">
            {mode === "login" ? "Member Sign-In" : "Create an Account"}
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {mode === "login"
              ? "Sign in to view your profile and contribute photographs."
              : "Join the KV Dahod archive to submit unposted school photographs."}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("login")
                setError(null)
              }}
              className={`rounded-sm border py-2 font-mono text-xs uppercase ${
                mode === "login"
                  ? "border-foreground bg-foreground text-background"
                  : "border-black/15 text-muted-foreground dark:border-white/15"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup")
                setError(null)
              }}
              className={`rounded-sm border py-2 font-mono text-xs uppercase ${
                mode === "signup"
                  ? "border-foreground bg-foreground text-background"
                  : "border-black/15 text-muted-foreground dark:border-white/15"
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-sm border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "signup" ? (
              <>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name (e.g. Aarav Mehta)"
                  className="h-10 w-full rounded-sm border border-black/15 bg-transparent px-3 text-sm outline-none focus:border-foreground dark:border-white/15"
                />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username (letters/numbers)"
                  className="h-10 w-full rounded-sm border border-black/15 bg-transparent px-3 text-sm outline-none focus:border-foreground dark:border-white/15"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="h-10 w-full rounded-sm border border-black/15 bg-transparent px-3 text-sm outline-none focus:border-foreground dark:border-white/15"
                />
              </>
            ) : (
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Email or Username"
                className="h-10 w-full rounded-sm border border-black/15 bg-transparent px-3 text-sm outline-none focus:border-foreground dark:border-white/15"
              />
            )}

            <input
              type="password"
              required
              minLength={mode === "signup" ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "signup" ? "Password (min 8 characters)" : "Password"
              }
              className="h-10 w-full rounded-sm border border-black/15 bg-transparent px-3 text-sm outline-none focus:border-foreground dark:border-white/15"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-foreground py-2.5 font-mono text-xs font-medium tracking-[0.16em] text-background uppercase hover:opacity-90 disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
