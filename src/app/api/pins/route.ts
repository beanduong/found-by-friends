import {
  createStoredPin,
  deleteStoredPin,
  listStoredPins,
  readStoredPinImage,
} from "@/lib/pin-store"

export const runtime = "nodejs"

function isCreatePinInput(
  input: unknown
): input is {
  imageDataUrl: string
  title: string
  description: string
  campaignId: string
  productId?: string
  productType?: string
} {
  return (
    typeof input === "object" &&
    input !== null &&
    "imageDataUrl" in input &&
    "title" in input &&
    "description" in input &&
    "campaignId" in input &&
    typeof input.imageDataUrl === "string" &&
    typeof input.title === "string" &&
    Boolean(input.title.trim()) &&
    typeof input.description === "string" &&
    Boolean(input.description.trim()) &&
    typeof input.campaignId === "string" &&
    (!("productId" in input) || typeof input.productId === "string") &&
    (!("productType" in input) || typeof input.productType === "string")
  )
}

export async function GET(request: Request) {
  const imageId = new URL(request.url).searchParams.get("image")

  if (imageId) {
    const image = await readStoredPinImage(imageId)
    if (!image) return new Response("Bild nicht gefunden.", { status: 404 })

    return new Response(new Uint8Array(image), {
      headers: {
        "Cache-Control": "private, no-cache",
        "Content-Type": "image/jpeg",
      },
    })
  }

  return Response.json({ pins: await listStoredPins() })
}

export async function POST(request: Request) {
  const input = (await request.json()) as unknown

  if (!isCreatePinInput(input)) {
    return Response.json({ error: "Die Pin-Daten sind unvollständig oder ungültig." }, { status: 400 })
  }

  try {
    return Response.json({ pin: await createStoredPin(input) }, { status: 201 })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Der Pin konnte nicht gespeichert werden." },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id")
  if (!id) return Response.json({ error: "Pin-ID fehlt." }, { status: 400 })

  const deleted = await deleteStoredPin(id)
  return deleted
    ? new Response(null, { status: 204 })
    : Response.json({ error: "Pin nicht gefunden." }, { status: 404 })
}
