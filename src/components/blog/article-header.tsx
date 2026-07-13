import Image from "next/image"

type ArticleHeaderProps = {
  category: string
  headline: string
  imageUrl?: string | null
  imageAlt: string
  publishingDate: string
  publishedAt: string
}

export function ArticleHeader({ category, headline, imageUrl, imageAlt, publishingDate, publishedAt }: ArticleHeaderProps) {
  return (
    <header className="grid min-h-[calc(100svh-4.5rem)] lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:px-[clamp(3rem,6vw,7rem)] lg:py-20">
        <p className="text-base leading-relaxed">{category}</p>
        <h1 className="blog-display mt-6 max-w-[12ch] font-blog-display text-[clamp(3rem,6vw,6.75rem)] leading-[0.94] text-balance">
          {headline}
        </h1>
        <time className="mt-8 text-sm leading-relaxed" dateTime={publishedAt}>Veröffentlicht am {publishingDate}</time>
      </div>
      {imageUrl ? (
        <div className="relative min-h-[62svh] overflow-hidden bg-muted lg:min-h-full">
          <Image alt={imageAlt} className="object-cover" fill priority sizes="(max-width: 1023px) 100vw, 50vw" src={imageUrl} unoptimized />
        </div>
      ) : <div className="min-h-[48svh] bg-muted lg:min-h-full" />}
    </header>
  )
}
