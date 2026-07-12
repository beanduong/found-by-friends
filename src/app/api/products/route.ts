import { createProduct, listProducts } from "@/lib/product-store"

export async function GET(request: Request) {
  const campaignId = new URL(request.url).searchParams.get("campaignId")
  if (!campaignId) return Response.json({ error: "Kampagnen-ID fehlt." }, { status: 400 })
  return Response.json({ products: await listProducts(campaignId) })
}

export async function POST(request: Request) {
  const input = (await request.json()) as Record<string, unknown>
  if (typeof input.campaignId !== "string" || typeof input.name !== "string" || typeof input.productType !== "string" || typeof input.affiliateLink !== "string") return Response.json({ error: "Produktdaten sind unvollständig." }, { status: 400 })
  const product = await createProduct({ campaignId: input.campaignId, name: input.name, productType: input.productType, affiliateLink: input.affiliateLink, optionalInformation: typeof input.optionalInformation === "string" ? input.optionalInformation : "" })
  return Response.json({ product }, { status: 201 })
}
