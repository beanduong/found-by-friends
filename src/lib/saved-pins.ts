export type SavedPin = {
  id: string
  imageUrl: string
  title: string
  description: string
  destinationUrl: string
  createdAt: string
  campaignId?: string
  productId?: string
  productType?: string
}

export async function savePin(input: {
  imageDataUrl: string
  title: string
  description: string
  campaignId: string
  productId?: string
  productType?: string
}) {
  const response = await fetch("/api/pins", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  const data = (await response.json()) as { pin?: SavedPin; error?: string }

  if (!response.ok || !data.pin) {
    throw new Error(data.error || "Der Pin konnte nicht gespeichert werden.")
  }

  return data.pin
}

export async function removeSavedPin(id: string) {
  const response = await fetch(`/api/pins?id=${encodeURIComponent(id)}`, { method: "DELETE" })
  if (!response.ok) {
    const data = (await response.json()) as { error?: string }
    throw new Error(data.error || "Der Pin konnte nicht entfernt werden.")
  }
}
