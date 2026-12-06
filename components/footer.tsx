import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-black/10 bg-[#F2EFE8] text-foreground dark:border-white/10 dark:bg-[#08080A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-2xl font-semibold tracking-tight">
              KV DAHOD
            </p>
            <p className="mt-1 font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
              Beyond the Posts · Digital Photography Archive
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Preserving unposted school photographs, candid campus mornings, and
              shared memories of Kendriya Vidyalaya Dahod.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
              Archive
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/gallery"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  All Photographs
                </Link>
              </li>
              <li>
                <Link
                  href="/albums"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Event Albums
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  About the Archive
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Removal &amp; Corrections
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
              Permissions &amp; Privacy
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Only editorial-approved photographs are published. Downloads are
              enabled solely where photographer and institutional permissions
              apply.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-6 font-mono text-[11px] text-muted-foreground sm:flex-row sm:items-center dark:border-white/10">
          <span>© 2026 KV DAHOD — BEYOND THE POSTS</span>
          <span>KENDRIYA VIDYALAYA DAHOD · ARCHIVAL EDITION</span>
        </div>
      </div>
    </footer>
  )
}
