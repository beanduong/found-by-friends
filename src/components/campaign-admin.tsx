import Link from "next/link"
import { ArrowUpRightIcon, PlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { isCampaignLive, type Campaign } from "@/lib/campaign-store"
import { cn } from "@/lib/utils"

function statusLabel(campaign: Campaign) {
  if (isCampaignLive(campaign)) return "Veröffentlicht"
  if (campaign.publicationStatus === "scheduled") return "Geplant"
  return "Entwurf"
}

export function CampaignAdmin({ campaigns }: { campaigns: Campaign[] }) {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="flex items-center justify-between gap-5 border-b pb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Kampagnen</h1>
        <Button nativeButton={false} render={<Link href="/admin/campaigns/new" />} size="default"><PlusIcon data-icon="inline-start" />Neue Kampagne</Button>
      </div>

      <section className="py-8">
        {campaigns.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {campaigns.map((campaign) => (
              <Card key={campaign.id} className="h-full">
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{campaign.name}</CardTitle>
                    <Badge variant="secondary">{statusLabel(campaign)}</Badge>
                  </div>
                  <CardDescription>{campaign.productCount} {campaign.productCount === 1 ? "Produkt" : "Produkte"}</CardDescription>
                </CardHeader>
                <CardFooter className="mt-auto justify-end gap-2 border-t">
                  {isCampaignLive(campaign) ? <Link aria-label="Blog ansehen" className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))} href={`/campaigns/${campaign.slug}`} title="Blog ansehen"><ArrowUpRightIcon /></Link> : null}
                  <Link className={cn(buttonVariants({ size: "sm" }))} href={`/admin/campaigns/${campaign.id}`}>Öffnen</Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed text-center">
            <p className="font-medium">Noch keine Kampagne</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Starte mit einem Thema und den ersten Produkten für deinen Affiliate-Artikel.</p>
            <Link className={cn(buttonVariants({ size: "sm" }), "mt-5")} href="/admin/campaigns/new"><PlusIcon data-icon="inline-start" />Kampagne erstellen</Link>
          </div>
        )}
      </section>
    </div>
  )
}
