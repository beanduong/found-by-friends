import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export function AdminHeader({ showSidebarTrigger = false }: { showSidebarTrigger?: boolean }) {
  return (
    <header className="sticky top-0 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          {showSidebarTrigger ? <SidebarTrigger /> : null}
          <Link aria-label="foundbyfriends Admin" className={cn("text-sm font-semibold tracking-[-0.03em]", showSidebarTrigger && "md:hidden")} href="/admin">
          foundbyfriends <span className="text-muted-foreground">Admin</span>
          </Link>
        </div>
        <Link className={cn(buttonVariants({ variant: "outline", size: "sm" }))} href="/">
          Blog ansehen
          <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
        </Link>
      </div>
    </header>
  )
}
