"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { ArrowUpRightIcon, EyeIcon, SaveIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { PublicationStatus } from "@/lib/campaign-store"
import { cn } from "@/lib/utils"

type CampaignHeaderData = {
  id: string
  publicationStatus: PublicationStatus
  slug: string
}

export function AdminHeader() {
  const pathname = usePathname()
  const campaignRoute = pathname.match(/^\/admin\/campaigns\/([^/]+)(\/schedule)?$/)
  const campaignId = campaignRoute?.[1] === "new" ? undefined : campaignRoute?.[1]
  const isScheduleScreen = campaignRoute?.[2] === "/schedule"
  const isCampaignCreation = pathname === "/admin/campaigns/new"
  const [campaign, setCampaign] = useState<CampaignHeaderData | null>(null)

  useEffect(() => {
    if (!campaignId) return
    const controller = new AbortController()

    fetch(`/api/campaigns/${campaignId}/publication`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<{ campaign: CampaignHeaderData }> : null)
      .then((data) => {
        if (data?.campaign) setCampaign(data.campaign)
      })
      .catch(() => undefined)

    const publicationUpdated = (event: Event) => {
      const updatedCampaign = (event as CustomEvent<CampaignHeaderData>).detail
      if (updatedCampaign.id === campaignId) setCampaign(updatedCampaign)
    }
    window.addEventListener("campaign:publication-updated", publicationUpdated)

    return () => {
      controller.abort()
      window.removeEventListener("campaign:publication-updated", publicationUpdated)
    }
  }, [campaignId])

  const isCampaignFlow = isCampaignCreation || Boolean(campaignId)
  const currentStep = isCampaignCreation ? 1 : isScheduleScreen ? 3 : 2
  const stepLabel = currentStep === 1 ? "Kampagne anlegen" : currentStep === 2 ? "Draft prüfen" : "Veröffentlichung planen"

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link aria-label="foundbyfriends Admin" className="text-sm font-semibold tracking-[-0.03em] md:hidden" href="/admin">
            foundbyfriends <span className="text-muted-foreground">Admin</span>
          </Link>
          {isCampaignFlow ? (
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Schritt {currentStep} von 3</p>
              <p className="truncate text-sm font-medium">{stepLabel}</p>
            </div>
          ) : null}
        </div>
        {campaignId ? (
          <div className="flex items-center gap-2">
            <Button disabled={!isScheduleScreen || !campaign || campaign.publicationStatus === "published"} form={`campaign-publication-form-${campaignId}`} size="sm" type="submit">
              <SaveIcon data-icon="inline-start" />
              <span className="hidden sm:inline">Speichern</span>
            </Button>
            {campaign?.slug ? (
              <Link className={cn(buttonVariants({ size: "sm", variant: "outline" }))} href={`/campaigns/${campaign.slug}?preview=1`} target="_blank">
                <EyeIcon data-icon="inline-start" />
                <span className="hidden sm:inline">Preview</span>
              </Link>
            ) : (
              <Button disabled size="sm" variant="outline"><EyeIcon data-icon="inline-start" /><span className="hidden sm:inline">Preview</span></Button>
            )}
          </div>
        ) : (
          <Link className={cn(buttonVariants({ variant: "outline", size: "sm" }))} href="/">
            Blog ansehen
            <ArrowUpRightIcon aria-hidden="true" data-icon="inline-end" />
          </Link>
        )}
      </div>
      {isCampaignFlow ? <Progress aria-label={`Schritt ${currentStep} von 3: ${stepLabel}`} className="absolute inset-x-0 bottom-0 gap-0" getAriaValueText={() => `Schritt ${currentStep} von 3`} locale="de-DE" value={(currentStep / 3) * 100} /> : null}
    </header>
  )
}
