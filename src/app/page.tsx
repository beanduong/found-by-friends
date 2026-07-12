import Link from "next/link"

import { listCampaigns } from "@/lib/campaign-store"

export const dynamic = "force-dynamic"

export default async function BlogHome() {
  const campaigns = await listCampaigns()
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <div className="max-w-2xl"><p className="text-sm font-medium text-muted-foreground">Ideas for considered everyday living</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">Useful finds, collected into practical guides.</h1><p className="mt-5 text-base leading-relaxed text-muted-foreground">Seasonal inspiration for balconies, gardens and homes—built around products that earn their place.</p></div>
      <div className="mt-14 grid gap-px border bg-border md:grid-cols-2">{campaigns.map((campaign) => <Link className="bg-background p-7 transition-colors hover:bg-muted/40" href={`/campaigns/${campaign.slug}`} key={campaign.id}><p className="text-xs text-muted-foreground">Guide</p><h2 className="mt-2 text-xl font-semibold">{campaign.headline}</h2><p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{campaign.intro}</p></Link>)}</div>
    </main>
  )
}
