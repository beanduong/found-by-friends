import { PinSpace } from "@/components/pin-space"
import { listStoredPins } from "@/lib/pin-store"

export const dynamic = "force-dynamic"

export default async function Home() {
  return <PinSpace initialPins={await listStoredPins()} />
}
