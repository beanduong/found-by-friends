import Image from "next/image"
import Link from "next/link"

import { listCampaigns } from "@/lib/campaign-store"
import { listProducts } from "@/lib/product-store"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

const articleLayouts = [
  {
    article: "lg:col-span-8",
    image: "aspect-[16/10]",
  },
  {
    article: "lg:col-span-4 lg:mt-32",
    image: "aspect-4/5",
  },
  {
    article: "lg:col-span-5 lg:col-start-2",
    image: "aspect-4/5",
  },
  {
    article: "lg:col-span-6 lg:col-start-7 lg:mt-20",
    image: "aspect-[3/2]",
  },
] as const

export default async function BlogHome() {
  const campaigns = await listCampaigns()
  const articles = await Promise.all(
    campaigns.map(async (campaign) => {
      const products = await listProducts(campaign.id)
      return {
        ...campaign,
        imageUrl: products[0]?.imageUrl,
      }
    })
  )

  return (
    <main className="flex-1 bg-white text-black">
      <section className="border-b border-black/15 px-6 py-[clamp(4rem,9vw,9rem)] sm:px-10">
        <div className="mx-auto w-full max-w-7xl">
          <h1 className="text-[clamp(2.7rem,10.8vw,10rem)] leading-[0.78] font-semibold tracking-[-0.075em]">
            foundbyfriends
          </h1>
          <p className="mt-[clamp(4rem,8vw,8rem)] max-w-4xl font-serif text-[clamp(2.25rem,4.5vw,5rem)] leading-[1.02] font-normal tracking-[-0.04em] text-balance">
            Willkommen bei foundbyfriends – Fundstücke und Ideen für ein schöneres, leichteres
            Zuhause.
          </p>
        </div>
      </section>

      {articles.length > 0 ? (
        <section className="px-6 py-[clamp(5rem,10vw,10rem)] sm:px-10">
          <h2 className="sr-only">Artikel entdecken</h2>
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-x-6 gap-y-24 lg:grid-cols-12 lg:gap-y-32">
            {articles.map((article, index) => {
              const layout = articleLayouts[index % articleLayouts.length]!

              return (
                <article className={layout.article} key={article.id}>
                  <Link className="group block" href={`/campaigns/${article.slug}`}>
                    <div className={cn("relative overflow-hidden bg-muted", layout.image)}>
                      {article.imageUrl ? (
                        <Image
                          alt={`Teaserbild für ${article.headline}`}
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                          fill
                          sizes="(max-width: 1023px) 100vw, 66vw"
                          src={article.imageUrl}
                          unoptimized
                        />
                      ) : null}
                    </div>
                    <h2 className="mt-5 max-w-[22ch] font-serif text-[clamp(2rem,3.25vw,4rem)] leading-[1.02] font-normal tracking-[-0.035em]">
                      {article.headline}
                    </h2>
                    <span className="mt-4 inline-block text-sm font-medium underline underline-offset-4">
                      Artikel lesen
                    </span>
                  </Link>
                </article>
              )
            })}
          </div>
        </section>
      ) : (
        <section className="px-6 py-24 sm:px-10">
          <p className="mx-auto max-w-7xl text-lg">Die ersten Artikel entstehen gerade.</p>
        </section>
      )}
    </main>
  )
}
