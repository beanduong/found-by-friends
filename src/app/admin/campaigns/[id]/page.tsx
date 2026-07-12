import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ArrowUpRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCampaign } from "@/lib/campaign-store"
import { listCampaignPins } from "@/lib/pin-store"
import { listProducts } from "@/lib/product-store"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function CampaignAdminPage({ params }: PageProps<"/admin/campaigns/[id]">) {
  const { id } = await params
  const [campaign, products, pins] = await Promise.all([getCampaign(id), listProducts(id), listCampaignPins(id)])
  if (!campaign) notFound()

  const campaignPin = pins.find((pin) => !pin.productId)
  const productPins = pins.filter((pin) => pin.productId)
  const productNames = new Map(products.map((product) => [product.id, product.name]))

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <Link className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "-ml-2 text-muted-foreground")} href="/admin"><ArrowLeftIcon data-icon="inline-start" />Kampagnen</Link>
      <div className="mt-6 flex items-end justify-between gap-6 border-b pb-8">
        <div><p className="text-sm text-muted-foreground">Kampagne</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">{campaign.name}</h1></div>
        <Link className={cn(buttonVariants({ variant: "outline", size: "sm" }))} href={`/campaigns/${campaign.slug}`}>Blog ansehen<ArrowUpRightIcon data-icon="inline-end" /></Link>
      </div>

      <section className="py-8">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold">Kampagne</h2>
          <Badge variant="secondary">{products.length} {products.length === 1 ? "Produkt" : "Produkte"}</Badge>
        </div>
        <Card className={cn("grid gap-0 py-0", campaignPin && "lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]")}>
          {campaignPin ? (
            <div className="bg-muted">
              <div aria-label={campaignPin.title} className="aspect-4/5 h-full min-h-96 w-full bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(campaignPin.imageUrl)})` }} />
            </div>
          ) : null}
          <div className="flex flex-col py-6">
            <CardHeader>
              <CardDescription>Blogartikel</CardDescription>
              <CardTitle className="text-2xl leading-tight">{campaign.headline}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="whitespace-pre-line leading-6 text-muted-foreground">{campaign.intro}</p>

              {campaignPin ? (
                <div className="mt-7 rounded-lg bg-muted/60 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Kürzere Version für Pinterest</p>
                  <p className="mt-2 font-medium">{campaignPin.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{campaignPin.description}</p>
                </div>
              ) : null}

              <div className="mt-7">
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
        <div className="flex items-baseline justify-between gap-4">
          <div><h2 className="text-lg font-semibold">Produkt-Pins</h2><p className="mt-1 text-sm text-muted-foreground">Je Produkt zwei eigenständige Pins mit Bild, Titel und Beschreibung.</p></div>
          <p className="text-sm text-muted-foreground">{productPins.length} insgesamt</p>
        </div>
        {productPins.length ? (
          <div className="mt-5 space-y-4">
            {productPins.map((pin) => (
              <Card className="grid gap-0 py-0 md:grid-cols-[220px_minmax(0,1fr)]" key={pin.id}>
                <div aria-label={pin.title} className="aspect-4/5 h-full min-h-64 bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(pin.imageUrl)})` }} />
                <div className="flex min-w-0 flex-col justify-center py-6">
                  <CardHeader>
                    <CardDescription>{pin.productId ? productNames.get(pin.productId) || "Produkt-Pin" : "Produkt-Pin"}</CardDescription>
                    <CardTitle className="text-xl leading-snug">{pin.title}</CardTitle>
                  </CardHeader>
                  <CardContent><p className="leading-6 text-muted-foreground">{pin.description}</p></CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="mt-5 border-y py-8 text-sm text-muted-foreground">Noch keine Produkt-Pins in dieser Kampagne.</p>
        )}
      </section>
    </main>
  )
}
