"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2Icon, LoaderCircleIcon, SendIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { PublicationStatus } from "@/lib/campaign-store"

type PublicationResponse = {
  campaign?: {
    id: string
    publicationStatus: PublicationStatus
    publishedAt: string | null
    scheduledAt: string | null
    slug: string
  }
  error?: string
}

function toLocalDateTimeValue(value: string) {
  const date = new Date(value)
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
    month: "2-digit",
    timeZone: "Europe/Berlin",
    year: "numeric",
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`
}

export function CampaignPublicationControls({
  campaignId,
  initialIsLive,
  initialScheduledAt,
  initialStatus,
  publicationLabel,
}: {
  campaignId: string
  initialIsLive: boolean
  initialScheduledAt: string | null
  initialStatus: PublicationStatus
  publicationLabel: string | null
}) {
  const router = useRouter()
  const [status, setStatus] = useState(initialStatus)
  const [isLive, setIsLive] = useState(initialIsLive)
  const [scheduledAt, setScheduledAt] = useState(() => initialScheduledAt ? toLocalDateTimeValue(initialScheduledAt) : "")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  async function updatePublication(action: "publish" | "schedule") {
    setError("")
    setSuccess("")
    if (action === "schedule" && !scheduledAt) {
      setError("Bitte wähle ein Datum und eine Uhrzeit.")
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/campaigns/${campaignId}/publication`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          scheduledAt: action === "schedule" ? new Date(scheduledAt).toISOString() : undefined,
        }),
      })
      const data = (await response.json()) as PublicationResponse
      if (!response.ok || !data.campaign) throw new Error(data.error || "Der Veröffentlichungsstatus konnte nicht gespeichert werden.")

      setStatus(data.campaign.publicationStatus)
      setIsLive(data.campaign.publicationStatus === "published")
      setSuccess(action === "publish" ? "Der Blogartikel ist jetzt veröffentlicht." : "Der Blogartikel wurde zur Veröffentlichung eingeplant.")
      window.dispatchEvent(new CustomEvent("campaign:publication-updated", { detail: data.campaign }))
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Der Veröffentlichungsstatus konnte nicht gespeichert werden.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const statusLabel = isLive ? "Veröffentlicht" : status === "scheduled" ? "Geplant" : "Entwurf"

  return (
    <form id={`campaign-publication-form-${campaignId}`} onSubmit={(event) => {
      event.preventDefault()
      if (isLive) return
      if (scheduledAt) {
        void updatePublication("schedule")
      } else {
        setError("")
        setSuccess("Der Entwurf ist gespeichert.")
      }
    }}>
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Veröffentlichung planen</CardTitle>
          <Badge variant={isLive ? "default" : "secondary"}>{statusLabel}</Badge>
        </div>
        <CardDescription>
          {isLive
            ? publicationLabel ? `Öffentlich sichtbar seit ${publicationLabel}.` : "Der Artikel ist öffentlich sichtbar."
            : status === "scheduled" && publicationLabel
              ? `Automatische Veröffentlichung am ${publicationLabel}.`
              : "Der generierte Artikel ist als Entwurf gespeichert und noch nicht öffentlich sichtbar."}
        </CardDescription>
      </CardHeader>

      {!isLive ? (
        <>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="campaign-publication-date">Veröffentlichungszeitpunkt</FieldLabel>
                <Input id="campaign-publication-date" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} />
                <FieldDescription>Datum und Uhrzeit werden in deiner lokalen Zeitzone gespeichert.</FieldDescription>
              </Field>
            </FieldGroup>
          </CardContent>
          <CardFooter className="flex flex-wrap justify-end gap-2 border-t">
            <Button disabled={isSubmitting} onClick={() => updatePublication("publish")} type="button">
              {isSubmitting ? <LoaderCircleIcon className="animate-spin" data-icon="inline-start" /> : <SendIcon data-icon="inline-start" />}
              Jetzt veröffentlichen
            </Button>
          </CardFooter>
        </>
      ) : null}

      {error ? <CardContent><Alert variant="destructive"><AlertTitle>Speichern fehlgeschlagen</AlertTitle><AlertDescription>{error}</AlertDescription></Alert></CardContent> : null}
      {success ? <CardContent><Alert><CheckCircle2Icon /><AlertTitle>Gespeichert</AlertTitle><AlertDescription>{success}</AlertDescription></Alert></CardContent> : null}
    </Card>
    </form>
  )
}
