import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CopyLinkField } from "@/components/copy-link-field"
import { DeleteCampaignButton } from "@/components/delete-campaign-button"
import { PinImageEditor } from "@/components/pin-image-editor"
import { getCampaign } from "@/lib/campaign-store"
import { listCampaignPins } from "@/lib/pin-store"
import { listProducts } from "@/lib/product-store"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function CampaignAdminPage({ params }: PageProps<"/admin/campaigns/[id]">) {
  const { id } = await params
  const [campaign, products, pins] = await Promise.all([getCampaign(id), listProducts(id), listCampaignPins(id)])
  if (!campaign) notFound()

  const articlePins = pins.filter((pin) => !pin.productId)
  const productPins = pins.filter((pin) => pin.productId)
  const productNames = new Map(products.map((product) => [product.id, product.name]))
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="flex items-end justify-between gap-6 border-b pb-8">
        <div><h1 className="text-3xl font-semibold tracking-tight">{campaign.name}</h1></div>
        <div className="flex items-center gap-2">
          <DeleteCampaignButton campaignId={campaign.id} campaignName={campaign.name} />
          <Link className={cn(buttonVariants({ size: "sm" }))} href={`/admin/campaigns/${campaign.id}/schedule`}>
            Weiter zur Planung
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </div>
      </div>

      <section className="py-8">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold">Draft prüfen</h2>
          <Badge variant="secondary">{products.length} {products.length === 1 ? "Produkt" : "Produkte"}</Badge>
        </div>
        <Card className={cn("grid gap-0 p-4", products[0]?.imageUrl && "md:grid-cols-[220px_minmax(0,1fr)]")}>
          {products[0]?.imageUrl ? <div aria-label={`Titelbild für ${campaign.headline}`} className="aspect-4/5 w-full self-start rounded-lg bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(products[0].imageUrl)})` }} /> : null}
          <div className="flex flex-col py-6">
            <CardHeader>
              <CardDescription>Artikelvorschau</CardDescription>
              <CardTitle className="text-xl leading-snug">{campaign.headline}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="whitespace-pre-line leading-6 text-muted-foreground">{campaign.intro}</p>
              <CopyLinkField path={`/campaigns/${campaign.slug}`} />

              <Separator className="my-7" />

              <div>
                <p className="text-sm font-medium">Produkte in der Kampagne</p>
                <div className="mt-3 divide-y border-y">
                  {products.map((product) => (
                    <div className="flex gap-4 py-4" key={product.id}>
                      {product.imageUrl ? <div aria-label={`Generiertes Produktbild für ${product.name}`} className="h-24 w-20 shrink-0 rounded-md bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(product.imageUrl)})` }} /> : null}
                      <div className="min-w-0 self-center"><p className="font-medium">{product.name}</p><p className="mt-1 text-sm leading-5 text-muted-foreground">{product.description}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </div>
        </Card>
      </section>

      <section className="border-t py-8">
        <div className="flex items-baseline justify-between gap-4"><h2 className="text-lg font-semibold">Pins</h2><Badge variant="secondary">{pins.length} {pins.length === 1 ? "Pin" : "Pins"}</Badge></div>
        {articlePins.length ? <div className="mt-5"><p className="mb-3 text-sm font-medium text-muted-foreground">Artikel-Pins</p><div className="space-y-4">{articlePins.map((pin) => (
          <Card className="grid gap-0 p-4 md:grid-cols-[220px_minmax(0,1fr)]" key={pin.id}>
            <div aria-label={pin.title} className="relative aspect-4/5 w-full self-start overflow-hidden rounded-lg bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(pin.imageUrl)})` }}>
              <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
              <p className="absolute inset-x-5 top-1/2 -translate-y-1/2 text-left font-blog-display text-2xl leading-[0.95] text-white drop-shadow-sm">
                {campaign.headline}
              </p>
              <p className="absolute inset-x-4 bottom-4 text-center text-[10px] font-semibold tracking-[0.08em] text-white">
                foundbyfriends
              </p>
            </div>
            <div className="flex min-w-0 flex-col justify-center py-6"><CardHeader><CardDescription>{pin.template === "headline-overlay" ? "Headline auf Bild" : pin.label || "Artikel-Pin"}</CardDescription><CardTitle className="text-xl leading-snug">{pin.title}</CardTitle></CardHeader><CardContent><p className="leading-6 text-muted-foreground">{pin.description}</p><div className="mt-4"><PinImageEditor pinId={pin.id} /></div><CopyLinkField path={`/campaigns/${campaign.slug}`} /></CardContent></div>
          </Card>
        ))}</div></div> : null}
        {productPins.length ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm font-medium text-muted-foreground">Produkt-Pins</p>
            {productPins.map((pin) => (
              <Card className="grid gap-0 p-4 md:grid-cols-[220px_minmax(0,1fr)]" key={pin.id}>
                <div aria-label={pin.title} className="aspect-4/5 w-full self-start rounded-lg bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(pin.imageUrl)})` }} />
                <div className="flex min-w-0 flex-col justify-center py-6">
                  <CardHeader>
                    <CardDescription>{pin.productId ? productNames.get(pin.productId) || "Produkt-Pin" : "Produkt-Pin"}</CardDescription>
                    <CardTitle className="text-xl leading-snug">{pin.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-6 text-muted-foreground">{pin.description}</p>
                    <div className="mt-4"><PinImageEditor pinId={pin.id} /></div>
                    {pin.productId ? <CopyLinkField path={`/campaigns/${campaign.slug}#${pin.productId}`} /> : null}
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="mt-5 border-y py-8 text-sm text-muted-foreground">Noch keine Produkt-Pins in dieser Kampagne.</p>
        )}
      </section>
    </div>
  )
}
