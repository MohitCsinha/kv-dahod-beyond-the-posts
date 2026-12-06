"use client"

import { useEffect, useState } from "react"
import { ShieldAlert } from "lucide-react"

export function ScreenshotGuard() {
  const [obscured, setObscured] = useState(false)

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.tagName === "IMG") {
        e.preventDefault()
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "PrintScreen" ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") ||
        (e.metaKey && e.shiftKey && ["3", "4", "5"].includes(e.key))
      ) {
        e.preventDefault()
        setObscured(true)
        setTimeout(() => setObscured(false), 1800)
      }
    }

    const handleVisibility = () => {
      if (document.hidden) {
        setObscured(true)
      } else {
        setObscured(false)
      }
    }

    window.addEventListener("contextmenu", handleContextMenu)
    window.addEventListener("keydown", handleKeyDown)
    document.addEventListener("visibilitychange", handleVisibility)

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu)
      window.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [])

  if (!obscured) return null

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0C0C0E]/95 text-[#F2EFE9] backdrop-blur-xl">
      <ShieldAlert className="h-10 w-10 text-amber-300" />
      <p className="mt-4 font-serif text-2xl font-medium">
        Archival Privacy Protection
      </p>
      <p className="mt-1 font-mono text-xs text-white/60">
        Screenshots and printing are restricted for student privacy.
      </p>
    </div>
  )
}
