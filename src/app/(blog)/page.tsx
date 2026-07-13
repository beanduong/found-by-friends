import { ArticleTeaser } from "@/components/blog/article-teaser"
import { BlogShell } from "@/components/blog/blog-shell"
import { listPublishedCampaigns } from "@/lib/campaign-store"
import { listProducts } from "@/lib/product-store"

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
  const campaigns = await listPublishedCampaigns()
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
    <BlogShell className="bg-white text-black">
      <section className="blog-rule border-b px-6 py-[clamp(4rem,9vw,9rem)] sm:px-10">
        <div className="mx-auto w-full max-w-7xl">
          <h1 className="text-[clamp(2.7rem,10.8vw,10rem)] leading-[0.78] font-semibold tracking-[-0.075em]">
            foundbyfriends
          </h1>
          <p className="blog-display mt-[clamp(4rem,8vw,8rem)] max-w-4xl font-blog-display text-[clamp(2.25rem,4.5vw,5rem)] leading-[1.02] text-balance">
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

              return <div className={layout.article} key={article.id}><ArticleTeaser headline={article.headline} href={`/campaigns/${article.slug}`} imageClassName={layout.image} imageUrl={article.imageUrl} /></div>
            })}
          </div>
        </section>
      ) : (
        <section className="px-6 py-24 sm:px-10">
          <p className="mx-auto max-w-7xl text-lg">Die ersten Artikel entstehen gerade.</p>
        </section>
      )}
    </BlogShell>
  )
}
