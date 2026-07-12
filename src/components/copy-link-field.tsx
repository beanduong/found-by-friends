"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

export function CopyLinkField({ path }: { path: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const value = new URL(path, window.location.origin).href
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const input = document.createElement("textarea")
      input.value = value
      input.style.position = "fixed"
      input.style.opacity = "0"
      document.body.appendChild(input)
      input.select()
      document.execCommand("copy")
      input.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <InputGroup className="mt-5">
      <InputGroupInput aria-label="Link zum Produkt im Kampagnenartikel" readOnly value={path} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label={copied ? "Link kopiert" : "Link kopieren"} onClick={copy} size="icon-xs">
          {copied ? <CheckIcon /> : <CopyIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
