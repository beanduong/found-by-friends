import OpenAI, { toFile } from "openai"

import { createCampaign, deleteCampaign } from "@/lib/campaign-store"
import { BASE_IMAGE_GENERATION_PROMPT } from "@/lib/image-generation-prompt"
import { OPENAI_IMAGE_MODEL, OPENAI_IMAGE_REASONING, OPENAI_TEXT_MODEL, OPENAI_TEXT_REASONING } from "@/lib/openai-config"
import { createCampaignPins } from "@/lib/pin-store"
import { createCampaignProducts } from "@/lib/product-store"
import { getSupabase } from "@/lib/supabase"

export const runtime = "nodejs"

const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])
const MAX_IMAGES_PER_PRODUCT = 4
const MAX_FILE_SIZE = 50 * 1024 * 1024
const IMAGE_CONCURRENCY = 4
const IMAGE_QUALITIES = new Set(["low", "high"] as const)
const CONTENT_LANGUAGES = new Set(["de", "en"] as const)
type ImageQuality = "low" | "high"
type ContentLanguage = "de" | "en"

type ProductInput = { id: string; name: string; description: string; affiliateLink: string }
type PinCopy = { title: string; description: string }
type GeneratedArticle = {
  headline: string
  intro: string
  campaignPin: PinCopy
  products: Array<{ name: string; headline: string; description: string; pins: [PinCopy, PinCopy] }>
}
type ProductAssets = { input: ProductInput; files: File[]; openaiFileIds: string[]; productId: string; referenceImagePaths: string[] }
type ImageTask = { key: string; fileIds: string[]; instruction: string }
type PendingPin = { image?: Buffer; title: string; description: string; productId?: string; productType?: string }

function getString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

function isValidUrl(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:" } catch { return false }
}

function parseProducts(value: string): ProductInput[] {
  const parsed = JSON.parse(value) as unknown
  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 20) throw new Error("Füge zwischen 1 und 20 Produkten hinzu.")
  return parsed.map((item) => {
    if (!item || typeof item !== "object") throw new Error("Die Produktdaten sind unvollständig.")
    const product = item as Record<string, unknown>
    if (typeof product.id !== "string" || typeof product.name !== "string" || !product.name.trim() || typeof product.description !== "string" || !product.description.trim() || typeof product.affiliateLink !== "string" || !isValidUrl(product.affiliateLink)) throw new Error("Jedes Produkt benötigt Name, Beschreibung und einen gültigen Affiliate-Link.")
    return { id: product.id, name: product.name.trim(), description: product.description.trim(), affiliateLink: product.affiliateLink }
  })
}

function isPinCopy(value: unknown): value is PinCopy {
  return Boolean(value && typeof value === "object" && typeof (value as PinCopy).title === "string" && (value as PinCopy).title.trim() && typeof (value as PinCopy).description === "string" && (value as PinCopy).description.trim())
}

function parseGeneratedArticle(value: string, productCount: number): GeneratedArticle {
  const parsed = JSON.parse(value.replace(/^```json\s*|\s*```$/g, "")) as Partial<GeneratedArticle>
  const productsValid = Array.isArray(parsed.products) && parsed.products.length === productCount && parsed.products.every((product) => product && typeof product.name === "string" && product.name.trim() && typeof product.headline === "string" && product.headline.trim() && typeof product.description === "string" && product.description.trim() && Array.isArray(product.pins) && product.pins.length === 2 && product.pins.every(isPinCopy))
  if (typeof parsed.headline !== "string" || !parsed.headline.trim() || typeof parsed.intro !== "string" || !parsed.intro.trim() || !isPinCopy(parsed.campaignPin) || !productsValid) throw new Error("OpenAI hat kein vollständiges Content-Paket zurückgegeben.")
  return parsed as GeneratedArticle
}

function extensionFor(file: File) {
  if (file.type === "image/png") return "png"
  if (file.type === "image/webp") return "webp"
  return "jpg"
}

function getGeneratedImage(response: OpenAI.Responses.Response) {
  const output = response.output.find((item) => item.type === "image_generation_call" && item.result)
  return output?.type === "image_generation_call" ? output.result : undefined
}

async function generateImage(openai: OpenAI, task: ImageTask, quality: ImageQuality) {
  const response = await openai.responses.create({
    model: OPENAI_TEXT_MODEL,
    reasoning: OPENAI_IMAGE_REASONING,
    instructions: BASE_IMAGE_GENERATION_PROMPT,
    input: [{ role: "user", content: [{ type: "input_text", text: task.instruction }, ...task.fileIds.map((fileId) => ({ type: "input_image" as const, file_id: fileId, detail: "high" as const }))] }],
    tools: [{ type: "image_generation", model: OPENAI_IMAGE_MODEL, action: "generate", size: "1024x1280", quality, output_format: "jpeg", output_compression: 85 }],
    tool_choice: { type: "image_generation" },
  }, { maxRetries: 0, timeout: 10 * 60 * 1000 })
  const image = getGeneratedImage(response)
  if (!image) throw new Error(response.output_text || "OpenAI hat kein Bild erzeugt.")
  return { key: task.key, image: Buffer.from(image, "base64") }
}

async function runWithConcurrency<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>) {
  const results = new Array<R>(items.length)
  let nextIndex = 0
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++
      results[index] = await worker(items[index])
    }
  }))
  return results
}

function selectCampaignProducts<T>(products: T[]) {
  return [...products].sort(() => Math.random() - 0.5).slice(0, Math.min(2, products.length))
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) return Response.json({ error: "OPENAI_API_KEY ist nicht konfiguriert." }, { status: 503 })
  let campaignId: string | undefined
  const referencePaths: string[] = []
  const blogImagePaths: string[] = []
  const openaiFileIds: string[] = []

  try {
    const formData = await request.formData()
    const topic = getString(formData, "topic")
    const additionalInformation = getString(formData, "additionalInformation")
    const language = getString(formData, "language") || "de"
    const quality = getString(formData, "quality") || "high"
    if (!topic) return Response.json({ error: "Das Kampagnenthema fehlt." }, { status: 400 })
    if (!CONTENT_LANGUAGES.has(language as ContentLanguage)) return Response.json({ error: "Die Sprache muss Deutsch oder Englisch sein." }, { status: 400 })
    if (!IMAGE_QUALITIES.has(quality as ImageQuality)) return Response.json({ error: "Die Bildqualität muss low oder high sein." }, { status: 400 })
    const products = parseProducts(getString(formData, "products"))
    const productFiles = new Map<string, File[]>()
    for (const product of products) {
      const files = formData.getAll(`productImages:${product.id}`).filter((value): value is File => value instanceof File && value.size > 0)
      if (files.length === 0 || files.length > MAX_IMAGES_PER_PRODUCT) return Response.json({ error: `Für „${product.name}“ werden 1–${MAX_IMAGES_PER_PRODUCT} Produktbilder benötigt.` }, { status: 400 })
      if (files.some((file) => !SUPPORTED_IMAGE_TYPES.has(file.type) || file.size > MAX_FILE_SIZE)) return Response.json({ error: "Produktbilder müssen JPG, PNG oder WebP und höchstens 50 MB groß sein." }, { status: 400 })
      productFiles.set(product.id, files)
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const contentLanguage = language === "en" ? "English" : "German"
    const [textResponse, uploadedReferences] = await Promise.all([
      openai.responses.create({
        model: OPENAI_TEXT_MODEL,
        reasoning: OPENAI_TEXT_REASONING,
        instructions: `Create a complete content package in ${contentLanguage} and respond exclusively with valid JSON containing headline, intro, campaignPin, and products. Write every generated text field in ${contentLanguage}, even when the supplied topic or product information uses another language. headline and intro belong to the blog article: headline is an editorial article headline; intro is a substantial, personal-sounding introduction of 650–700 characters including spaces, never more than 700 characters, arranged in 2–3 short paragraphs separated by double line breaks. Do not invent personal use, tests, or personal facts. campaignPin is the distinctly shorter social version of the same topic: title is concise and no more than 70 characters; description consists of 2–3 short sentences and no more than 350 characters. campaignPin must not simply repeat the blog text. products contains, for every input product in exactly the same order, name, headline, description, and pins. pins contains exactly two objects with title and description. Shorten every Amazon-style product name to a natural, human-readable name containing the product type and at most one important distinguishing feature. Remove dimensions, load capacities, keyword lists, shop language, and repetition unless a feature is essential for distinction. Write all product descriptions consistently: warm, editorial, concrete, 2–3 sentences, the same level of detail, and no invented facts. Pin copy must be specific, inspiring, and non-promotional. Do not mention Amazon, prices, discounts, URLs, hashtags, or invented properties. No Markdown.`,
        input: JSON.stringify({ language: contentLanguage, topic, additionalInformation: additionalInformation || null, products: products.map(({ name, description }) => ({ name, description })) }),
      }, { timeout: 2 * 60 * 1000 }),
      Promise.all(products.map(async (product) => {
        const fileIds = await Promise.all((productFiles.get(product.id) || []).map(async (file) => {
          const upload = await toFile(Buffer.from(await file.arrayBuffer()), file.name, { type: file.type })
          const result = await openai.files.create({ file: upload, purpose: "vision" })
          openaiFileIds.push(result.id)
          return result.id
        }))
        return { product, fileIds }
      })),
    ])
    const article = parseGeneratedArticle(textResponse.output_text, products.length)
    const campaign = await createCampaign({ name: topic, headline: article.headline, intro: article.intro })
    campaignId = campaign.id
    const supabase = getSupabase()

    const assets: ProductAssets[] = await Promise.all(uploadedReferences.map(async ({ product, fileIds }) => {
      const productId = crypto.randomUUID()
      const files = productFiles.get(product.id) || []
      const paths = await Promise.all(files.map(async (file, index) => {
        const path = `${campaign.id}/${productId}/${index + 1}-${crypto.randomUUID()}.${extensionFor(file)}`
        const upload = await supabase.storage.from("product-references").upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false })
        if (upload.error) throw upload.error
        referencePaths.push(path)
        return path
      }))
      return { input: product, files, openaiFileIds: fileIds, productId, referenceImagePaths: paths }
    }))

    const imageTasks: ImageTask[] = []
    assets.forEach((asset, index) => {
      const product = article.products[index]
      const context = `Campaign: ${article.headline}. Product: ${product.name}. Product context: ${product.description}.`
      imageTasks.push({ key: `blog:${asset.productId}`, fileIds: asset.openaiFileIds, instruction: `Create a new image using the attached product references. ${context} Create the finished editorial image for this product's blog block. Use a natural environmental three-quarter view and preserve the referenced product accurately.` })
      imageTasks.push({ key: `pin:${asset.productId}:0`, fileIds: asset.openaiFileIds, instruction: `Create a new image using the attached product references. ${context} Create a distinct Pinterest image with a high-angle or overhead composition. Preserve the product accurately and make the scene useful and discovery-led.` })
      imageTasks.push({ key: `pin:${asset.productId}:1`, fileIds: asset.openaiFileIds, instruction: `Create a new image using the attached product references. ${context} Create a distinct Pinterest image with an intimate side view or detail-led activity crop. Preserve the product accurately and make it clearly different from the other image.` })
    })
    const campaignSelection = selectCampaignProducts(assets)
    imageTasks.push({ key: "campaign", fileIds: campaignSelection.flatMap((asset) => asset.openaiFileIds), instruction: `Create the main Pinterest image for the campaign titled “${article.headline}”. Build one coherent editorial lifestyle scene using the attached references from ${campaignSelection.length === 2 ? "two selected products" : "the selected product"}. Keep both products recognizable at natural scale, with neither presented as an isolated hero object. The image should communicate the campaign theme rather than a single product.` })

    const generated = new Map((await runWithConcurrency(imageTasks, IMAGE_CONCURRENCY, (task) => generateImage(openai, task, quality as ImageQuality))).map((item) => [item.key, item.image]))
    const storedProducts = await Promise.all(assets.map(async (asset, index) => {
      const image = generated.get(`blog:${asset.productId}`)
      if (!image) throw new Error(`Das Blogbild für „${article.products[index].name}“ fehlt.`)
      const imagePath = `campaigns/${campaign.id}/${asset.productId}.jpg`
      const upload = await supabase.storage.from("pin-images").upload(imagePath, image, { contentType: "image/jpeg", upsert: false })
      if (upload.error) throw upload.error
      blogImagePaths.push(imagePath)
      const content = article.products[index]
      return { id: asset.productId, campaignId: campaign.id, name: content.name, headline: content.headline, description: content.description, affiliateLink: asset.input.affiliateLink, referenceImagePaths: asset.referenceImagePaths, imagePath, position: index }
    }))
    await createCampaignProducts(storedProducts)

    const pinInputs: PendingPin[] = [{ image: generated.get("campaign"), title: article.campaignPin.title, description: article.campaignPin.description }]
    assets.forEach((asset, index) => article.products[index].pins.forEach((pin, pinIndex) => pinInputs.push({ image: generated.get(`pin:${asset.productId}:${pinIndex}`), title: pin.title, description: pin.description, productId: asset.productId, productType: article.products[index].name })))
    if (pinInputs.some((pin) => !pin.image)) throw new Error("Mindestens ein Pin-Bild fehlt.")
    await createCampaignPins(pinInputs.map((pin) => ({ ...pin, image: pin.image! })), campaign.id, campaign.slug)
    return Response.json({ campaignId: campaign.id }, { status: 201 })
  } catch (error) {
    console.error("Campaign generation failed.", error)
    if (referencePaths.length) await getSupabase().storage.from("product-references").remove(referencePaths)
    if (blogImagePaths.length) await getSupabase().storage.from("pin-images").remove(blogImagePaths)
    if (campaignId) await deleteCampaign(campaignId).catch(() => undefined)
    const message = error instanceof Error ? error.message : "Die Kampagne konnte nicht erstellt werden."
    const status = typeof error === "object" && error !== null && "status" in error ? error.status : undefined
    if (status === 429) return Response.json({ error: "OpenAI verarbeitet derzeit zu viele Bildanfragen. Bitte versuche es in einigen Minuten erneut." }, { status: 503 })
    const inputError = error instanceof SyntaxError || message.startsWith("Füge") || message.startsWith("Die Produktdaten") || message.startsWith("Jedes Produkt")
    return Response.json({ error: process.env.NODE_ENV === "development" ? message : "Die Kampagne konnte nicht erstellt werden." }, { status: inputError ? 400 : 502 })
  } finally {
    if (openaiFileIds.length && process.env.OPENAI_API_KEY) {
      const cleanupClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      await Promise.allSettled(openaiFileIds.map((fileId) => cleanupClient.files.delete(fileId)))
    }
  }
}
