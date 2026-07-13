import OpenAI, { toFile } from "openai"

import { OPENAI_IMAGE_MODEL, OPENAI_TEXT_MODEL } from "@/lib/openai-config"
import { readStoredPinImage, replaceStoredPinImage } from "@/lib/pin-store"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const input = await request.json() as { pinId?: string; prompt?: string }
  if (!input.pinId || !input.prompt?.trim()) return Response.json({ error: "Pin und Bearbeitungswunsch sind erforderlich." }, { status: 400 })
  if (!process.env.OPENAI_API_KEY) return Response.json({ error: "OPENAI_API_KEY ist nicht konfiguriert." }, { status: 503 })
  const image = await readStoredPinImage(input.pinId)
  if (!image) return Response.json({ error: "Pin-Bild nicht gefunden." }, { status: 404 })
  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const file = await toFile(image, "pin.jpg", { type: "image/jpeg" })
    const response = await openai.responses.create({
      model: OPENAI_TEXT_MODEL,
      input: [{ role: "user", content: [{ type: "input_text", text: `Edit the attached Pinterest image. ${input.prompt.trim()} Preserve the 4:5 portrait format and all unrelated visual details. Do not add text, captions, logos, borders, or watermarks.` }, { type: "input_image", file_id: (await openai.files.create({ file, purpose: "vision" })).id, detail: "high" }] }],
      tools: [{ type: "image_generation", model: OPENAI_IMAGE_MODEL, action: "edit", size: "1024x1280", quality: "high", output_format: "jpeg", output_compression: 85 }],
      tool_choice: { type: "image_generation" },
    })
    const output = response.output.find((item) => item.type === "image_generation_call" && item.result)
    if (output?.type !== "image_generation_call" || !output.result) throw new Error("OpenAI hat kein bearbeitetes Bild erzeugt.")
    await replaceStoredPinImage(input.pinId, Buffer.from(output.result, "base64"))
    return Response.json({ imageUrl: `/api/pins?image=${encodeURIComponent(input.pinId)}&v=${Date.now()}` })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Bild konnte nicht bearbeitet werden." }, { status: 502 })
  }
}
