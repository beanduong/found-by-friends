import { notFound } from "next/navigation"

import { getCampaign } from "@/lib/campaign-store"
import { listProducts } from "@/lib/product-store"

export const dynamic = "force-dynamic"

export default async function CampaignArticlePage({ params }: PageProps<"/campaigns/[slug]">) {
  const { slug } = await params
  const campaign = await getCampaign(slug)
  if (!campaign) notFound()
  const products = await listProducts(campaign.id)
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16">
      <article>
        <header className="max-w-3xl"><p className="text-sm text-muted-foreground">{campaign.name}</p><h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{campaign.headline}</h1><p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">{campaign.intro}</p></header>
        {products.length > 0 ? <nav aria-label="Inhalt" className="my-12 border-y py-6"><p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">In this guide</p><ol className="grid gap-2 sm:grid-cols-2">{products.map((product, index) => <li key={product.id}><a className="text-sm hover:underline" href={`#${product.id}`}>{index + 1}. {product.headline}</a></li>)}</ol></nav> : null}
        <div className="divide-y">{products.map((product) => <section className="grid gap-6 py-12 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]" id={product.id} key={product.id}>{product.imageUrl ? <div aria-label={`Editorial-Bild für ${product.name}`} className="aspect-4/5 rounded-xl bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(product.imageUrl)})` }} /> : null}<div className="self-center"><p className="text-sm text-muted-foreground">{product.name}</p><h2 className="mt-2 text-2xl font-semibold">{product.headline}</h2><p className="mt-4 leading-relaxed text-muted-foreground">{product.description}</p><a className="mt-6 inline-block text-sm font-medium underline underline-offset-4" href={product.affiliateLink} rel="sponsored noreferrer" target="_blank">Produkt ansehen</a></div></section>)}</div>
      </article>
    </main>
  )
}
