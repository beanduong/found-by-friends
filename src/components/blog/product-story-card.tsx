import Image from "next/image"

type ProductStoryCardProps = {
  affiliateLink: string
  description: string
  headline: string
  id: string
  imageUrl?: string | null
  name: string
}

export function ProductStoryCard({ affiliateLink, description, headline, id, imageUrl, name }: ProductStoryCardProps) {
  return (
    <article className="flex min-w-0 flex-col" id={id}>
      <div className="relative aspect-4/5 overflow-hidden bg-muted">
        {imageUrl ? <Image alt={`Editorial-Bild für ${name}`} className="object-cover" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" src={imageUrl} unoptimized /> : null}
      </div>
      <div className="flex flex-1 flex-col items-start pt-4">
        <h3 className="sr-only">{headline}</h3>
        <p className="text-base leading-relaxed">{description}</p>
        <a className="mt-5 inline-block border border-black px-2 py-1 text-xs font-medium uppercase tracking-[0.08em] text-black transition-colors hover:bg-muted" href={affiliateLink} rel="sponsored noreferrer" target="_blank">Zum Produkt</a>
      </div>
    </article>
  )
}
