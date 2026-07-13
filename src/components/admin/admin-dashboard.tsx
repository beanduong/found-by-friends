import Link from "next/link"
import {
  ArrowRightIcon,
  CalendarDaysIcon,
  PlusIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { getCampaignPublicationDate, isCampaignLive, type Campaign } from "@/lib/campaign-store"
import { cn } from "@/lib/utils"

const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "short",
  weekday: "short",
})

const monthFormatter = new Intl.DateTimeFormat("de-DE", {
  month: "long",
  year: "numeric",
})

export function AdminDashboard({ adminName, campaigns }: { adminName: string; campaigns: Campaign[] }) {
  const calendarItems = campaigns
    .filter((campaign) => campaign.publicationStatus !== "draft" && getCampaignPublicationDate(campaign))
    .sort((left, right) => new Date(getCampaignPublicationDate(left)!).getTime() - new Date(getCampaignPublicationDate(right)!).getTime())
    .slice(0, 4)
  const currentMonth = monthFormatter.format(new Date())

  return (
    <div className="@container mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="pb-8 sm:pb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Hallo {adminName}, was steht an?</h1>
      </header>

      <section aria-label="Dashboard Widgets" className="grid gap-6 @5xl:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Neue Kampagne erstellen</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-6">
            <p className="max-w-xl leading-6 text-muted-foreground">
              Starte direkt den Kampagnen-Flow, füge deine Produkte hinzu und generiere Bilder, Titel und Beschreibungen als zusammenhängendes Content-Paket.
            </p>
          </CardContent>
          <CardFooter>
            <Button nativeButton={false} render={<Link href="/admin/campaigns/new" />} size="lg">
              <PlusIcon data-icon="inline-start" />
              Neue Kampagne
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publishing-Kalender</CardTitle>
            <CardAction><Badge variant="outline" className="capitalize">{currentMonth}</Badge></CardAction>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            {calendarItems.length ? (
              <div className="flex flex-col">
                {calendarItems.map((campaign, index) => (
                  <div key={campaign.id}>
                    {index > 0 ? <Separator /> : null}
                    <Link className="group flex items-center gap-4 py-4" href={`/admin/campaigns/${campaign.id}`}>
                      <div className="flex min-w-14 flex-col">
                        <time className="text-sm font-medium capitalize" dateTime={getCampaignPublicationDate(campaign)!}>
                          {dateFormatter.format(new Date(getCampaignPublicationDate(campaign)!))}
                        </time>
                        <span className="text-xs text-muted-foreground">{isCampaignLive(campaign) ? "Veröffentlicht" : "Geplant"}</span>
                      </div>
                      <span className="min-w-0 flex-1 truncate font-medium">{campaign.name}</span>
                      <ArrowRightIcon aria-hidden="true" className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <Empty className="min-h-64 p-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><CalendarDaysIcon /></EmptyMedia>
                  <EmptyTitle>Noch keine Einträge</EmptyTitle>
                  <EmptyDescription>Deine veröffentlichten Kampagnen erscheinen hier im Überblick.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Link className={cn(buttonVariants({ variant: "outline", size: "sm" }))} href="/admin/campaigns/new">
                    Erste Kampagne starten
                  </Link>
                </EmptyContent>
              </Empty>
            )}
          </CardContent>
          <CardFooter className="justify-end">
            <Link className={cn(buttonVariants({ variant: "ghost", size: "sm" }))} href="/admin/calendar">
              Kalender öffnen
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </CardFooter>
        </Card>
      </section>
    </div>
  )
}
