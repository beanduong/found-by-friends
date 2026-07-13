import "server-only"

import { getSupabase } from "@/lib/supabase"

export type PublicationStatus = "draft" | "scheduled" | "published"
export type Campaign = {
  id: string
  slug: string
  name: string
  headline: string
  intro: string
  productCount: number
  publicationStatus: PublicationStatus
  publishedAt: string | null
  scheduledAt: string | null
  createdAt: string
  updatedAt: string
}
type CampaignRow = {
  id: string
  slug: string
  name: string
  headline: string
  intro: string
  publication_status?: PublicationStatus
  published_at?: string | null
  scheduled_at?: string | null
  created_at: string
  updated_at: string
  products?: { count: number }[]
}
function mapCampaign(row: CampaignRow): Campaign {
  const publicationStatus = row.publication_status ?? "published"
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    headline: row.headline,
    intro: row.intro,
    productCount: row.products?.[0]?.count ?? 0,
    publicationStatus,
    publishedAt: row.published_at ?? (publicationStatus === "published" ? row.created_at : null),
    scheduledAt: row.scheduled_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function isCampaignLive(campaign: Campaign, now = new Date()) {
  return campaign.publicationStatus === "published" || (
    campaign.publicationStatus === "scheduled" &&
    campaign.scheduledAt !== null &&
    new Date(campaign.scheduledAt) <= now
  )
}

export function getCampaignPublicationDate(campaign: Campaign) {
  return campaign.publicationStatus === "scheduled" ? campaign.scheduledAt : campaign.publishedAt
}

export async function listCampaigns() {
  const { data, error } = await getSupabase().from("campaigns").select("*, products(count)").order("updated_at", { ascending: false })
  if (error) throw error
  return (data as CampaignRow[]).map(mapCampaign)
}
export async function listPublishedCampaigns() {
  const campaigns = await listCampaigns()
  return campaigns.filter((campaign) => isCampaignLive(campaign))
}
export async function getCampaign(idOrSlug: string) {
  const query = getSupabase().from("campaigns").select("*, products(count)")
  const { data, error } = /^[0-9a-f-]{36}$/i.test(idOrSlug) ? await query.eq("id", idOrSlug).maybeSingle() : await query.eq("slug", idOrSlug).maybeSingle()
  if (error) throw error
  return data ? mapCampaign(data as CampaignRow) : null
}
export async function getPublishedCampaign(idOrSlug: string) {
  const campaign = await getCampaign(idOrSlug)
  return campaign && isCampaignLive(campaign) ? campaign : null
}
export async function createCampaign(input: { name: string; headline: string; intro: string }) {
  const baseSlug = input.name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "campaign"
  const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 6)}`
  const { data, error } = await getSupabase().from("campaigns").insert({ slug, name: input.name.trim(), headline: input.headline.trim(), intro: input.intro.trim(), publication_status: "draft" }).select("*, products(count)").single()
  if (error) throw error
  return mapCampaign(data as CampaignRow)
}

export async function publishCampaign(id: string) {
  const publishedAt = new Date().toISOString()
  const { data, error } = await getSupabase().from("campaigns").update({ publication_status: "published", published_at: publishedAt, scheduled_at: null }).eq("id", id).select("*, products(count)").maybeSingle()
  if (error) throw error
  return data ? mapCampaign(data as CampaignRow) : null
}

export async function scheduleCampaign(id: string, scheduledAt: string) {
  const { data, error } = await getSupabase().from("campaigns").update({ publication_status: "scheduled", published_at: null, scheduled_at: scheduledAt }).eq("id", id).select("*, products(count)").maybeSingle()
  if (error) throw error
  return data ? mapCampaign(data as CampaignRow) : null
}

export async function deleteCampaign(id: string) {
  const supabase = getSupabase()
  const [{ data: products, error: productsError }, { data: pins, error: pinsError }] = await Promise.all([
    supabase.from("products").select("image_path, reference_image_paths").eq("campaign_id", id),
    supabase.from("pins").select("image_path").eq("campaign_id", id),
  ])
  if (productsError) throw productsError
  if (pinsError) throw pinsError

  const { error } = await supabase.from("campaigns").delete().eq("id", id)
  if (error) throw error

  const referencePaths = (products ?? []).flatMap((product) => Array.isArray(product.reference_image_paths) ? product.reference_image_paths.filter((path): path is string => typeof path === "string") : [])
  const generatedPaths = [
    ...(products ?? []).map((product) => product.image_path).filter((path): path is string => typeof path === "string"),
    ...(pins ?? []).map((pin) => pin.image_path).filter((path): path is string => typeof path === "string"),
  ]
  await Promise.allSettled([
    referencePaths.length ? supabase.storage.from("product-references").remove(referencePaths) : Promise.resolve(),
    generatedPaths.length ? supabase.storage.from("pin-images").remove(generatedPaths) : Promise.resolve(),
  ])
}
