import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

type ArticleTeaserProps = {
  headline: string
  href: string
  imageClassName: string
  imageUrl?: string | null
}

export function ArticleTeaser({ headline, href, imageClassName, imageUrl }: ArticleTeaserProps) {
  return (
    <article>
      <Link className="group block" href={href}>
        <div className={cn("relative overflow-hidden bg-muted", imageClassName)}>
          {imageUrl ? (
            <Image
              alt={`Teaserbild für ${headline}`}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.015]"
              fill
              sizes="(max-width: 1023px) 100vw, 66vw"
              src={imageUrl}
              unoptimized
            />
          ) : null}
        </div>
        <h2 className="blog-display mt-5 max-w-[22ch] font-blog-display text-[clamp(2rem,3.25vw,4rem)] leading-[1.02]">
          {headline}
        </h2>
        <span className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Artikel lesen</span>
      </Link>
    </article>
  )
}
