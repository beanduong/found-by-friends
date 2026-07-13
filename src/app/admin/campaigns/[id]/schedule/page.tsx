import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { CampaignPublicationControls } from "@/components/campaign-publication-controls"
import { buttonVariants } from "@/components/ui/button"
import { getCampaign, getCampaignPublicationDate, isCampaignLive } from "@/lib/campaign-store"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function CampaignSchedulePage({ params }: PageProps<"/admin/campaigns/[id]/schedule">) {
  const { id } = await params
  const campaign = await getCampaign(id)
  if (!campaign) notFound()

  const publicationDate = getCampaignPublicationDate(campaign)
  const publicationLabel = publicationDate ? new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Berlin",
  }).format(new Date(publicationDate)) : null

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-8">
        <div>
          <p className="text-sm text-muted-foreground">{campaign.name}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Veröffentlichung planen</h1>
        </div>
        <Link className={cn(buttonVariants({ size: "sm", variant: "outline" }))} href={`/admin/campaigns/${campaign.id}`}>
          <ArrowLeftIcon data-icon="inline-start" />
          Draft prüfen
        </Link>
      </div>

      <section className="py-8">
        <CampaignPublicationControls campaignId={campaign.id} initialIsLive={isCampaignLive(campaign)} initialScheduledAt={campaign.scheduledAt} initialStatus={campaign.publicationStatus} publicationLabel={publicationLabel} />
      </section>
    </div>
  )
}
