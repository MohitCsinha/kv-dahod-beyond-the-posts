import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BlurText } from "@/components/motion/blur-text"

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-black/10 py-14 sm:py-20 dark:border-white/10">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
              About the Archive
            </p>
            <BlurText
              text="The Story Behind KV DAHOD — Beyond the Posts"
              as="h1"
              className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight sm:text-5xl lg:text-6xl"
            />
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-4xl space-y-14 px-4 sm:px-6 lg:px-8">
            <div className="space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>
                Every school year at{" "}
                <strong className="font-medium text-foreground">
                  Kendriya Vidyalaya Dahod
                </strong>{" "}
                generates thousands of photographs. Only a handful ever reach
                social media—usually a few stage highlights or group portraits.
                The rest—quiet morning assemblies, backstage rehearsals, science
                fair prototypes, and candid campus afternoons—often disappear
                into personal drives.
              </p>
              <p>
                <strong className="font-medium text-foreground">
                  KV DAHOD — BEYOND THE POSTS
                </strong>{" "}
                was created to change that. It is a dedicated, editorial
                photography archive built to preserve and showcase school
                photographs with the care, context, and respect they deserve.
              </p>
            </div>

            <div className="grid gap-8 border-y border-black/10 py-10 sm:grid-cols-2 dark:border-white/10">
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                  01 · Purpose
                </p>
                <h2 className="mt-2 font-serif text-2xl font-medium">
                  Preserving Unposted Memories
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Not every meaningful moment is made for an Instagram grid.
                  This archive gives equal weight to everyday campus life and
                  landmark annual events, organized by album, date, and event.
                </p>
              </div>

              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                  02 · Privacy &amp; Approval
                </p>
                <h2 className="mt-2 font-serif text-2xl font-medium">
                  Editorial Review First
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Only approved photographs are visible on this website.
                  Download permissions are respected per frame, and any student,
                  parent, or faculty member can request a correction or removal
                  at any time.
                </p>
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                Credits &amp; Acknowledgements
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium">
                Made Possible by the KV Dahod Community
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-sm border border-black/10 p-5 dark:border-white/10">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                    Student &amp; Alumni Photographers
                  </p>
                  <p className="mt-2 text-sm text-foreground">
                    Aarav Mehta, Rohan Verma, Devansh Patel, and the KV Dahod
                    Photography Club.
                  </p>
                </div>
                <div className="rounded-sm border border-black/10 p-5 dark:border-white/10">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                    Faculty &amp; Institutional Support
                  </p>
                  <p className="mt-2 text-sm text-foreground">
                    Priya Nair &amp; the Cultural &amp; Editorial Committee,
                    Kendriya Vidyalaya Dahod.
                  </p>
                </div>
              </div>

              <div className="mt-10">
                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-full border border-black/20 px-6 py-2.5 font-mono text-xs tracking-[0.16em] uppercase transition-colors hover:bg-foreground hover:text-background dark:border-white/20"
                >
                  Contact or Request Removal →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
