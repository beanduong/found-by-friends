"use client"

import { useState } from "react"
import {
  LayoutTemplateIcon,
  LoaderCircleIcon,
  WandSparklesIcon,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

type Concept = {
  title: string
  angle: string
  pinCopy: string
  productUse: string
  commerciality: "Editorial" | "Soft sell" | "Product focus"
}

export function PinStudio() {
  const [niche, setNiche] = useState("")
  const [audience, setAudience] = useState("")
  const [productLinks, setProductLinks] = useState("")
  const [scene, setScene] = useState("")
  const [ratio, setRatio] = useState("2:3")
  const [concepts, setConcepts] = useState<Concept[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  async function generateConcepts() {
    if (!niche.trim() || !productLinks.trim() || !scene.trim()) {
      setError("Nische, Amazon-Produkte und Look & Feel sind erforderlich.")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/concepts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche, audience, productLinks, scene, ratio }),
      })

      if (!response.ok) {
        throw new Error("Die Konzepte konnten nicht erstellt werden.")
      }

      const data = (await response.json()) as { concepts: Concept[] }
      setConcepts(data.concepts)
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

      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-[440px_1fr]">
        <section className="border-b px-6 py-10 lg:border-r lg:border-b-0">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight">Neues Board vorbereiten</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Nische, Produkte und Bildstil eingeben. Daraus entstehen drei Pin-Konzepte.
            </p>
          </div>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="niche">Nische oder Trend</FieldLabel>
              <Input id="niche" required value={niche} onChange={(event) => setNiche(event.target.value)} />
              <FieldDescription>Stil, Raum und Stimmung möglichst konkret beschreiben.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="audience">Zielgruppe</FieldLabel>
              <Input id="audience" value={audience} onChange={(event) => setAudience(event.target.value)} />
            </Field>

            <Field>
              <FieldLabel htmlFor="products">Amazon-Produkte</FieldLabel>
              <Textarea
                id="products"
                required
                rows={3}
                value={productLinks}
                onChange={(event) => setProductLinks(event.target.value)}
              />
              <FieldDescription>Ein Produktlink pro Zeile.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="scene">Look &amp; Feel</FieldLabel>
              <Textarea id="scene" required rows={4} value={scene} onChange={(event) => setScene(event.target.value)} />
            </Field>

            <Field>
              <FieldLabel htmlFor="ratio">Pin-Format</FieldLabel>
              <Select value={ratio} onValueChange={(value) => value && setRatio(value)}>
                <SelectTrigger id="ratio" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="2:3">2:3 · Standard Pin</SelectItem>
                    <SelectItem value="1:1">1:1 · Square</SelectItem>
                    <SelectItem value="9:16">9:16 · Full screen</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>

          {error ? (
            <Alert variant="destructive" className="mt-6">
              <AlertTitle>Generierung fehlgeschlagen</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Button className="mt-6 w-full active:scale-[0.98]" onClick={generateConcepts} disabled={isLoading}>
            {isLoading ? (
              <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
            ) : (
              <WandSparklesIcon data-icon="inline-start" />
            )}
            {isLoading ? "Konzepte werden erstellt …" : "3 Konzepte erstellen"}
          </Button>
        </section>

        <section className="bg-muted/30 px-6 py-10">
          <div className="mb-6">
            <h2 className="text-xl font-semibold tracking-tight">Pin-Konzepte</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Inspiration, Soft Sell und Produktfokus im Mix.
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-4">
              {[0, 1, 2].map((item) => (
                <Card key={item}>
                  <CardContent className="grid grid-cols-[120px_1fr] gap-5">
                    <Skeleton className="aspect-[2/3] w-full" />
                    <div className="flex flex-col gap-3 py-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : concepts.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <LayoutTemplateIcon />
                </EmptyMedia>
                <EmptyTitle>Noch keine Konzepte</EmptyTitle>
                <EmptyDescription>
                  Fülle das Briefing aus und erstelle anschließend die ersten Konzepte.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col gap-4">
              {concepts.map((concept, index) => (
                <Card key={`${concept.title}-${index}`}>
                  <CardHeader>
                    <Badge variant="secondary" className="w-fit">{concept.commerciality}</Badge>
                    <CardTitle>{concept.title}</CardTitle>
                    <CardDescription>{concept.angle}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <p className="text-sm">{concept.pinCopy}</p>
                    <p className="text-sm text-muted-foreground">{concept.productUse}</p>
                  </CardContent>
                  <CardFooter>
                    <p className="text-xs text-muted-foreground">Von OpenAI generiert</p>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
