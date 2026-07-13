import OpenAI, { toFile } from "openai"

import {
  BASE_IMAGE_GENERATION_PROMPT,
  buildProductContextMessage,
} from "@/lib/image-generation-prompt"
import { OPENAI_IMAGE_MODEL, OPENAI_TEXT_MODEL, OPENAI_TEXT_REASONING } from "@/lib/openai-config"

export const runtime = "nodejs"

const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])
const MAX_REFERENCE_IMAGES = 4
const MAX_FILE_SIZE = 50 * 1024 * 1024
const IMAGE_QUALITIES = new Set(["low", "high"] as const)
type ImageQuality = "low" | "high"
const IMAGE_VARIANTS = [
  {
    perspective:
      "A three-quarter view from a natural standing eye level, showing the product and its surrounding environment.",
    humanPresence:
      "Do not show any people or human body parts. Avoid hands, arms, legs, feet, faces, silhouettes, and reflections of people. Suggest recent human activity only through naturally placed objects.",
  },
  {
    perspective:
      "A high-angle or overhead view that reveals the product's shape, use, and nearby activity.",
    humanPresence:
      "Do not show any people or human body parts. Avoid hands, arms, legs, feet, faces, silhouettes, and reflections of people. Suggest recent human activity only through naturally placed objects.",
  },
  {
    perspective:
      "A side view from a lower or seated eye level, with foreground depth and a clearly different silhouette.",
    humanPresence:
      "Keep the scene unoccupied unless a person is clearly necessary to demonstrate the product's real use. If a person is necessary, show a complete, natural, unposed action rather than a cropped arm or hand entering the frame.",
  },
  {
    perspective:
      "An intimate close-up or detail-led view that highlights material, texture, and the product in use.",
    humanPresence:
      "Do not show people or human body parts. Let the product, material, and surrounding environment tell the story.",
  },
] as const

function getGeneratedImage(response: OpenAI.Responses.Response) {
  const image = response.output.find(
    (output) => output.type === "image_generation_call" && output.result
  )

  return image?.type === "image_generation_call" && image.result
    ? image.result
    : undefined
}

function getString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

function isValidAffiliateLink(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function parseTextIdeas(value: string, expectedCount: number, label: string) {
  const parsed = JSON.parse(value.replace(/^```json\s*|\s*```$/g, "")) as unknown

  if (
    !Array.isArray(parsed) ||
    parsed.length !== expectedCount ||
    !parsed.every((item) => typeof item === "string" && item.trim())
  ) {
    throw new Error(`Invalid Pinterest ${label} response.`)
  }

  return (parsed as string[]).map((item) => item.trim())
}

async function generateImage({
  openai,
  fileIds,
  productContext,
  variant,
  variationNumber,
  quality,
}: {
  openai: OpenAI
  fileIds: string[]
  productContext: string
  variant: (typeof IMAGE_VARIANTS)[number]
  variationNumber: number
  quality: ImageQuality
}) {
  const response = await openai.responses.create(
    {
      model: OPENAI_TEXT_MODEL,
      reasoning: OPENAI_TEXT_REASONING,
      instructions: BASE_IMAGE_GENERATION_PROMPT,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `${productContext}\n\nCreate variation ${variationNumber} of ${IMAGE_VARIANTS.length}. Use this required perspective: ${variant.perspective} Human-presence requirement: ${variant.humanPresence} Make its setting and composition clearly distinct from the other variations while preserving the referenced product accurately.`,
            },
            ...fileIds.map((fileId) => ({
              type: "input_image" as const,
              file_id: fileId,
              detail: "high" as const,
            })),
          ],
        },
      ],
      tools: [
        {
          type: "image_generation",
          model: OPENAI_IMAGE_MODEL,
          action: "generate",
          size: "1024x1280",
          quality,
          output_format: "jpeg",
          output_compression: 85,
        },
      ],
      tool_choice: { type: "image_generation" },
    },
    {
      maxRetries: 0,
      timeout: 10 * 60 * 1000,
    }
  )

  const finalImage = getGeneratedImage(response)

  if (!finalImage) {
    throw new Error(response.output_text || "OpenAI returned no generated image.")
  }

  return finalImage
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "OPENAI_API_KEY ist nicht konfiguriert." }, { status: 503 })
  }

  const formData = await request.formData()
  const productType = getString(formData, "productType")
  const optionalInformation = getString(formData, "optionalInformation")
  const affiliateLink = getString(formData, "affiliateLink")
  const quality = getString(formData, "quality") || "high"
  const productImages = formData
    .getAll("productImages")
    .filter((value): value is File => value instanceof File && value.size > 0)

  if (!productType.trim()) {
    return Response.json({ error: "Produkttyp ist erforderlich." }, { status: 400 })
  }

  if (!isValidAffiliateLink(affiliateLink)) {
    return Response.json({ error: "Ein gültiger Affiliate-Link ist erforderlich." }, { status: 400 })
  }

  if (!IMAGE_QUALITIES.has(quality as ImageQuality)) {
    return Response.json(
      { error: "Die Bildqualität muss low oder high sein." },
      { status: 400 }
    )
  }

  if (productImages.length === 0 || productImages.length > MAX_REFERENCE_IMAGES) {
    return Response.json(
      { error: `Lade zwischen 1 und ${MAX_REFERENCE_IMAGES} Produktbilder hoch.` },
      { status: 400 }
    )
  }

  const invalidImage = productImages.find(
    (file) => !SUPPORTED_IMAGE_TYPES.has(file.type) || file.size > MAX_FILE_SIZE
  )

  if (invalidImage) {
    return Response.json(
      { error: "Produktbilder müssen JPG, PNG oder WebP und höchstens 50 MB groß sein." },
      { status: 400 }
    )
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  const uploadedFileIds: string[] = []

  try {
    const productContext = buildProductContextMessage({
      productType,
      optionalInformation,
    })
    const contentContext = JSON.stringify({
      productType,
      optionalInformation: optionalInformation || null,
    })
    const [titlesResponse, descriptionsResponse, uploadedFiles] = await Promise.all([
      openai.responses.create({
        model: OPENAI_TEXT_MODEL,
        reasoning: OPENAI_TEXT_REASONING,
        instructions:
          "Create exactly six distinct potential Pinterest titles in German. Make them concise, specific, curiosity-led, and inspirational. They should sound like personal discoveries or useful finds, never like ads. Do not mention Amazon. Avoid clickbait, prices, discounts, URLs, hashtags, markdown, and invented product claims. Return only valid JSON: an array of exactly six strings.",
        input: contentContext,
      }),
      openai.responses.create({
        model: OPENAI_TEXT_MODEL,
        reasoning: OPENAI_TEXT_REASONING,
        instructions:
          "Create exactly six distinct potential Pinterest descriptions in German. Optimize them for an inspirational, discovery-led Pinterest content strategy. Write in a personal, warm, approachable voice, as if sharing a genuinely useful find with a friend. Focus on the idea, everyday use, mood, or problem it may solve without sounding promotional. Use relevant search language naturally, but do not keyword-stuff. Do not mention Amazon, sales, prices, discounts, URLs, hashtags, calls to buy, or invented product claims. Each description should be two or three natural sentences and work independently with any of the generated images. Return only valid JSON: an array of exactly six strings.",
        input: contentContext,
      }),
      Promise.all(
        productImages.map(async (file) => {
          const upload = await toFile(
            Buffer.from(await file.arrayBuffer()),
            file.name,
            { type: file.type }
          )
          const result = await openai.files.create({
            file: upload,
            purpose: "vision",
          })
          uploadedFileIds.push(result.id)
          return result.id
        })
      ),
    ])
    const titles = parseTextIdeas(titlesResponse.output_text, 6, "titles")
    const descriptions = parseTextIdeas(descriptionsResponse.output_text, 6, "descriptions")
    const imageData = await Promise.all(
      IMAGE_VARIANTS.map((variant, index) =>
        generateImage({
          openai,
          fileIds: uploadedFiles,
          productContext,
          variant,
          variationNumber: index + 1,
          quality: quality as ImageQuality,
        })
      )
    )

    return Response.json({
      images: imageData.map((base64) => ({
        imageDataUrl: `data:image/jpeg;base64,${base64}`,
        affiliateLink,
      })),
      titles,
      descriptions,
    })
  } catch (error) {
    console.error("Pinterest image generation failed.", error)
    const status =
      typeof error === "object" && error !== null && "status" in error
        ? error.status
        : undefined

    if (status === 520) {
      return Response.json(
        {
          error:
            "Der OpenAI-Bilddienst hat die lange Anfrage unterbrochen. Bitte warte eine Minute und versuche es erneut.",
        },
        { status: 503 }
      )
    }

    const message = error instanceof Error ? error.message : ""

    return Response.json(
      {
        error:
          process.env.NODE_ENV === "development" && message
            ? `OpenAI konnte das Bild nicht erstellen: ${message}`
            : "OpenAI konnte die Pinterest-Bilder nicht erstellen.",
      },
      { status: 502 }
    )
  } finally {
    await Promise.allSettled(
      uploadedFileIds.map((fileId) => openai.files.delete(fileId))
    )
  }
}
