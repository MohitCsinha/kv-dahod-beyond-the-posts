"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react"

export default function AdminLoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<"login" | "forgot" | "reset">("login")
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [resetToken, setResetToken] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Authentication failed.")
        return
      }
      if (data.user?.role === "viewer") {
        setError(
          "Viewer accounts cannot access the administration dashboard."
        )
        return
      }
      router.push("/admin")
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setInfo(null)
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Unable to process request.")
        return
      }
      setInfo(data.message)
      setMode("reset")
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setInfo(null)
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Unable to reset password.")
        return
      }
      setInfo("Password updated. You may now sign in.")
      setMode("login")
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0C0C0E] px-4 text-[#F2EFE9]">
      <div className="w-full max-w-md rounded-sm border border-white/10 bg-[#131317] p-8">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-amber-300/85 uppercase">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>KV DAHOD — BEYOND THE POSTS</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-medium">
          {mode === "login"
            ? "Administrator Sign-In"
            : mode === "forgot"
              ? "Forgot Password"
              : "Reset Password"}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-white/60">
          {mode === "login"
            ? "Sign in with your administrator email or username."
            : mode === "forgot"
              ? "Enter your email or username to request a secure reset token."
              : "Enter your reset token and choose a new password (min 8 chars)."}
        </p>

        {error && (
          <p className="mt-4 rounded-sm border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}
        {info && (
          <p className="mt-4 rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            {info}
          </p>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                Email or Username
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@kvdahod.edu.in or superadmin"
                className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm outline-none focus:border-white/50"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm outline-none focus:border-white/50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#F2EFE9] py-2.5 font-mono text-xs font-medium tracking-[0.16em] text-[#0C0C0E] uppercase hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "Sign In"}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null)
                setInfo(null)
                setMode("forgot")
              }}
              className="flex w-full items-center justify-center gap-1.5 pt-1 font-mono text-[11px] text-white/55 hover:text-white"
            >
              <KeyRound className="h-3 w-3" />
              <span>Forgot password?</span>
            </button>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgot} className="mt-6 space-y-4">
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or username"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm outline-none focus:border-white/50"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#F2EFE9] py-2.5 font-mono text-xs font-medium tracking-[0.16em] text-[#0C0C0E] uppercase"
            >
              {loading ? "Sending..." : "Request Reset Token"}
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="w-full font-mono text-[11px] text-white/55 hover:text-white"
            >
              ← Back to Sign-In
            </button>
          </form>
        )}

        {mode === "reset" && (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <input
              type="text"
              required
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              placeholder="Paste reset token"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 font-mono text-sm outline-none focus:border-white/50"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 characters)"
              className="h-10 w-full rounded-sm border border-white/15 bg-black/30 px-3 text-sm outline-none focus:border-white/50"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#F2EFE9] py-2.5 font-mono text-xs font-medium tracking-[0.16em] text-[#0C0C0E] uppercase"
            >
              {loading ? "Updating..." : "Reset Password"}
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="w-full font-mono text-[11px] text-white/55 hover:text-white"
            >
              ← Back to Sign-In
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/50 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Return to Public Archive</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
