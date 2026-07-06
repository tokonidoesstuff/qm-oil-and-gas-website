import { createClient } from "@/lib/supabase/server"
import { PageHeader } from "@/components/page-header"
import Footer from "@/components/footer"
import { getSiteSettings } from "@/lib/cms"
import CareersContent from "@/components/careers-content"

export const metadata = {
  title: "Careers | Q&M Oil and Gas",
  description: "Join our team at Q&M Oil and Gas. Explore open positions and build your career with us.",
}

export const revalidate = 60

export default async function CareersPage() {
  const supabase = await createClient()
  const settings = await getSiteSettings()

  // Fetch careers page content
  const { data: pageContent } = await supabase
    .from("careers_page")
    .select("*")
    .single()

  // Fetch open jobs
  const { data: jobs } = await supabase
    .from("job_positions")
    .select("*")
    .eq("published", true)
    .eq("status", "open")
    .order("created_at", { ascending: false })

  return (
    <main className="min-h-screen bg-background">
      <PageHeader />
      <CareersContent 
        pageContent={pageContent} 
        jobs={jobs || []} 
      />
      <Footer settings={settings} />
    </main>
  )
}
