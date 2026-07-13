import Link from "next/link"

export function BlogFooter() {
  return (
    <footer className="blog border-t border-black/15 bg-white px-6 py-8 text-black sm:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium tracking-[-0.02em]">© {new Date().getFullYear()} foundbyfriends</p>
        <nav aria-label="Rechtliches" className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link className="underline-offset-4 transition-colors hover:underline" href="/impressum">
            Impressum
          </Link>
          <Link className="underline-offset-4 transition-colors hover:underline" href="/datenschutz">
            Datenschutz
          </Link>
        </nav>
      </div>
    </footer>
  )
}
