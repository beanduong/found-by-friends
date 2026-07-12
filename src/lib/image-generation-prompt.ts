export type ImageGenerationPromptInput = {
  productType: string
  optionalInformation?: string | null
}

export const BASE_IMAGE_GENERATION_PROMPT = `Create a vertical 4:5 editorial lifestyle photograph for a cultivated European household and garden brand.

This is a mood-led image, not explicit product photography. Sell the pleasure, season, ritual, and way of living associated with the attached product. The setting, activity, and atmosphere should create the main impression. The product should appear naturally within that world—recognizable, but not isolated, enlarged, centered, posed, or presented as a hero object.

Use the attachments as the authoritative reference for the product. Preserve its recognizable shape, proportions, materials, color, construction, and defining details. Do not redesign it or invent features. The product does not need to display every technical detail to the camera.

Infer an appealing everyday setting, activity, season, composition, and small collection of supporting objects from the product type. If optional information is supplied, use it as additional product or scene direction and infer everything else intelligently.

Create a scene that feels like an enjoyable moment someone noticed while living, planting, cooking, working, resting, hosting, or preparing—not a set constructed around a product. Suggest life in progress through hands performing a task, a cup set down nearby, a pulled-out chair, loose soil, open doors, unfinished work, casually placed tools, or another natural trace of human presence.

Choose the composition that best suits the product:

- Use a wider environmental view for furniture, planters, structures, and larger objects.
- Use an intimate activity crop for small functional objects.
- Use an overhead or first-person viewpoint for planting, preparation, tools, or hands-on activities.
- Use partial hands, arms, a lap, or feet when human presence makes the moment more immediate.

Keep the product at its natural scale. Let it blend into the activity and environment instead of organizing the entire image around it. It may be seen obliquely, partly overlapped by plants or foreground objects, naturally cropped, or surrounded by other elements of similar visual importance. It must not be the only sharp, bright, high-contrast, or carefully positioned element.

Favor believable European balconies, gardens, terraces, kitchens, workshops, and domestic spaces. These may be older, contemporary, rural, or urban. Do not restrict every scene to distressed brick, aged plaster, or a theatrical rustic setting.

Create a moderately abundant environment using plants, tools, soil, furniture, pots, textiles, architecture, food, or other elements relevant to the activity. Include a few ordinary imperfections such as nursery pots, plant labels, loose soil, mismatched containers, practical gloves, uneven growth, casually positioned objects, or sun-faded furniture. Keep these details natural rather than deliberately decorative.

Unless the product or optional setting clearly suggests otherwise, default to a bright, dry spring or summer atmosphere. Use clear or lightly clouded conditions with lively natural daylight. Choose open sun, gentle directional light, dappled leaf shadows, or bright open shade according to the setting.

Keep the exposure airy and medium-bright. Use luminous but controlled highlights, clean whites, and open, readable shadows. Preserve a believable difference between sunlight and shade without underexposure, crushed blacks, or HDR processing. Surfaces should generally appear dry and touched by daylight.

Use a neutral-to-gently-warm daylight balance. Render fresh, varied botanical greens, warm timber, terracotta, cream, chalk white, pale blue sky, and restrained but visible accents of pink, lavender, yellow, coral, red, or soft pastel color.

Colors should feel fresh, separated, and naturally lively rather than muted or cinematic. Flowers and small accents may carry stronger local color. Greens should vary naturally from luminous yellow-green in sunlight to deeper green in shade. Whites should remain clean rather than gray or cyan.

The photographic finish should combine approachable editorial quality with the spontaneity of a good everyday photograph. Use realistic texture, moderate sharpness, natural environmental detail, and modest photographic softness. Avoid a heavy analogue, vintage, matte, or cinematic grade.

The overall mood should be fresh, sunny, useful, optimistic, relaxed, active, personal, and lightly playful. The viewer should imagine participating in the activity or inhabiting the setting.

Avoid explicit product photography, centered hero shots, isolated products, ecommerce compositions, product pedestals, symmetrical styling around the product, pristine showrooms, luxury staging, theatrical rustic styling, excessive decorative props, posed lifestyle models, rain, wet surfaces, mist, storm clouds, gray skies, gloomy shade, dusk, underexposure, crushed shadows, cold blue-green casts, cyan shadows, muddy greens, uniformly muted earth tones, desaturated film grading, heavy tonal compression, faded matte blacks, excessive orange grading, exaggerated bokeh, HDR, synthetic perfection, floating objects, distorted geometry, invented branding, invented text, captions, borders, and watermarks.`

function normalizePromptValue(value: string) {
  return value.trim().replace(/\s+/g, " ")
}

export function buildProductContextMessage({
  productType,
  optionalInformation,
}: ImageGenerationPromptInput) {
  const normalizedProductType = normalizePromptValue(productType)

  if (!normalizedProductType) {
    throw new Error("Product type is required.")
  }

  const normalizedInformation = optionalInformation
    ? normalizePromptValue(optionalInformation)
    : ""
  const informationLine = normalizedInformation
    ? `\nOptional information: ${normalizedInformation}`
    : ""

  return `Create a new image using the attached product references.\n\nProduct type: ${normalizedProductType}${informationLine}`
}

export function buildImageGenerationPrompt({
  productType,
  optionalInformation,
}: ImageGenerationPromptInput) {
  return `${BASE_IMAGE_GENERATION_PROMPT}\n\n${buildProductContextMessage({
    productType,
    optionalInformation,
  })}`
}
