import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function AdminHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-10">
        <Link aria-label="foundbyfriends Admin" className="text-sm font-semibold tracking-[-0.03em]" href="/admin">
          foundbyfriends <span className="text-muted-foreground">Admin</span>
        </Link>
        <Link className={cn(buttonVariants({ variant: "outline", size: "sm" }))} href="/">
          Blog ansehen
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </header>
  )
}
