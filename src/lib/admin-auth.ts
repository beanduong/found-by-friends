import "server-only"

import { createHash, timingSafeEqual } from "node:crypto"

export const ADMIN_SESSION_COOKIE = "foundbyfriends-admin-session"

function sessionValue(password: string) {
  return createHash("sha256").update(`foundbyfriends-admin:${password}`).digest("base64url")
}

export function getAdminSessionValue() {
  const password = process.env.ADMIN_PASSWORD

  return password ? sessionValue(password) : null
}

export function hasValidAdminSession(value: string | undefined) {
  const expected = getAdminSessionValue()

  if (!value || !expected || value.length !== expected.length) {
    return false
  }

  return timingSafeEqual(Buffer.from(value), Buffer.from(expected))
}

export function isValidAdminPassword(password: string) {
  return hasValidAdminSession(sessionValue(password))
}
