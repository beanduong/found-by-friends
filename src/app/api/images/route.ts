import OpenAI, { toFile } from "openai"

import {
  BASE_IMAGE_GENERATION_PROMPT,
  buildProductContextMessage,
} from "@/lib/image-generation-prompt"

export const runtime = "nodejs"

const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])
const MAX_REFERENCE_IMAGES = 4
const MAX_FILE_SIZE = 50 * 1024 * 1024

type PinMetadata = {
  title: string
  description: string
}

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

function parsePinMetadata(value: string, imageCount: number) {
  const parsed = JSON.parse(value.replace(/^```json\s*|\s*```$/g, "")) as unknown

  if (!Array.isArray(parsed) || parsed.length !== imageCount) {
    throw new Error("Invalid Pinterest metadata response.")
  }

  return parsed.map((item) => {
    if (
      typeof item !== "object" ||
      item === null ||
      !("title" in item) ||
      !("description" in item) ||
      typeof item.title !== "string" ||
      typeof item.description !== "string"
    ) {
      throw new Error("Invalid Pinterest metadata item.")
    }

    return { title: item.title, description: item.description } satisfies PinMetadata
  })
}

async function generateImage({
  openai,
  fileIds,
  productContext,
  variation,
  imageCount,
}: {
  openai: OpenAI
  fileIds: string[]
  productContext: string
  variation: number
  imageCount: number
}) {
  const response = await openai.responses.create(
    {
      model: process.env.OPENAI_TEXT_MODEL || "gpt-5.6-terra",
      instructions: BASE_IMAGE_GENERATION_PROMPT,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `${productContext}\n\nCreate variation ${variation} of ${imageCount}. Make its setting and composition distinct from the other variations.`,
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
          model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2",
          action: "generate",
          size: "1024x1280",
          quality: "medium",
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
  const imageCount = Number.parseInt(getString(formData, "imageCount"), 10)
  const productImages = formData
    .getAll("productImages")
    .filter((value): value is File => value instanceof File && value.size > 0)

  if (!productType.trim()) {
    return Response.json({ error: "Produkttyp ist erforderlich." }, { status: 400 })
  }

  if (!isValidAffiliateLink(affiliateLink)) {
    return Response.json({ error: "Ein gültiger Affiliate-Link ist erforderlich." }, { status: 400 })
  }

  if (!Number.isInteger(imageCount) || imageCount < 1 || imageCount > 4) {
    return Response.json({ error: "Die Bildanzahl muss zwischen 1 und 4 liegen." }, { status: 400 })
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
    const metadataResponse = await openai.responses.create({
      model: process.env.OPENAI_TEXT_MODEL || "gpt-5.6-terra",
      instructions:
        "Create Pinterest metadata in German. Return only valid JSON: an array with exactly the requested number of objects. Every object must contain a concise title and a useful description. Do not include URLs, markdown, hashtags, or invented product claims.",
      input: JSON.stringify({
        imageCount,
        productType,
        optionalInformation: optionalInformation || null,
      }),
    })
    const metadata = parsePinMetadata(metadataResponse.output_text, imageCount)
    const uploadedFiles = await Promise.all(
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
    )
    const imageData = await Promise.all(
      Array.from({ length: imageCount }, (_, index) =>
        generateImage({
          openai,
          fileIds: uploadedFiles,
          productContext,
          variation: index + 1,
          imageCount,
        })
      )
    )

    return Response.json({
      results: imageData.map((base64, index) => ({
        imageDataUrl: `data:image/jpeg;base64,${base64}`,
        title: metadata[index]!.title,
        description: metadata[index]!.description,
        affiliateLink,
      })),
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
