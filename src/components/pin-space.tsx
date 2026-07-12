"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ExternalLinkIcon, ImageIcon, Trash2Icon, WandSparklesIcon } from "lucide-react"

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
  removeSavedPin,
  type SavedPin,
} from "@/lib/saved-pins"
import { cn } from "@/lib/utils"

export function PinSpace({ initialPins }: { initialPins: SavedPin[] }) {
  const [pins, setPins] = useState(initialPins)

  async function deletePin(id: string) {
    await removeSavedPin(id)
    setPins((currentPins) => currentPins.filter((pin) => pin.id !== id))
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Deine Pin-Bibliothek</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mein Space</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Hier sammelst du fertige Pins, die du später prüfen, planen und veröffentlichen kannst.
          </p>
        </div>
        <Link className={cn(buttonVariants())} href="/generate">
          <WandSparklesIcon data-icon="inline-start" />
          Neuen Pin erstellen
        </Link>
      </div>

      {pins.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImageIcon />
            </EmptyMedia>
            <EmptyTitle>Noch keine Pins gespeichert</EmptyTitle>
            <EmptyDescription>
              Wähle bei der Generierung ein Bild, einen Titel und eine Beschreibung aus.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-6">
          {pins.map((pin) => (
            <Card key={pin.id} className="overflow-hidden">
              <Image
                alt={pin.title}
                className="aspect-[4/5] w-full object-cover"
                height={1280}
                src={pin.imageUrl}
                unoptimized
                width={1024}
              />
              <CardHeader>
                <CardTitle>{pin.title}</CardTitle>
                <CardDescription>{pin.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="truncate text-xs text-muted-foreground">{pin.destinationUrl}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Gespeichert am {new Intl.DateTimeFormat("de-DE").format(new Date(pin.createdAt))}
                </p>
              </CardContent>
              <CardFooter className="flex flex-wrap gap-2">
                <a
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  href={pin.destinationUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Link öffnen
                  <ExternalLinkIcon data-icon="inline-end" />
                </a>
                <Button variant="ghost" size="sm" onClick={() => deletePin(pin.id)}>
                  <Trash2Icon data-icon="inline-start" />
                  Entfernen
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </main>
  )
}
