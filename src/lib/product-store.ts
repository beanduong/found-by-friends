import "server-only"

import { getSupabase } from "@/lib/supabase"

export type Product = { id: string; campaignId: string; name: string; productType: string; headline: string; description: string; affiliateLink: string; optionalInformation: string; referenceImagePaths: string[]; imagePath?: string; imageUrl?: string; pinCount: number; position: number; createdAt: string }
type ProductRow = { id: string; campaign_id: string; name: string; product_type: string; headline: string; description: string; affiliate_link: string; optional_information: string; reference_image_paths: unknown; image_path: string | null; position: number; created_at: string; pins?: { count: number }[] }
function mapProduct(row: ProductRow): Product {
  const imageUrl = row.image_path ? getSupabase().storage.from("pin-images").getPublicUrl(row.image_path).data.publicUrl : undefined
  return { id: row.id, campaignId: row.campaign_id, name: row.name, productType: row.product_type, headline: row.headline, description: row.description, affiliateLink: row.affiliate_link, optionalInformation: row.optional_information, referenceImagePaths: Array.isArray(row.reference_image_paths) ? row.reference_image_paths.filter((path): path is string => typeof path === "string") : [], imagePath: row.image_path ?? undefined, imageUrl, pinCount: row.pins?.[0]?.count ?? 0, position: row.position, createdAt: row.created_at }
}

export async function listProducts(campaignId: string) {
  const { data, error } = await getSupabase().from("products").select("*, pins(count)").eq("campaign_id", campaignId).order("position").order("created_at")
  if (error) throw error
  return (data as ProductRow[]).map(mapProduct)
}

export async function createProduct(input: { campaignId: string; name: string; productType: string; affiliateLink: string; optionalInformation?: string }) {
  const description = input.optionalInformation?.trim() ?? ""
  const { count } = await getSupabase().from("products").select("id", { count: "exact", head: true }).eq("campaign_id", input.campaignId)
  const { data, error } = await getSupabase().from("products").insert({ campaign_id: input.campaignId, name: input.name.trim(), product_type: input.productType.trim(), headline: input.name.trim(), description, affiliate_link: input.affiliateLink, optional_information: description, position: count ?? 0 }).select("*, pins(count)").single()
  if (error) throw error
  return mapProduct(data as ProductRow)
}

export async function createCampaignProducts(inputs: Array<{ id: string; campaignId: string; name: string; headline: string; description: string; affiliateLink: string; referenceImagePaths: string[]; imagePath: string; position: number }>) {
  const { data, error } = await getSupabase().from("products").insert(inputs.map((input) => ({ id: input.id, campaign_id: input.campaignId, name: input.name.trim(), product_type: input.name.trim(), headline: input.headline.trim(), description: input.description.trim(), affiliate_link: input.affiliateLink, optional_information: input.description.trim(), reference_image_paths: input.referenceImagePaths, image_path: input.imagePath, position: input.position }))).select("*, pins(count)")
  if (error) throw error
  return (data as ProductRow[]).map(mapProduct)
}
