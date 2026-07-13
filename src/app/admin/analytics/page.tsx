import { ChartNoAxesCombinedIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function AnalyticsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="flex flex-col gap-3 pb-8 sm:pb-10">
        <p className="text-sm font-medium text-muted-foreground">Performance</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Analytics</h1>
        <p className="max-w-2xl text-muted-foreground">Hier entsteht dein Überblick über Reichweite, Klicks und die stärksten Inhalte.</p>
      </header>
      <Empty className="min-h-96 border">
        <EmptyHeader>
          <EmptyMedia variant="icon"><ChartNoAxesCombinedIcon /></EmptyMedia>
          <EmptyTitle>Analytics sind der nächste Schritt</EmptyTitle>
          <EmptyDescription>Sobald Tracking-Daten verfügbar sind, werden sie an dieser Stelle zusammengeführt.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
