import { buildImageGenerationPrompt } from "@/lib/image-generation-prompt"

type ImagePromptRequest = {
  productType?: string
  optionalInformation?: string
}

export async function POST(request: Request) {
  const input = (await request.json()) as ImagePromptRequest

  try {
    const prompt = buildImageGenerationPrompt({
      productType: input.productType ?? "",
      optionalInformation: input.optionalInformation,
    })

    return Response.json({ prompt })
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Prompt could not be built.",
      },
      { status: 400 }
    )
  }
}
