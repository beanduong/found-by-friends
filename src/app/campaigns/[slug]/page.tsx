import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

import { getCampaign, listCampaigns } from "@/lib/campaign-store"
import { listProducts } from "@/lib/product-store"

export const dynamic = "force-dynamic"

function getArticleCategory(source: string) {
  const normalizedSource = source.toLocaleLowerCase("de-DE")
  const categories = [
    { label: "Balkon & Garten", terms: ["balkon", "garden", "garten", "terrasse", "outdoor"] },
    { label: "Küche & Genuss", terms: ["küche", "kitchen", "kochen", "coffee", "kaffee"] },
    { label: "Wohnen & Interior", terms: ["wohnen", "wohnzimmer", "interior", "möbel", "home"] },
    { label: "Ordnung & Alltag", terms: ["ordnung", "aufbewahrung", "storage", "organisation"] },
  ]

  return (
    categories.find(({ terms }) => terms.some((term) => normalizedSource.includes(term)))?.label ??
    "Fundstücke & Ideen"
  )
}

export default async function CampaignArticlePage({ params }: PageProps<"/campaigns/[slug]">) {
  const { slug } = await params
  const campaign = await getCampaign(slug)
  if (!campaign) notFound()

  const products = await listProducts(campaign.id)
  const firstProduct = products[0]
  const relatedCampaigns = (await listCampaigns())
    .filter((relatedCampaign) => relatedCampaign.id !== campaign.id)
    .slice(0, 3)
  const relatedArticles = await Promise.all(
    relatedCampaigns.map(async (relatedCampaign) => {
      const relatedProducts = await listProducts(relatedCampaign.id)
      return {
        ...relatedCampaign,
        imageUrl: relatedProducts[0]?.imageUrl,
      }
    })
  )
  const category = getArticleCategory(
    [campaign.name, campaign.headline, ...products.flatMap((product) => [product.name, product.productType])].join(" ")
  )
  const publishingDate = new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(campaign.createdAt))

  return (
    <main className="flex-1 bg-background">
      <article className="text-black">
        <header className="grid min-h-[calc(100svh-4.5rem)] lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:px-[clamp(3rem,6vw,7rem)] lg:py-20">
            <p className="text-base leading-relaxed">
              {category}
            </p>
            <h1 className="mt-6 max-w-[12ch] font-serif text-[clamp(3rem,6vw,6.75rem)] leading-[0.94] font-normal tracking-[-0.045em] text-balance">
              {campaign.headline}
            </h1>
            <time className="mt-8 text-sm leading-relaxed" dateTime={campaign.createdAt}>
              Veröffentlicht am {publishingDate}
            </time>
          </div>

          {firstProduct?.imageUrl ? (
            <div className="relative min-h-[62svh] overflow-hidden bg-muted lg:min-h-full">
              <Image
                alt={`Lifestyle-Aufnahme von ${firstProduct.name}`}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                src={firstProduct.imageUrl}
                unoptimized
              />
            </div>
          ) : (
            <div className="min-h-[48svh] bg-muted lg:min-h-full" />
          )}
        </header>

        <section className="px-6 py-[clamp(7rem,13vw,14rem)] sm:px-10">
          <div className="mx-auto max-w-5xl">
            <h2 className="sr-only">Einleitung</h2>
            <p className="whitespace-pre-line text-[clamp(1.4rem,2.25vw,2rem)] leading-[1.38] font-normal tracking-[-0.015em]">
              {campaign.intro}
            </p>
          </div>
        </section>

        {products.length > 0 ? (
          <section className="px-4 pb-[clamp(8rem,14vw,15rem)] sm:px-6">
            <h2 className="sr-only">Produkte</h2>
            <div className="mx-auto flex w-full max-w-7xl flex-wrap gap-x-4 gap-y-16">
              {products.map((product) => (
                <article
                  className="flex min-w-0 flex-1 basis-full flex-col sm:basis-[calc((100%_-_1rem)/2)] lg:basis-[calc((100%_-_2rem)/3)]"
                  id={product.id}
                  key={product.id}
                >
                  <div className="relative aspect-4/5 overflow-hidden bg-muted">
                    {product.imageUrl ? (
                      <Image
                        alt={`Editorial-Bild für ${product.name}`}
                        className="object-cover"
                        fill
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        src={product.imageUrl}
                        unoptimized
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col items-start pt-4">
                    <h3 className="sr-only">{product.headline}</h3>
                    <p className="text-base leading-relaxed">
                      {product.description}
                    </p>
                    <a
                      className="mt-5 inline-block border border-black px-2 py-1 text-xs font-medium uppercase tracking-[0.08em] text-black transition-colors hover:bg-muted"
                      href={product.affiliateLink}
                      rel="sponsored noreferrer"
                      target="_blank"
                    >
                      Zum Produkt
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {relatedArticles.length > 0 ? (
          <section className="border-t border-black/15 px-6 py-[clamp(8rem,13vw,14rem)] sm:px-10">
            <div className="mx-auto w-full max-w-7xl">
              <h2 className="font-serif text-[clamp(2.75rem,5vw,5.5rem)] leading-none font-normal tracking-[-0.04em]">
                Weitere Artikel
              </h2>
              <div className="mt-16 grid grid-cols-1 gap-x-4 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((relatedArticle) => (
                  <Link
                    className="group flex min-w-0 flex-col"
                    href={`/campaigns/${relatedArticle.slug}`}
                    key={relatedArticle.id}
                  >
                    <div className="relative aspect-4/5 overflow-hidden bg-muted">
                      {relatedArticle.imageUrl ? (
                        <Image
                          alt={`Teaserbild für ${relatedArticle.headline}`}
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                          fill
                          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                          src={relatedArticle.imageUrl}
                          unoptimized
                        />
                      ) : null}
                    </div>
                    <h3 className="mt-5 font-serif text-[clamp(1.75rem,2.5vw,2.5rem)] leading-[1.05] font-normal tracking-[-0.025em]">
                      {relatedArticle.headline}
                    </h3>
                    <span className="mt-4 text-sm font-medium underline underline-offset-4">
                      Artikel lesen
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="flex min-h-[clamp(34rem,56vw,46rem)] items-center bg-white px-6 py-28 text-black sm:px-10">
          <div className="mx-auto w-full max-w-4xl">
            <h2 className="mx-auto max-w-[18ch] text-center font-serif text-[clamp(3rem,6vw,6.5rem)] leading-[0.95] font-normal tracking-[-0.045em] text-balance">
              Neue Fundstücke, direkt in dein Postfach
            </h2>
            <div className="mx-auto mt-16 flex max-w-3xl flex-col border-b border-black pb-3 sm:flex-row sm:items-center sm:gap-6">
              <label className="sr-only" htmlFor="newsletter-email">
                E-Mail-Adresse
              </label>
              <input
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-black outline-none placeholder:text-black/60"
                id="newsletter-email"
                name="email"
                placeholder="Deine E-Mail-Adresse"
                type="email"
              />
              <button
                className="self-start py-2 text-sm font-semibold uppercase tracking-[0.08em] text-black sm:self-auto"
                type="button"
              >
                Anmelden
              </button>
            </div>
          </div>
        </section>

        <footer className="border-t border-black/15 px-6 py-10 sm:px-10">
          <p className="mx-auto max-w-7xl text-xs leading-relaxed text-black">
            Hinweis: Die Bilder in diesem Beitrag wurden mit künstlicher Intelligenz erstellt und
            dienen der redaktionellen Illustration. Dieser Beitrag enthält Affiliate-Links
            (bezahlte Links). Als Amazon-Partner verdiene ich an qualifizierten Verkäufen. Für dich
            entstehen dadurch keine zusätzlichen Kosten.
          </p>
        </footer>
      </article>
    </main>
  )
}
