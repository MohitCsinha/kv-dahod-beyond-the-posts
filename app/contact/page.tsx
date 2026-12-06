"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, Mail, MapPin, ShieldAlert } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BlurText } from "@/components/motion/blur-text"

function ContactForm() {
  const searchParams = useSearchParams()
  const initialFrame = searchParams.get("frame") ?? ""

  const [requestType, setRequestType] = useState<
    "removal" | "correction" | "general"
  >(initialFrame ? "removal" : "general")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [frameNumber, setFrameNumber] = useState(initialFrame)
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: requestType,
          name,
          email,
          frameNumber,
          message,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Failed to submit request.")
        return
      }
      setSubmitted(true)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-sm border border-black/15 bg-card p-8 text-center dark:border-white/15">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
        <h2 className="mt-4 font-serif text-3xl font-medium">
          Request Received
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Thank you, {name}. Your{" "}
          {requestType === "general"
            ? "message"
            : `photo ${requestType} request`}{" "}
          has been logged for review by the KV Dahod archive team.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false)
            setMessage("")
          }}
          className="mt-6 rounded-full border border-black/20 px-6 py-2 font-mono text-xs tracking-[0.14em] uppercase hover:bg-foreground hover:text-background dark:border-white/20"
        >
          Send Another Request
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-sm border border-black/10 bg-card p-6 sm:p-8 dark:border-white/10"
    >
      <div>
        <label className="block font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
          Request Type
        </label>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {(
            [
              { id: "general", label: "General" },
              { id: "correction", label: "Correction" },
              { id: "removal", label: "Removal" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRequestType(item.id)}
              className={`rounded-sm border px-3 py-2 font-mono text-xs uppercase transition-colors ${
                requestType === item.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-black/15 text-muted-foreground hover:text-foreground dark:border-white/15"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
          >
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Student / Parent / Faculty"
            className="mt-2 h-11 w-full rounded-sm border border-black/15 bg-transparent px-3.5 text-sm outline-none focus:border-foreground dark:border-white/15"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-2 h-11 w-full rounded-sm border border-black/15 bg-transparent px-3.5 text-sm outline-none focus:border-foreground dark:border-white/15"
          />
        </div>
      </div>

      {requestType !== "general" && (
        <div>
          <label
            htmlFor="frame-number"
            className="block font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
          >
            Frame Number (if known)
          </label>
          <input
            id="frame-number"
            type="text"
            value={frameNumber}
            onChange={(e) => setFrameNumber(e.target.value)}
            placeholder="e.g. KVD-2026-014"
            className="mt-2 h-11 w-full rounded-sm border border-black/15 bg-transparent px-3.5 font-mono text-sm outline-none focus:border-foreground dark:border-white/15"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="contact-message"
          className="block font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
        >
          Details
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            requestType === "removal"
              ? "Please share the frame number or event and reason for removal..."
              : requestType === "correction"
                ? "Please share the updated caption, date, or photographer credit..."
                : "How can the KV Dahod archive team help?"
          }
          className="mt-2 w-full rounded-sm border border-black/15 bg-transparent p-3.5 text-sm outline-none focus:border-foreground dark:border-white/15"
        />
      </div>

      {error && (
        <p className="rounded-sm border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-foreground py-3 font-mono text-xs tracking-[0.18em] text-background uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit Request"}
      </button>
    </form>
  )
}

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-black/10 py-14 sm:py-20 dark:border-white/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
              Contact &amp; Archive Care
            </p>
            <BlurText
              text="Get in Touch"
              as="h1"
              className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl lg:text-6xl"
            />
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Reach out for general archive inquiries, to contribute unposted
              school photographs, or to request a caption correction or photo
              removal.
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-sm border border-black/10 p-6 dark:border-white/10">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                      Archive Desk
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      archive@kvdahod.edu.in
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                      Campus
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Kendriya Vidyalaya Dahod, Gujarat
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-black/10 pt-5 dark:border-white/10">
                  <p className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                    Social Media
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    <a
                      href="https://instagram.com/kvdahod"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-black/15 px-3.5 py-1.5 font-mono text-[11px] uppercase transition-colors hover:bg-foreground hover:text-background dark:border-white/15"
                    >
                      Instagram
                    </a>
                    <a
                      href="https://youtube.com/@kvdahod"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-black/15 px-3.5 py-1.5 font-mono text-[11px] uppercase transition-colors hover:bg-foreground hover:text-background dark:border-white/15"
                    >
                      YouTube
                    </a>
                    <a
                      href="https://x.com/kvdahod"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-black/15 px-3.5 py-1.5 font-mono text-[11px] uppercase transition-colors hover:bg-foreground hover:text-background dark:border-white/15"
                    >
                      X / Twitter
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-sm border border-black/10 bg-black/[0.03] p-6 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <h2 className="font-serif text-xl font-medium">
                      Photo Correction or Removal
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      We respect student and family privacy. If you appear in a
                      photograph and would like it removed or its caption
                      updated, select <strong>Removal</strong> or{" "}
                      <strong>Correction</strong> and include the frame number.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="font-mono text-xs text-muted-foreground">
                    Loading form...
                  </div>
                }
              >
                <ContactForm />
              </Suspense>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
