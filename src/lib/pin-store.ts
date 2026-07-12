import "server-only"

import { randomUUID } from "node:crypto"
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises"
import path from "node:path"

export type StoredPin = {
  id: string
  imageUrl: string
  title: string
  description: string
  affiliateLink: string
  createdAt: string
}

type PinRecord = Omit<StoredPin, "imageUrl"> & {
  imageFilename: string
}

const PIN_DIRECTORY = path.join(process.cwd(), "data", "pins")
const PIN_ID_PATTERN = /^[0-9a-f-]{36}$/i
const JPEG_DATA_URL_PREFIX = "data:image/jpeg;base64,"
const MAX_IMAGE_BYTES = 15 * 1024 * 1024

async function ensurePinDirectory() {
  await mkdir(PIN_DIRECTORY, { recursive: true })
}

function isPinRecord(value: unknown): value is PinRecord {
  if (typeof value !== "object" || value === null) return false

  return (
    "id" in value &&
    "imageFilename" in value &&
    "title" in value &&
    "description" in value &&
    "affiliateLink" in value &&
    "createdAt" in value &&
    typeof value.id === "string" &&
    PIN_ID_PATTERN.test(value.id) &&
    typeof value.imageFilename === "string" &&
    value.imageFilename === `${value.id}.jpg` &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.affiliateLink === "string" &&
    typeof value.createdAt === "string" &&
    !Number.isNaN(Date.parse(value.createdAt))
  )
}

function toStoredPin(record: PinRecord): StoredPin {
  return {
    id: record.id,
    imageUrl: `/api/pins?image=${record.id}`,
    title: record.title,
    description: record.description,
    affiliateLink: record.affiliateLink,
    createdAt: record.createdAt,
  }
}

export async function listStoredPins() {
  await ensurePinDirectory()
  const filenames = await readdir(PIN_DIRECTORY)
  const records = await Promise.all(
    filenames
      .filter((filename) => filename.endsWith(".json"))
      .map(async (filename) => {
        try {
          const value = JSON.parse(await readFile(path.join(PIN_DIRECTORY, filename), "utf8"))
          return isPinRecord(value) ? value : null
        } catch {
          return null
        }
      })
  )

  return records
    .filter((record): record is PinRecord => record !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toStoredPin)
}

export async function createStoredPin(input: {
  imageDataUrl: string
  title: string
  description: string
  affiliateLink: string
}) {
  if (!input.imageDataUrl.startsWith(JPEG_DATA_URL_PREFIX)) {
    throw new Error("Das ausgewählte Bild ist kein unterstütztes JPEG.")
  }

  const image = Buffer.from(input.imageDataUrl.slice(JPEG_DATA_URL_PREFIX.length), "base64")
  if (image.length === 0 || image.length > MAX_IMAGE_BYTES) {
    throw new Error("Das ausgewählte Bild ist leer oder zu groß.")
  }

  await ensurePinDirectory()
  const id = randomUUID()
  const imageFilename = `${id}.jpg`
  const record: PinRecord = {
    id,
    imageFilename,
    title: input.title.trim(),
    description: input.description.trim(),
    affiliateLink: input.affiliateLink,
    createdAt: new Date().toISOString(),
  }

  await writeFile(path.join(PIN_DIRECTORY, imageFilename), image, { flag: "wx" })
  await writeFile(
    path.join(PIN_DIRECTORY, `${id}.json`),
    `${JSON.stringify(record, null, 2)}\n`,
    { flag: "wx" }
  )

  return toStoredPin(record)
}

export async function readStoredPinImage(id: string) {
  if (!PIN_ID_PATTERN.test(id)) return null

  try {
    return await readFile(path.join(PIN_DIRECTORY, `${id}.jpg`))
  } catch {
    return null
  }
}

export async function deleteStoredPin(id: string) {
  if (!PIN_ID_PATTERN.test(id)) return false

  const results = await Promise.allSettled([
    unlink(path.join(PIN_DIRECTORY, `${id}.jpg`)),
    unlink(path.join(PIN_DIRECTORY, `${id}.json`)),
  ])

  return results.some((result) => result.status === "fulfilled")
}
