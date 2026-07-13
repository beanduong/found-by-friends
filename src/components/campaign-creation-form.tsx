"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { LoaderCircleIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

type DraftProduct = { id: string; name: string; description: string; affiliateLink: string; images: File[] }
type ContentLanguage = "de" | "en"
const contentLanguages = [
  { label: "Deutsch", value: "de" },
  { label: "English", value: "en" },
] as const
const newProduct = (id = crypto.randomUUID()): DraftProduct => ({ id, name: "", description: "", affiliateLink: "", images: [] })

function ProductImagePicker({ product, onChange }: { product: DraftProduct; onChange: (images: File[]) => void }) {
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const urls = useRef<string[]>([])

  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), [])

  function addImages(event: React.ChangeEvent<HTMLInputElement>) {
    const newImages = Array.from(event.target.files || []).slice(0, 4 - product.images.length)
    const newUrls = newImages.map((image) => URL.createObjectURL(image))
    urls.current = [...urls.current, ...newUrls]
    setPreviewUrls(urls.current)
    const images = [...product.images, ...newImages]
    onChange(images)
  }

  return (
    <div className="flex gap-2">
      {previewUrls.map((previewUrl, index) => <div className="size-20 overflow-hidden rounded-md border" key={previewUrl}>
        {/* Browser-local blob URLs cannot use Next.js image optimization. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="size-full object-cover" src={previewUrl} alt={`Produktvorschau ${index + 1}`} />
      </div>)}
      {product.images.length < 4 ? <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed text-sm text-muted-foreground transition-colors hover:bg-muted" htmlFor={`product-images-${product.id}`}>
        <PlusIcon />
        <span>Bild</span>
      </label> : null}
      <Input id={`product-images-${product.id}`} className="sr-only !size-px !p-0" type="file" accept="image/jpeg,image/png,image/webp" multiple required={product.images.length === 0} aria-label="Produktbilder hinzufügen" onChange={addImages} />
    </div>
  )
}

export function CampaignCreationForm() {
  const [topic, setTopic] = useState("")
  const [additionalInformation, setAdditionalInformation] = useState("")
  const [language, setLanguage] = useState<ContentLanguage>("de")
  const [lowQuality, setLowQuality] = useState(false)
  const [products, setProducts] = useState<DraftProduct[]>([newProduct("product-1")])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  function updateProduct(id: string, update: Partial<DraftProduct>) {
    setProducts((current) => current.map((product) => product.id === id ? { ...product, ...update } : product))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setIsSubmitting(true)
    const formData = new FormData()
    formData.set("topic", topic)
    formData.set("additionalInformation", additionalInformation)
    formData.set("language", language)
    formData.set("quality", lowQuality ? "low" : "high")
    formData.set("products", JSON.stringify(products.map(({ id, name, description, affiliateLink }) => ({ id, name, description, affiliateLink }))))
    products.forEach((product) => product.images.forEach((image) => formData.append(`productImages:${product.id}`, image)))

    try {
      const response = await fetch("/api/campaigns/generate", { method: "POST", body: formData })
      const data = (await response.json()) as { campaignId?: string; error?: string }
      if (!response.ok || !data.campaignId) throw new Error(data.error || "Die Kampagne konnte nicht erstellt werden.")
      window.location.assign(`/admin/campaigns/${data.campaignId}`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Die Kampagne konnte nicht erstellt werden.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="border-b pb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Kampagne anlegen</h1>
      </div>

      <form className="py-8" onSubmit={submit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="campaign-topic">Titel</FieldLabel>
            <Input id="campaign-topic" required value={topic} onChange={(event) => setTopic(event.target.value)} />
          </Field>
          <Field>
            <FieldLabel htmlFor="campaign-information">Kontext</FieldLabel>
            <Textarea id="campaign-information" rows={4} value={additionalInformation} onChange={(event) => setAdditionalInformation(event.target.value)} />
          </Field>
          <Field>
            <FieldLabel htmlFor="campaign-language">Sprache</FieldLabel>
            <Select items={contentLanguages} value={language} onValueChange={(value) => setLanguage(value as ContentLanguage)}>
              <SelectTrigger id="campaign-language" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {contentLanguages.map((language) => <SelectItem key={language.value} value={language.value}>{language.label}</SelectItem>)}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field orientation="horizontal">
            <div className="flex-1">
              <FieldLabel htmlFor="campaign-low-quality">Low Quality</FieldLabel>
              <FieldDescription>Für schnellere und günstigere Testdurchläufe. Standardmäßig werden Bilder in hoher Qualität erstellt.</FieldDescription>
            </div>
            <Switch id="campaign-low-quality" checked={lowQuality} onCheckedChange={setLowQuality} />
          </Field>
        </FieldGroup>

        <div className="mt-10 flex items-end justify-between gap-4">
          <h2 className="text-lg font-semibold">Produkte</h2>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Produkt hinzufügen" title="Produkt hinzufügen" onClick={() => setProducts((current) => [...current, newProduct()])}><PlusIcon /></Button>
        </div>

        <div className="mt-5 space-y-5">
          {products.map((product, index) => (
            <Card key={product.id} size="sm">
              <CardHeader>
                <CardTitle>Produkt {index + 1}</CardTitle>
                {products.length > 1 && <CardAction><Button type="button" variant="ghost" size="icon-sm" aria-label={`Produkt ${index + 1} entfernen`} onClick={() => setProducts((current) => current.filter((item) => item.id !== product.id))}><Trash2Icon /></Button></CardAction>}
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field><FieldLabel htmlFor={`product-name-${product.id}`}>Produktname</FieldLabel><Input id={`product-name-${product.id}`} required value={product.name} onChange={(event) => updateProduct(product.id, { name: event.target.value })} /></Field>
                  <Field><FieldLabel htmlFor={`product-description-${product.id}`}>Produktbeschreibung</FieldLabel><Textarea id={`product-description-${product.id}`} required rows={3} value={product.description} onChange={(event) => updateProduct(product.id, { description: event.target.value })} /></Field>
                  <Field><FieldLabel htmlFor={`product-link-${product.id}`}>Affiliate-Link</FieldLabel><Input id={`product-link-${product.id}`} type="url" required value={product.affiliateLink} onChange={(event) => updateProduct(product.id, { affiliateLink: event.target.value })} /></Field>
                  <Field><FieldLabel htmlFor={`product-images-${product.id}`}>Produktbilder</FieldLabel><ProductImagePicker product={product} onChange={(images) => updateProduct(product.id, { images })} /></Field>
                </FieldGroup>
              </CardContent>
            </Card>
          ))}
        </div>

        {error && <Alert className="mt-6" variant="destructive"><AlertTitle>Erstellung fehlgeschlagen</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
        <div className="mt-8 flex flex-wrap justify-end gap-3 border-t pt-6"><Button nativeButton={false} render={<Link href="/admin/campaigns" />} variant="outline">Abbrechen</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? <LoaderCircleIcon className="animate-spin" data-icon="inline-start" /> : null}{isSubmitting ? "Content-Paket wird erstellt" : "Kampagne erstellen"}</Button></div>
      </form>
    </div>
  )
}
