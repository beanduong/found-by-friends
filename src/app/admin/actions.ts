"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { ADMIN_SESSION_COOKIE, getAdminSessionValue, isValidAdminPassword } from "@/lib/admin-auth"

export type AdminLoginState = {
  error: string | null
}

export async function loginAdmin(_: AdminLoginState, formData: FormData): Promise<AdminLoginState> {
  const password = String(formData.get("password") ?? "")
  const sessionValue = getAdminSessionValue()

  if (!sessionValue) {
    return { error: "ADMIN_PASSWORD ist nicht konfiguriert." }
  }

  if (!isValidAdminPassword(password)) {
    return { error: "Das Passwort ist nicht korrekt." }
  }

  const cookieStore = await cookies()
  cookieStore.set(ADMIN_SESSION_COOKIE, sessionValue, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })

  redirect("/admin")
}
