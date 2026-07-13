import { PublishingCalendar } from "@/components/admin/publishing-calendar"
import { listCampaigns } from "@/lib/campaign-store"
import { listStoredPins } from "@/lib/pin-store"

export const dynamic = "force-dynamic"

export default async function CalendarPage() {
  const [campaigns, pins] = await Promise.all([listCampaigns(), listStoredPins()])

  return <PublishingCalendar campaigns={campaigns} pins={pins.map((pin) => ({
    campaignId: pin.campaignId,
    description: pin.description,
    imageUrl: pin.imageUrl,
    productId: pin.productId,
    title: pin.title,
  }))} />
}
