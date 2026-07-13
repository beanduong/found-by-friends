import { CampaignAdmin } from "@/components/campaign-admin"
import { listCampaigns } from "@/lib/campaign-store"

export const dynamic = "force-dynamic"

export default async function CampaignsPage() {
  return <CampaignAdmin campaigns={await listCampaigns()} />
}
