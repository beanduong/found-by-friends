"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  CheckIcon,
  ImageIcon,
  LoaderCircleIcon,
  WandSparklesIcon,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { savePin } from "@/lib/saved-pins"

type ImageResult = {
  imageDataUrl: string
  affiliateLink: string
}

type GenerationResult = {
  images: ImageResult[]
  titles: string[]
  descriptions: string[]
}

export function PinStudio({ campaignId }: { campaignId?: string } = {}) {
  const router = useRouter()
  const [productType, setProductType] = useState("")
  const [optionalInformation, setOptionalInformation] = useState("")
  const [affiliateLink, setAffiliateLink] = useState("")
  const [lowQuality, setLowQuality] = useState(false)
  const [productImages, setProductImages] = useState<File[]>([])
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [productId, setProductId] = useState<string | null>(null)
  const [savedPinCount, setSavedPinCount] = useState(0)
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const [selectedTitle, setSelectedTitle] = useState<number | null>(null)
  const [selectedDescription, setSelectedDescription] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  async function createImages() {
    if (!productType.trim() || !affiliateLink.trim() || productImages.length === 0) {
      setError("Produkttyp, mindestens ein Produktbild und Affiliate-Link sind erforderlich.")
      return
    }

    setIsLoading(true)
    setResult(null)
    setProductId(null)
    setSavedPinCount(0)
    setSelectedImage(null)
    setSelectedTitle(null)
    setSelectedDescription(null)
    setError("")

    try {
      const formData = new FormData()
      formData.set("productType", productType)
      formData.set("optionalInformation", optionalInformation)
      formData.set("affiliateLink", affiliateLink)
      formData.set("quality", lowQuality ? "low" : "high")
      productImages.forEach((file) => formData.append("productImages", file))

      const response = await fetch("/api/images", {
        method: "POST",
        body: formData,
      })
      const data = (await response.json()) as {
        images?: ImageResult[]
        titles?: string[]
        descriptions?: string[]
        error?: string
      }

      if (!response.ok || !data.images || !data.titles || !data.descriptions) {
        throw new Error(data.error || "Der Pinterest-Content konnte nicht erstellt werden.")
      }

      setResult({
        images: data.images,
        titles: data.titles,
        descriptions: data.descriptions,
      })
      if (campaignId) {
        const productResponse = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ campaignId, name: productType, productType, affiliateLink, optionalInformation }) })
        const productData = (await productResponse.json()) as { product?: { id: string }; error?: string }
        if (!productResponse.ok || !productData.product) throw new Error(productData.error || "Das Produkt konnte nicht gespeichert werden.")
        setProductId(productData.product.id)
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Ein unbekannter Fehler ist aufgetreten."
      )
    } finally {
      setIsLoading(false)
    }
  }

  async function saveSelectedPin() {
    if (
      !result ||
      selectedImage === null ||
      selectedTitle === null ||
      selectedDescription === null
    ) {
      setError("Wähle ein Bild, einen Titel und eine Beschreibung aus.")
      return
    }

    const image = result.images[selectedImage]
    const title = result.titles[selectedTitle]
    const description = result.descriptions[selectedDescription]

    if (!image || !title || !description) {
      setError("Die ausgewählte Kombination ist nicht mehr verfügbar.")
      return
    }

    try {
      await savePin({
        imageDataUrl: image.imageDataUrl,
        title,
        description,
        campaignId: campaignId!,
        productId: productId ?? undefined,
        productType,
      })
      setSavedPinCount((count) => count + 1)
      setSelectedImage(null)
      setSelectedTitle(null)
      setSelectedDescription(null)
      router.refresh()
    } catch {
      setError("Der Pin konnte im Browser nicht gespeichert werden.")
    }
  }

  return (
    <main className="flex-1 bg-background">
      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-[420px_1fr]">
        <section className="border-b px-6 py-10 lg:border-r lg:border-b-0">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight">Pinterest-Content erstellen</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Vier 4:5-Motive, sechs Titelideen und sechs persönliche Beschreibungen aus einem
              Produktbriefing.
            </p>
          </div>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="product-type">Produkttyp</FieldLabel>
              <Input
                id="product-type"
                required
                value={productType}
                onChange={(event) => setProductType(event.target.value)}
              />
              <FieldDescription>
                Die Produktkategorie bestimmt Szene, Aktivität und Bildausschnitt.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="product-images">Produktbilder</FieldLabel>
              <Input
                id="product-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                required
                onChange={(event) =>
                  setProductImages(Array.from(event.target.files ?? []).slice(0, 4))
                }
              />
              <FieldDescription>
                {productImages.length > 0
                  ? productImages.map((file) => file.name).join(", ")
                  : "Bis zu vier JPG-, PNG- oder WebP-Dateien, jeweils maximal 50 MB."}
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="optional-information">Optionale Informationen</FieldLabel>
              <Textarea
                id="optional-information"
                rows={4}
                value={optionalInformation}
                onChange={(event) => setOptionalInformation(event.target.value)}
              />
              <FieldDescription>
                Zusätzliche Hinweise zum Produkt, zur Nutzung oder zur gewünschten Szene.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="affiliate-link">Affiliate-Link</FieldLabel>
              <Input
                id="affiliate-link"
                type="url"
                required
                value={affiliateLink}
                onChange={(event) => setAffiliateLink(event.target.value)}
              />
              <FieldDescription>Der Link wird unverändert in jeden Pin-Output übernommen.</FieldDescription>
            </Field>

            <Field orientation="horizontal">
              <FieldLabel htmlFor="low-quality">Low Quality</FieldLabel>
              <Switch
                id="low-quality"
                checked={lowQuality}
                onCheckedChange={setLowQuality}
              />
            </Field>

            <Field>
              <FieldLabel>Vier Perspektiven pro Durchlauf</FieldLabel>
              <FieldDescription>
                Es entstehen immer vier Motive: Dreiviertelansicht, Aufsicht, Seitenansicht und
                Detailaufnahme. Die ersten beiden Motive werden ohne Personen erstellt.
              </FieldDescription>
            </Field>
          </FieldGroup>

          {error ? (
            <Alert variant="destructive" className="mt-6">
              <AlertTitle>Content-Generierung fehlgeschlagen</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Button className="mt-6 w-full active:scale-[0.98]" onClick={createImages} disabled={isLoading}>
            {isLoading ? (
              <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
            ) : (
              <WandSparklesIcon data-icon="inline-start" />
            )}
            {isLoading ? "Content-Paket wird erstellt …" : "Content-Paket erstellen"}
          </Button>
        </section>

        <section className="bg-muted/30 px-6 py-10">
          <div className="mb-6">
            <h2 className="text-xl font-semibold tracking-tight">Pinterest-Content-Paket</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Vier Bildvarianten sowie separate Ideen für Titel und Beschreibungen.
            </p>
          </div>

          {isLoading ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <LoaderCircleIcon className="animate-spin" />
                </EmptyMedia>
                <EmptyTitle>Bilder werden generiert</EmptyTitle>
                <EmptyDescription>
                  Die Referenzbilder werden verarbeitet, danach entstehen Titel und Beschreibungen.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : result ? (
            <div className="flex flex-col">
              <section className="border-t py-7">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold">Image</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Wähle ein Motiv für deinen Pin.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {result.images.map((image, index) => (
                  <button
                    key={index}
                    aria-label={`Motiv ${index + 1} auswählen`}
                    aria-pressed={selectedImage === index}
                    className="group relative overflow-hidden rounded-lg bg-muted ring-offset-2 ring-offset-background transition-transform duration-200 active:scale-[0.98] aria-pressed:ring-2 aria-pressed:ring-ring"
                    onClick={() => setSelectedImage(index)}
                    type="button"
                  >
                    <Image
                      alt={`Generiertes Pinterest-Motiv ${index + 1}`}
                      className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                      height={1280}
                      src={image.imageDataUrl}
                      unoptimized
                      width={1024}
                    />
                    {selectedImage === index ? (
                      <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm">
                        <CheckIcon className="size-4" />
                      </span>
                    ) : null}
                  </button>
                ))}
                </div>
              </section>

              <section className="border-t py-7">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold">Title</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Wähle einen kurzen Titel mit Entdeckungscharakter.
                  </p>
                </div>
                <ol className="grid grid-cols-1 gap-2 xl:grid-cols-2">
                      {result.titles.map((title, index) => (
                        <li key={index}>
                          <Button
                            aria-pressed={selectedTitle === index}
                            className="h-auto w-full justify-start whitespace-normal text-left"
                            variant={selectedTitle === index ? "default" : "outline"}
                            onClick={() => setSelectedTitle(index)}
                          >
                            {selectedTitle === index ? <CheckIcon data-icon="inline-start" /> : null}
                            {title}
                          </Button>
                        </li>
                      ))}
                </ol>
              </section>

              <section className="border-t py-7">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold">Description</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Wähle eine persönliche, suchfreundliche Beschreibung.
                  </p>
                </div>
                <ol className="flex flex-col gap-2">
                      {result.descriptions.map((description, index) => (
                        <li key={index}>
                          <Button
                            aria-pressed={selectedDescription === index}
                            className="h-auto w-full justify-start whitespace-normal text-left leading-relaxed"
                            variant={selectedDescription === index ? "default" : "outline"}
                            onClick={() => setSelectedDescription(index)}
                          >
                            {selectedDescription === index ? (
                              <CheckIcon data-icon="inline-start" />
                            ) : null}
                            {description}
                          </Button>
                        </li>
                      ))}
                </ol>
              </section>

              <div className="border-t pt-7">
                <Button
                  className="w-full sm:w-auto"
                  disabled={
                    selectedImage === null ||
                    selectedTitle === null ||
                    selectedDescription === null
                  }
                  onClick={saveSelectedPin}
                >
                  {savedPinCount > 0 ? `Weiteren Pin speichern (${savedPinCount} gespeichert)` : "Pin in meinem Space speichern"}
                </Button>
              </div>
            </div>
          ) : (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ImageIcon />
                </EmptyMedia>
                <EmptyTitle>Noch kein Content-Paket</EmptyTitle>
                <EmptyDescription>
                  Lade Produktbilder hoch und starte anschließend die Content-Generierung.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </section>
      </div>
    </main>
  )
}
