"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Menu, Moon, Sun, X } from "lucide-react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/albums", label: "Albums" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

export function Navbar() {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    fetch("/api/auth/session")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) setSignedIn(true)
      })
      .catch(() => {})
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F7F5F0]/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0C0C0E]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-baseline gap-2.5">
          <span className="font-serif text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            KV DAHOD
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase sm:inline-block">
            Beyond the Posts
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-1 text-xs font-medium tracking-[0.16em] uppercase transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute right-0 -bottom-0.5 left-0 h-px bg-foreground" />
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href={signedIn ? "/profile" : "/login"}
              className="hidden rounded-full border border-black/15 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background sm:inline-block dark:border-white/15"
            >
              {signedIn ? "Profile" : "Sign In"}
            </Link>
            {mounted && (
            <button
              type="button"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label="Toggle color theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-foreground transition-colors hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-foreground md:hidden dark:border-white/15"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-black/10 bg-[#F7F5F0] px-4 py-4 md:hidden dark:border-white/10 dark:bg-[#0C0C0E]">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "py-1.5 text-xs font-medium tracking-[0.18em] uppercase",
                    active ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}
    </header>
  )
}
