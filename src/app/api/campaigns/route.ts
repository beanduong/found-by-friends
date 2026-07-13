import { createCampaign, deleteCampaign, getCampaign, listPublishedCampaigns } from "@/lib/campaign-store"

export const runtime = "nodejs"

export async function GET() {
  return Response.json({ campaigns: await listPublishedCampaigns() })
}

export async function POST(request: Request) {
  const input = (await request.json()) as Record<string, unknown>
  if (typeof input.name !== "string" || !input.name.trim()) {
    return Response.json({ error: "Kampagnenname fehlt." }, { status: 400 })
  }
  const campaign = await createCampaign({
    name: input.name,
    headline: typeof input.headline === "string" && input.headline.trim() ? input.headline : input.name,
    intro: typeof input.intro === "string" ? input.intro : "",
  })
  return Response.json({ campaign }, { status: 201 })
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id")
  if (!id) return Response.json({ error: "Kampagnen-ID fehlt." }, { status: 400 })
  const campaign = await getCampaign(id)
  if (!campaign) return Response.json({ error: "Kampagne nicht gefunden." }, { status: 404 })
  await deleteCampaign(id)
  return new Response(null, { status: 204 })
}
