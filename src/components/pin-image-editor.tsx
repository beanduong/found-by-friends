"use client"

import { useState } from "react"
import { LoaderCircleIcon, WandSparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export function PinImageEditor({ pinId }: { pinId: string }) {
  const [prompt, setPrompt] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState("")
  async function editImage() {
    setIsEditing(true); setError("")
    try {
      const response = await fetch("/api/pins/edit-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pinId, prompt }) })
      const data = await response.json() as { error?: string }
      if (!response.ok) throw new Error(data.error || "Bild konnte nicht bearbeitet werden.")
      window.location.reload()
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Bild konnte nicht bearbeitet werden.") } finally { setIsEditing(false) }
  }
  return <Sheet><SheetTrigger render={<Button size="sm" variant="outline" />}><WandSparklesIcon data-icon="inline-start" />Bild bearbeiten</SheetTrigger><SheetContent><SheetHeader><SheetTitle>Bild mit KI bearbeiten</SheetTitle><SheetDescription>Beschreibe nur die gewünschte Änderung. Bildformat und restliche Szene bleiben erhalten.</SheetDescription></SheetHeader><div className="px-4"><Field><FieldLabel htmlFor={`edit-${pinId}`}>Bearbeitungswunsch</FieldLabel><Textarea id={`edit-${pinId}`} value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Zum Beispiel: Ersetze den Tisch durch helles Holz." /></Field>{error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}</div><SheetFooter><Button disabled={!prompt.trim() || isEditing} onClick={editImage}>{isEditing ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : <WandSparklesIcon data-icon="inline-start" />}{isEditing ? "Bild wird bearbeitet …" : "Änderung erstellen"}</Button></SheetFooter></SheetContent></Sheet>
}
