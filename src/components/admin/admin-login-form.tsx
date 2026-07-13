"use client"

import { useActionState } from "react"

import { loginAdmin } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(loginAdmin, { error: null })

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 items-center px-6 py-16">
      <form action={formAction} className="w-full space-y-6">
        <Field data-invalid={Boolean(state.error)}>
          <FieldLabel htmlFor="admin-password">Passwort</FieldLabel>
          <Input
            aria-invalid={Boolean(state.error)}
            autoComplete="current-password"
            id="admin-password"
            name="password"
            required
            type="password"
          />
          <FieldError>{state.error}</FieldError>
        </Field>

        <Button disabled={pending} type="submit">
          {pending ? "Prüfe…" : "Anmelden"}
        </Button>
      </form>
    </main>
  )
}
