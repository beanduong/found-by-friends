import { cn } from "@/lib/utils"

export function BlogShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <main className={cn("blog flex-1 font-blog-body", className)}>{children}</main>
}
