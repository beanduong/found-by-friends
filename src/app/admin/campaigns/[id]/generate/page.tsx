import { notFound } from "next/navigation"

import { PinStudio } from "@/components/pin-studio"
import { getCampaign } from "@/lib/campaign-store"

export default async function CampaignGeneratePage({ params }: PageProps<"/admin/campaigns/[id]/generate">) {
  const { id } = await params
  if (!(await getCampaign(id))) notFound()
  return <PinStudio campaignId={id} />
}
