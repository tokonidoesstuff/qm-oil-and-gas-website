import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { TeamPageForm } from "@/components/admin/team-page-form"

export const metadata = {
  title: "Team Page Settings | Admin",
  description: "Manage team page content",
}

export default async function TeamSettingsPage() {
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect("/admin/login")
  }

  // Check if admin
  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .single()

  if (!adminUser) {
    redirect("/admin")
  }

  // Fetch team page content
  const { data: pageContent } = await supabase
    .from("team_page_content")
    .select("*")
    .single()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Team Page Settings</h1>
        <p className="text-muted-foreground mt-1">
          Customize the title and description on your team page
        </p>
      </div>

      <TeamPageForm initialContent={pageContent} />
    </div>
  )
}
