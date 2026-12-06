"use client"

import { useEffect } from "react"

const CHANNEL_NAME = "kvd_archive_updates"

export function notifyArchiveUpdated() {
  if (typeof window === "undefined") return
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME)
    channel.postMessage({ type: "ARCHIVE_UPDATED", at: Date.now() })
    channel.close()
  } catch {
    // Ignore if BroadcastChannel is unavailable
  }
}

export function useArchiveSync(onUpdate: () => void) {
  useEffect(() => {
    let channel: BroadcastChannel | null = null
    try {
      channel = new BroadcastChannel(CHANNEL_NAME)
      channel.onmessage = () => {
        onUpdate()
      }
    } catch {
      // Ignore
    }

    const handleFocus = () => onUpdate()
    window.addEventListener("focus", handleFocus)

    return () => {
      channel?.close()
      window.removeEventListener("focus", handleFocus)
    }
  }, [onUpdate])
}
