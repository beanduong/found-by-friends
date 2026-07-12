"use client"

import Link from "next/link"
import { useState } from "react"
import { ImageIcon, LoaderCircleIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

type DraftProduct = { id: string; name: string; description: string; affiliateLink: string; images: File[] }
const newProduct = (id = crypto.randomUUID()): DraftProduct => ({ id, name: "", description: "", affiliateLink: "", images: [] })

export function CampaignCreationForm() {
  const [topic, setTopic] = useState("")
  const [additionalInformation, setAdditionalInformation] = useState("")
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
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <Link className="text-sm text-muted-foreground" href="/admin">← Kampagnen</Link>
      <div className="mt-6 border-b pb-8">
        <p className="text-sm font-medium text-muted-foreground">Neue Kampagne</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Thema und Produkte anlegen</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Daraus entsteht dein Blogartikel als zentraler Affiliate-Hub. Die Pins erstellst du anschließend im Kampagnen-Workspace.</p>
      </div>

      <form className="py-8" onSubmit={submit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="campaign-topic">Thema</FieldLabel>
            <Input id="campaign-topic" required value={topic} onChange={(event) => setTopic(event.target.value)} />
            <FieldDescription>Das Thema bestimmt die Ausrichtung des Artikels und aller späteren Pins.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="campaign-information">Zusätzliche Ideen</FieldLabel>
            <Textarea id="campaign-information" rows={4} value={additionalInformation} onChange={(event) => setAdditionalInformation(event.target.value)} />
            <FieldDescription>Optional: Perspektive, Zielgruppe, persönliche Beobachtungen oder wichtige Schwerpunkte.</FieldDescription>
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
          <div><h2 className="text-lg font-semibold">Produkte</h2><p className="mt-1 text-sm text-muted-foreground">Die Referenzbilder dienen später als Grundlage für passende Lifestyle-Bilder.</p></div>
          <Button type="button" variant="outline" size="sm" onClick={() => setProducts((current) => [...current, newProduct()])}><PlusIcon data-icon="inline-start" />Produkt hinzufügen</Button>
        </div>

        <div className="mt-5 space-y-5">
          {products.map((product, index) => (
            <Card key={product.id}>
              <CardHeader>
                <CardTitle>Produkt {index + 1}</CardTitle>
                <CardDescription>Name, Kontext, Affiliate-Link und Referenzmaterial</CardDescription>
                {products.length > 1 && <CardAction><Button type="button" variant="ghost" size="icon-sm" aria-label={`Produkt ${index + 1} entfernen`} onClick={() => setProducts((current) => current.filter((item) => item.id !== product.id))}><Trash2Icon /></Button></CardAction>}
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field><FieldLabel htmlFor={`product-name-${product.id}`}>Produktname</FieldLabel><Input id={`product-name-${product.id}`} required value={product.name} onChange={(event) => updateProduct(product.id, { name: event.target.value })} /></Field>
                  <Field><FieldLabel htmlFor={`product-description-${product.id}`}>Produktbeschreibung</FieldLabel><Textarea id={`product-description-${product.id}`} required rows={3} value={product.description} onChange={(event) => updateProduct(product.id, { description: event.target.value })} /></Field>
                  <Field><FieldLabel htmlFor={`product-link-${product.id}`}>Affiliate-Link</FieldLabel><Input id={`product-link-${product.id}`} type="url" required value={product.affiliateLink} onChange={(event) => updateProduct(product.id, { affiliateLink: event.target.value })} /></Field>
                  <Field>
                    <FieldLabel htmlFor={`product-images-${product.id}`}>Produktbilder</FieldLabel>
                    <Input id={`product-images-${product.id}`} type="file" accept="image/jpeg,image/png,image/webp" multiple required={product.images.length === 0} onChange={(event) => updateProduct(product.id, { images: Array.from(event.target.files || []).slice(0, 4) })} />
                    <FieldDescription className="flex items-center gap-2"><ImageIcon className="size-4" />{product.images.length ? `${product.images.length} ${product.images.length === 1 ? "Bild" : "Bilder"} ausgewählt` : "1–4 JPG-, PNG- oder WebP-Bilder, jeweils bis 50 MB"}</FieldDescription>
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          ))}
        </div>

        {error && <Alert className="mt-6" variant="destructive"><AlertTitle>Erstellung fehlgeschlagen</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-6"><p className="text-sm text-muted-foreground">Es entstehen der Blogartikel, ein Kampagnen-Pin und zwei Pins pro Produkt.</p><div className="flex gap-3"><Button nativeButton={false} render={<Link href="/admin" />} variant="outline">Abbrechen</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? <LoaderCircleIcon className="animate-spin" data-icon="inline-start" /> : null}{isSubmitting ? "Content-Paket wird erstellt" : "Kampagne erstellen"}</Button></div></div>
      </form>
    </main>
  )
}
