import Link from "next/link"

export function BlogHeader() {
  return (
    <header className="blog border-b border-black/15 bg-white text-black">
      <div className="mx-auto flex max-w-7xl items-center px-6 py-5 sm:px-10">
        <Link
          aria-label="foundbyfriends Startseite"
          className="text-sm font-semibold tracking-[-0.03em]"
          href="/"
        >
          foundbyfriends
        </Link>
      </div>
    </header>
  )
}
