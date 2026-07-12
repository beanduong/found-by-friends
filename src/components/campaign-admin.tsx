import Link from "next/link"
import { ArrowRightIcon, PlusIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import type { Campaign } from "@/lib/campaign-store"
import { cn } from "@/lib/utils"

export function CampaignAdmin({ campaigns }: { campaigns: Campaign[] }) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b pb-8">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Content Operations</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Kampagnen</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Jede Kampagne verbindet einen Blogartikel, Affiliate-Produkte und die dazugehörigen Pins.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/admin/campaigns/new" />}><PlusIcon data-icon="inline-start" />Neue Kampagne</Button>
      </div>

      <section className="py-8">
        {campaigns.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {campaigns.map((campaign) => (
              <Card key={campaign.id}>
                <CardHeader>
                  <CardTitle>{campaign.name}</CardTitle>
                  <CardDescription>{campaign.productCount} {campaign.productCount === 1 ? "Produkt" : "Produkte"}</CardDescription>
                  <CardAction><ArrowRightIcon className="size-4 text-muted-foreground" /></CardAction>
                </CardHeader>
                <CardFooter className="gap-2">
                  <Link className={cn(buttonVariants({ size: "sm" }))} href={`/admin/campaigns/${campaign.id}`}>Öffnen</Link>
                  <Link className={cn(buttonVariants({ variant: "outline", size: "sm" }))} href={`/campaigns/${campaign.slug}`}>Blog ansehen</Link>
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
    </main>
  )
}
