"use client"

import Image from "next/image"
import { useState } from "react"
import {
  ExternalLinkIcon,
  ImageIcon,
  LoaderCircleIcon,
  WandSparklesIcon,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { buttonVariants, Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type ImageResult = {
  imageDataUrl: string
  affiliateLink: string
}

type GenerationResult = {
  images: ImageResult[]
  titles: string[]
  descriptions: string[]
}

export function PinStudio() {
  const [productType, setProductType] = useState("")
  const [optionalInformation, setOptionalInformation] = useState("")
  const [affiliateLink, setAffiliateLink] = useState("")
  const [productImages, setProductImages] = useState<File[]>([])
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  async function createImages() {
    if (!productType.trim() || !affiliateLink.trim() || productImages.length === 0) {
      setError("Produkttyp, mindestens ein Produktbild und Affiliate-Link sind erforderlich.")
      return
    }

    setIsLoading(true)
    setResult(null)
    setError("")

    try {
      const formData = new FormData()
      formData.set("productType", productType)
      formData.set("optionalInformation", optionalInformation)
      formData.set("affiliateLink", affiliateLink)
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

  return (
    <main className="min-h-[100dvh] bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center px-6 py-4">
          <div>
            <p className="text-sm font-semibold">Pinframe</p>
            <p className="text-xs text-muted-foreground">Pinterest content studio</p>
          </div>
        </div>
      </header>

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
            <div className="flex flex-col gap-10">
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {result.images.map((image, index) => (
                  <Card key={index}>
                    <Image
                      alt={`Generiertes Pinterest-Motiv ${index + 1}`}
                      className="aspect-[4/5] w-full object-cover"
                      height={1280}
                      src={image.imageDataUrl}
                      unoptimized
                      width={1024}
                    />
                    <CardHeader>
                      <CardTitle>Motiv {index + 1}</CardTitle>
                      <CardDescription>Vertikale Bildvariante im Format 4:5.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="truncate text-xs text-muted-foreground">{image.affiliateLink}</p>
                    </CardContent>
                    <CardFooter>
                      <a
                        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                        href={image.affiliateLink}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Affiliate-Link öffnen
                        <ExternalLinkIcon data-icon="inline-end" />
                      </a>
                    </CardFooter>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Sechs potenzielle Titel</CardTitle>
                    <CardDescription>
                      Kurze, neugierig machende Ideen mit persönlichem Entdeckungscharakter.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
                      {result.titles.map((title) => (
                        <li key={title}>{title}</li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Sechs potenzielle Beschreibungen</CardTitle>
                    <CardDescription>
                      Persönlich, inspirativ und suchfreundlich, ohne werblich zu klingen.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ol className="flex list-decimal flex-col gap-4 pl-5 text-sm leading-relaxed">
                      {result.descriptions.map((description) => (
                        <li key={description}>{description}</li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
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
