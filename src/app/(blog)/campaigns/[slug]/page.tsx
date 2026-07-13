import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { AffiliateDisclosure } from "@/components/blog/affiliate-disclosure"
import { ArticleHeader } from "@/components/blog/article-header"
import { ArticleProse } from "@/components/blog/article-prose"
import { ArticleTeaser } from "@/components/blog/article-teaser"
import { BlogShell } from "@/components/blog/blog-shell"
import { NewsletterSignup } from "@/components/blog/newsletter-signup"
import { ProductStoryCard } from "@/components/blog/product-story-card"
import { ADMIN_SESSION_COOKIE, hasValidAdminSession } from "@/lib/admin-auth"
import { getCampaign, getCampaignPublicationDate, getPublishedCampaign, listPublishedCampaigns } from "@/lib/campaign-store"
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

export default async function CampaignArticlePage({ params, searchParams }: PageProps<"/campaigns/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  let campaign = await getPublishedCampaign(slug)
  if (!campaign && query.preview === "1") {
    const session = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value
    if (hasValidAdminSession(session)) campaign = await getCampaign(slug)
  }
  if (!campaign) notFound()

  const products = await listProducts(campaign.id)
  const firstProduct = products[0]
  const relatedCampaigns = (await listPublishedCampaigns())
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
  const publishedAt = getCampaignPublicationDate(campaign) || campaign.createdAt
  const publishingDate = new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(publishedAt))

  return (
    <BlogShell>
      <article className="text-black">
        <ArticleHeader category={category} headline={campaign.headline} imageAlt={`Lifestyle-Aufnahme von ${firstProduct?.name || campaign.name}`} imageUrl={firstProduct?.imageUrl} publishedAt={publishedAt} publishingDate={publishingDate} />

        <ArticleProse><h2 className="sr-only">Einleitung</h2><p>{campaign.intro}</p></ArticleProse>

        {products.length > 0 ? (
          <section className="px-4 pb-[clamp(8rem,14vw,15rem)] sm:px-6">
            <h2 className="sr-only">Produkte</h2>
            <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-x-4 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductStoryCard affiliateLink={product.affiliateLink} description={product.description} headline={product.headline} id={product.id} imageUrl={product.imageUrl} key={product.id} name={product.name} />
              ))}
            </div>
          </section>
        ) : null}

        {relatedArticles.length > 0 ? (
          <section className="blog-rule border-t px-6 py-[clamp(8rem,13vw,14rem)] sm:px-10">
            <div className="mx-auto w-full max-w-7xl">
              <h2 className="blog-display font-blog-display text-[clamp(2.75rem,5vw,5.5rem)] leading-none">
                Weitere Artikel
              </h2>
              <div className="mt-16 grid grid-cols-1 gap-x-4 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((relatedArticle) => <ArticleTeaser headline={relatedArticle.headline} href={`/campaigns/${relatedArticle.slug}`} imageClassName="aspect-4/5" imageUrl={relatedArticle.imageUrl} key={relatedArticle.id} />)}
              </div>
            </div>
          </section>
        ) : null}

        <NewsletterSignup />
        <AffiliateDisclosure />
      </article>
    </BlogShell>
  )
}
