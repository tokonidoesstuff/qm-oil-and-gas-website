import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import Footer from "@/components/footer"
import { getSiteSettings } from "@/lib/cms"
import JobDetailContent from "@/components/job-detail-content"

export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: job } = await supabase
    .from("job_positions")
    .select("title, department")
    .eq("id", id)
    .eq("published", true)
    .eq("status", "open")
    .single()

  if (!job) {
    return {
      title: "Job Not Found | Q&M Oil and Gas",
    }
  }

  return {
    title: `${job.title} | Careers | Q&M Oil and Gas`,
    description: `Apply for ${job.title} position at Q&M Oil and Gas${job.department ? ` in our ${job.department} department` : ""}.`,
  }
}

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const settings = await getSiteSettings()

  const { data: job } = await supabase
    .from("job_positions")
    .select("*")
    .eq("id", id)
    .eq("published", true)
    .eq("status", "open")
    .single()

  if (!job) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-background">
      <PageHeader />
      <JobDetailContent job={job} />
      <Footer settings={settings} />
    </main>
  )
}
