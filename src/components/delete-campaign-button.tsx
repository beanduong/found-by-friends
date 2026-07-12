"use client"

import { useState } from "react"
import { LoaderCircleIcon, Trash2Icon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export function DeleteCampaignButton({ campaignId, campaignName }: { campaignId: string; campaignName: string }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState("")

  async function removeCampaign() {
    setIsDeleting(true)
    setError("")
    try {
      const response = await fetch(`/api/campaigns?id=${encodeURIComponent(campaignId)}`, { method: "DELETE" })
      if (!response.ok) {
        const data = (await response.json()) as { error?: string }
        throw new Error(data.error || "Die Kampagne konnte nicht gelöscht werden.")
      }
      window.location.assign("/admin")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Die Kampagne konnte nicht gelöscht werden.")
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger aria-label="Kampagne löschen" render={<Button size="icon-sm" variant="destructive" />} title="Kampagne löschen"><Trash2Icon /></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Kampagne löschen?</AlertDialogTitle>
          <AlertDialogDescription>„{campaignName}“ sowie alle zugehörigen Produkte, Pins und Bilder werden dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.</AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Abbrechen</AlertDialogCancel>
          <AlertDialogAction disabled={isDeleting} onClick={removeCampaign} variant="destructive">{isDeleting ? <LoaderCircleIcon className="animate-spin" data-icon="inline-start" /> : <Trash2Icon data-icon="inline-start" />}{isDeleting ? "Wird gelöscht" : "Dauerhaft löschen"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
