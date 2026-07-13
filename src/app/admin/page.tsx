import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { listCampaigns } from "@/lib/campaign-store"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const adminName = process.env.ADMIN_NAME?.trim() || "Anina"

  return <AdminDashboard adminName={adminName} campaigns={await listCampaigns()} />
}
