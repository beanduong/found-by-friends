import OpenAI from "openai"

import { OPENAI_TEXT_MODEL, OPENAI_TEXT_REASONING } from "@/lib/openai-config"

type Brief = {
  niche?: string
  audience?: string
  productLinks?: string
  scene?: string
  ratio?: string
}

export async function POST(request: Request) {
  const brief = (await request.json()) as Brief
  const niche = brief.niche?.trim()

  if (!niche || !brief.productLinks?.trim() || !brief.scene?.trim()) {
    return Response.json(
      { error: "Nische, Amazon-Produkte und Look & Feel sind erforderlich." },
      { status: 400 }
    )
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: "OPENAI_API_KEY ist nicht konfiguriert." },
      { status: 503 }
    )
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const response = await openai.responses.create({
      model: OPENAI_TEXT_MODEL,
      reasoning: OPENAI_TEXT_REASONING,
      instructions:
        "You are a Pinterest creative strategist. Return only valid JSON: an array of exactly three objects with string fields title, angle, pinCopy, productUse, and commerciality. commerciality must be exactly Editorial, Soft sell, or Product focus. Balance inspiration with commerce. Avoid generic marketing language. Write in the same language as the user's brief.",
      input: JSON.stringify({
        niche,
        audience: brief.audience,
        products: brief.productLinks,
        scene: brief.scene,
        format: brief.ratio,
      }),
    })

    const concepts = JSON.parse(response.output_text.replace(/^```json\s*|\s*```$/g, ""))
    if (!Array.isArray(concepts) || concepts.length !== 3) {
      throw new Error("OpenAI returned an invalid concept response.")
    }

    return Response.json({ concepts, source: "openai" })
  } catch (error) {
    console.error("OpenAI concept generation failed.", error)
    return Response.json(
      { error: "OpenAI konnte keine gültigen Konzepte erstellen." },
      { status: 502 }
    )
  }
}
