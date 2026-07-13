"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowUpRightIcon,
  ChartNoAxesCombinedIcon,
  HomeIcon,
  MegaphoneIcon,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

const navigation = [
  { href: "/admin", label: "Start", icon: HomeIcon },
  { href: "/admin/campaigns", label: "Kampagnen", icon: MegaphoneIcon },
  { href: "/admin/analytics", label: "Analytics", icon: ChartNoAxesCombinedIcon },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { isMobile, setOpen, setOpenMobile } = useSidebar()

  return (
    <Sidebar
      collapsible="icon"
      onMouseEnter={() => { if (!isMobile) setOpen(true) }}
      onMouseLeave={() => { if (!isMobile) setOpen(false) }}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="group-data-[collapsible=icon]:h-12! group-data-[collapsible=icon]:w-8!"
              render={<Link href="/admin" onClick={() => setOpenMobile(false)} />}
              size="lg"
              tooltip="foundbyfriends Admin"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                f
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate font-semibold">foundbyfriends</span>
                <span className="truncate text-xs text-muted-foreground">Content Studio</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => {
                const isActive = item.href === "/admin"
                  ? pathname === item.href
                  : pathname.startsWith(item.href)

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      render={<Link href={item.href} onClick={() => setOpenMobile(false)} />}
                      tooltip={item.label}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" onClick={() => setOpenMobile(false)} />}
              tooltip="Blog ansehen"
            >
              <ArrowUpRightIcon />
              <span>Blog ansehen</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
