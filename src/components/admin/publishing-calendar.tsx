"use client"

import Image from "next/image"
import { useMemo, useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import type { Campaign } from "@/lib/campaign-store"
import { cn } from "@/lib/utils"

type CalendarPin = {
  campaignId?: string
  description: string
  imageUrl: string
  productId?: string
  title: string
}

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Europe/Berlin",
  year: "numeric",
})

const monthFormatter = new Intl.DateTimeFormat("de-DE", {
  month: "long",
  year: "numeric",
})

const weekdayFormatter = new Intl.DateTimeFormat("de-DE", { weekday: "short" })
const weekdayNames = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]

function dateKey(date: Date) {
  const parts = dateKeyFormatter.formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value

  return `${part("year")}-${part("month")}-${part("day")}`
}

function createCalendarDays(month: Date) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const leadingDays = (firstDay.getDay() + 6) % 7
  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const trailingDays = (7 - ((leadingDays + lastDay.getDate()) % 7)) % 7
  const start = new Date(month.getFullYear(), month.getMonth(), 1 - leadingDays)
  const numberOfDays = leadingDays + lastDay.getDate() + trailingDays

  return Array.from({ length: numberOfDays }, (_, index) => (
    new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
  ))
}

function monthOffset(month: Date, offset: number) {
  return new Date(month.getFullYear(), month.getMonth() + offset, 1)
}

function publicationDate(campaign: Campaign) {
  if (campaign.publicationStatus === "draft") return null
  return campaign.publicationStatus === "scheduled" ? campaign.scheduledAt : campaign.publishedAt
}

function campaignIsLive(campaign: Campaign) {
  const scheduledAt = publicationDate(campaign)
  return campaign.publicationStatus === "published" || (
    campaign.publicationStatus === "scheduled" && scheduledAt !== null && new Date(scheduledAt) <= new Date()
  )
}

export function PublishingCalendar({ campaigns, pins }: { campaigns: Campaign[]; pins: CalendarPin[] }) {
  const [displayedMonth, setDisplayedMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const todayKey = dateKey(new Date())
  const campaignsByDate = useMemo(() => {
    const groupedCampaigns = new Map<string, Campaign[]>()

    campaigns.forEach((campaign) => {
      const date = publicationDate(campaign)
      if (!date) return
      const key = dateKey(new Date(date))
      groupedCampaigns.set(key, [...(groupedCampaigns.get(key) || []), campaign])
    })

    return groupedCampaigns
  }, [campaigns])
  const previewByCampaign = useMemo(() => {
    const previews = new Map<string, CalendarPin>()

    pins.forEach((pin) => {
      if (!pin.campaignId || previews.has(pin.campaignId)) return
      if (!pin.productId) previews.set(pin.campaignId, pin)
    })
    pins.forEach((pin) => {
      if (pin.campaignId && !previews.has(pin.campaignId)) previews.set(pin.campaignId, pin)
    })

    return previews
  }, [pins])
  const days = createCalendarDays(displayedMonth)

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="pb-8 sm:pb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Publishing-Kalender</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="capitalize">{monthFormatter.format(displayedMonth)}</CardTitle>
          <CardAction className="flex items-center gap-1">
            <Button aria-label="Vorheriger Monat" onClick={() => setDisplayedMonth((month) => monthOffset(month, -1))} size="icon-sm" variant="outline">
              <ChevronLeftIcon />
            </Button>
            <Button aria-label="Nächster Monat" onClick={() => setDisplayedMonth((month) => monthOffset(month, 1))} size="icon-sm" variant="outline">
              <ChevronRightIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="grid min-w-[42rem] grid-cols-7 gap-2" role="grid" aria-label={`Kalender für ${monthFormatter.format(displayedMonth)}`}>
            {weekdayNames.map((weekday) => <div className="px-2 py-1 text-center text-xs font-medium text-muted-foreground" key={weekday}>{weekday}</div>)}
            {days.map((day) => {
              const key = dateKey(day)
              const entries = campaignsByDate.get(key) || []
              const isCurrentMonth = day.getMonth() === displayedMonth.getMonth()
              const hasPublications = entries.length > 0
              const isToday = key === todayKey

              return (
                <div
                  className={cn(
                    "flex min-h-32 flex-col gap-2 rounded-lg border p-2",
                    !isCurrentMonth && "bg-muted/50 text-muted-foreground",
                    hasPublications && "border-primary/40 bg-primary/10"
                  )}
                  key={key}
                  role="gridcell"
                  aria-label={`${weekdayFormatter.format(day)}, ${day.getDate()}. ${monthFormatter.format(day)}${hasPublications ? `, ${entries.length} Veröffentlichung${entries.length === 1 ? "" : "en"}` : ""}`}
                >
                  <span className={cn("text-sm font-medium", isToday && "flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground")}>{day.getDate()}</span>
                  {entries.map((campaign) => {
                    const preview = previewByCampaign.get(campaign.id)
                    const title = preview?.title || campaign.headline
                    const description = preview?.description || campaign.intro
                    const isLive = campaignIsLive(campaign)

                    return (
                        <HoverCard key={campaign.id}>
                          <HoverCardTrigger
                          href={`/admin/campaigns/${campaign.id}`}
                          className="rounded-md bg-background/80 px-2 py-1.5 text-xs font-medium leading-snug outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="line-clamp-2">{campaign.name}</span>
                        </HoverCardTrigger>
                        <HoverCardContent align="start" className="w-72 overflow-hidden p-0" side="right" sideOffset={8}>
                          {preview?.imageUrl ? (
                            <div className="relative aspect-4/3 w-full">
                              <Image alt={`Pin-Vorschau für ${campaign.name}`} className="object-cover" fill sizes="288px" src={preview.imageUrl} unoptimized />
                            </div>
                          ) : null}
                          <div className="flex flex-col gap-2 bg-foreground p-4 text-background">
                            <p className="text-xs font-medium text-background/70">{isLive ? "Live" : "Geplant"} am {dateKeyFormatter.format(day)}</p>
                            <p className="font-medium leading-snug">{title}</p>
                            <p className="line-clamp-3 text-xs leading-relaxed text-background/75">{description}</p>
                            <span className="text-xs font-medium underline underline-offset-4">Kampagne öffnen</span>
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
