import { cookies } from "next/headers"

import { AdminHeader } from "@/components/admin/admin-header"
import { AdminLoginForm } from "@/components/admin/admin-login-form"
import { ADMIN_SESSION_COOKIE, hasValidAdminSession } from "@/lib/admin-auth"

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies()
  const session = cookieStore.get(ADMIN_SESSION_COOKIE)?.value

  if (!hasValidAdminSession(session)) {
    return (
      <>
        <AdminHeader />
        <AdminLoginForm />
      </>
    )
  }

  return (
    <>
      <AdminHeader />
      {children}
    </>
  )
}
