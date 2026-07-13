import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"

import { ADMIN_SESSION_COOKIE, hasValidAdminSession } from "@/lib/admin-auth"
import { getCampaign, publishCampaign, scheduleCampaign } from "@/lib/campaign-store"

export const runtime = "nodejs"

async function hasAdminSession() {
  const session = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value
  return hasValidAdminSession(session)
}

export async function GET(_: Request, context: RouteContext<"/api/campaigns/[id]/publication">) {
  if (!await hasAdminSession()) return Response.json({ error: "Nicht autorisiert." }, { status: 401 })
  const { id } = await context.params
  const campaign = await getCampaign(id)
  return campaign ? Response.json({ campaign }) : Response.json({ error: "Kampagne nicht gefunden." }, { status: 404 })
}

export async function PATCH(request: Request, context: RouteContext<"/api/campaigns/[id]/publication">) {
  try {
    if (!await hasAdminSession()) return Response.json({ error: "Nicht autorisiert." }, { status: 401 })

    const { id } = await context.params
    const input = (await request.json()) as Record<string, unknown>
    const action = input.action

    if (action !== "publish" && action !== "schedule") {
      return Response.json({ error: "Ungültige Veröffentlichungsaktion." }, { status: 400 })
    }

    let campaign
    if (action === "publish") {
      campaign = await publishCampaign(id)
    } else {
      if (typeof input.scheduledAt !== "string") {
        return Response.json({ error: "Bitte wähle ein Veröffentlichungsdatum." }, { status: 400 })
      }
      const scheduledAt = new Date(input.scheduledAt)
      if (Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
        return Response.json({ error: "Der Veröffentlichungszeitpunkt muss in der Zukunft liegen." }, { status: 400 })
      }
      campaign = await scheduleCampaign(id, scheduledAt.toISOString())
    }

    if (!campaign) return Response.json({ error: "Kampagne nicht gefunden." }, { status: 404 })

    revalidatePath("/")
    revalidatePath(`/campaigns/${campaign.slug}`)
    revalidatePath(`/admin/campaigns/${campaign.id}`)
    revalidatePath("/admin/campaigns")
    revalidatePath("/admin/calendar")

    return Response.json({ campaign })
  } catch (error) {
    console.error("Updating campaign publication failed.", error)
    return Response.json({ error: "Der Veröffentlichungsstatus konnte nicht gespeichert werden." }, { status: 500 })
  }
}
