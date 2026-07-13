import "server-only"

import { getSupabase } from "@/lib/supabase"

export type StoredPin = { id: string; imageUrl: string; title: string; description: string; destinationUrl: string; createdAt: string; campaignId?: string; productId?: string; productType?: string; label?: string; template?: string }
type PinRow = { id: string; image_path: string; title: string; description: string; destination_path: string; created_at: string; campaign_id: string | null; product_id: string | null; product_type: string | null; label: string | null; template: string | null }
const PREFIX = "data:image/jpeg;base64,"

function mapPin(row: PinRow): StoredPin {
  const { data } = getSupabase().storage.from("pin-images").getPublicUrl(row.image_path)
  return { id: row.id, imageUrl: data.publicUrl, title: row.title, description: row.description, destinationUrl: row.destination_path, createdAt: row.created_at, campaignId: row.campaign_id ?? undefined, productId: row.product_id ?? undefined, productType: row.product_type ?? undefined, label: row.label ?? undefined, template: row.template ?? undefined }
}

export async function listStoredPins() {
  const { data, error } = await getSupabase().from("pins").select("*").order("created_at", { ascending: false })
  if (error) throw error
  return (data as PinRow[]).map(mapPin)
}

export async function listCampaignPins(campaignId: string) {
  const { data, error } = await getSupabase().from("pins").select("*").eq("campaign_id", campaignId).order("created_at")
  if (error) throw error
  return (data as PinRow[]).map(mapPin)
}

export async function createStoredPin(input: { imageDataUrl: string; title: string; description: string; campaignId: string; productId?: string; productType?: string }) {
  if (!input.imageDataUrl.startsWith(PREFIX)) throw new Error("Das ausgewählte Bild ist kein unterstütztes JPEG.")
  const image = Buffer.from(input.imageDataUrl.slice(PREFIX.length), "base64")
  if (!image.length || image.length > 15 * 1024 * 1024) throw new Error("Das ausgewählte Bild ist leer oder zu groß.")
  const supabase = getSupabase()
  const id = crypto.randomUUID()
  const imagePath = `${id}.jpg`
  const upload = await supabase.storage.from("pin-images").upload(imagePath, image, { contentType: "image/jpeg" })
  if (upload.error) throw upload.error
  const { data: campaign, error: campaignError } = await supabase.from("campaigns").select("slug").eq("id", input.campaignId).single()
  if (campaignError) { await supabase.storage.from("pin-images").remove([imagePath]); throw campaignError }
  const { data, error } = await supabase.from("pins").insert({ id, image_path: imagePath, title: input.title.trim(), description: input.description.trim(), destination_path: `/campaigns/${campaign.slug}`, campaign_id: input.campaignId, product_id: input.productId ?? null, product_type: input.productType?.trim() || null }).select().single()
  if (error) { await supabase.storage.from("pin-images").remove([imagePath]); throw error }
  return mapPin(data as PinRow)
}

export async function createCampaignPins(inputs: Array<{ image: Buffer; title: string; description: string; productId?: string; productType?: string; label?: string; template?: string }>, campaignId: string, campaignSlug: string) {
  const supabase = getSupabase()
  const uploadedPaths: string[] = []
  try {
    const rows = await Promise.all(inputs.map(async (input) => {
      if (!input.image.length || input.image.length > 15 * 1024 * 1024) throw new Error("Ein Pin-Bild ist leer oder zu groß.")
      const id = crypto.randomUUID()
      const imagePath = `${id}.jpg`
      const upload = await supabase.storage.from("pin-images").upload(imagePath, input.image, { contentType: "image/jpeg" })
      if (upload.error) throw upload.error
      uploadedPaths.push(imagePath)
      return { id, image_path: imagePath, title: input.title.trim(), description: input.description.trim(), destination_path: `/campaigns/${campaignSlug}`, campaign_id: campaignId, product_id: input.productId ?? null, product_type: input.productType?.trim() || null, label: input.label?.trim() || null, template: input.template?.trim() || null }
    }))
    const { data, error } = await supabase.from("pins").insert(rows).select()
    if (error) throw error
    return (data as PinRow[]).map(mapPin)
  } catch (error) {
    if (uploadedPaths.length) await supabase.storage.from("pin-images").remove(uploadedPaths)
    throw error
  }
}

export async function readStoredPinImage(id: string) {
  const { data, error } = await getSupabase().storage.from("pin-images").download(`${id}.jpg`)
  return error || !data ? null : Buffer.from(await data.arrayBuffer())
}

export async function replaceStoredPinImage(id: string, image: Buffer) {
  const { error } = await getSupabase().storage.from("pin-images").update(`${id}.jpg`, image, { contentType: "image/jpeg", upsert: true })
  if (error) throw error
}

export async function deleteStoredPin(id: string) {
  const supabase = getSupabase()
  const [{ error: rowError }, { error: imageError }] = await Promise.all([
    supabase.from("pins").delete().eq("id", id),
    supabase.storage.from("pin-images").remove([`${id}.jpg`]),
  ])
  return !rowError && !imageError
}
