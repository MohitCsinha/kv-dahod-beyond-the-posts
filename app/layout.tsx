import type { Metadata } from "next"
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { ScreenshotGuard } from "@/components/screenshot-guard"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
})

export const metadata: Metadata = {
  title: "KV DAHOD — BEYOND THE POSTS | Digital Photography Archive",
  description:
    "A curated digital photography archive for Kendriya Vidyalaya Dahod, preserving unposted moments, school events, and campus memories.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        geist.variable,
        fontMono.variable,
        cormorant.variable,
        "font-sans"
      )}
    >
      <body className="min-h-screen bg-[#F7F5F0] text-[#141413] selection:bg-[#141413] selection:text-[#F7F5F0] dark:bg-[#0C0C0E] dark:text-[#F2EFE9] dark:selection:bg-[#F2EFE9] dark:selection:text-[#0C0C0E]">
        <ThemeProvider>
          <ScreenshotGuard />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
