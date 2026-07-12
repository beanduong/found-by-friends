import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link href="/">
          <p className="text-sm font-semibold">Pinframe</p>
          <p className="text-xs text-muted-foreground">Pinterest content studio</p>
        </Link>
        <nav aria-label="Hauptnavigation" className="flex items-center gap-2">
          <Link className={cn(buttonVariants({ variant: "ghost", size: "sm" }))} href="/generate">
            Generieren
          </Link>
          <Link className={cn(buttonVariants({ variant: "outline", size: "sm" }))} href="/">
            Mein Space
          </Link>
        </nav>
      </div>
    </header>
  )
}
