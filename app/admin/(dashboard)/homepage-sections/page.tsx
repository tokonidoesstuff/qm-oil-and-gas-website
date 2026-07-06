import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SectionEditor } from "@/components/admin/section-editor"

export const metadata = {
  title: "Homepage Sections | Admin",
  description: "Edit homepage sections",
}

export default async function HomePageSectionsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/admin/login")

  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .single()

  if (!adminUser) redirect("/admin")

  // Fetch all section data
  const [contactData, statsData, heroData, aboutData, servicesData, marketsData] = await Promise.all([
    supabase.from("homepage_contact").select("*").single(),
    supabase.from("homepage_stats_content").select("*").single(),
    supabase.from("homepage_hero").select("*").single(),
    supabase.from("homepage_about").select("*").single(),
    supabase.from("homepage_services").select("*").single(),
    supabase.from("homepage_markets").select("*").single(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Homepage Sections</h1>
        <p className="text-muted-foreground mt-1">
          Edit all sections of your homepage
        </p>
      </div>

      <Tabs defaultValue="hero" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="markets">Markets</TabsTrigger>
        </TabsList>

        <TabsContent value="hero" className="space-y-6">
          <SectionEditor 
            section="hero" 
            data={heroData.data}
            fields={[
              { name: "title", label: "Main Title", type: "text" },
              { name: "title_highlight", label: "Highlight Title", type: "text" },
              { name: "subtitle", label: "Subtitle", type: "textarea" },
              { name: "background_image_url", label: "Background Image URL", type: "text" },
              { name: "cta_primary_text", label: "Primary CTA Text", type: "text" },
              { name: "cta_primary_link", label: "Primary CTA Link", type: "text" },
              { name: "cta_secondary_text", label: "Secondary CTA Text", type: "text" },
              { name: "cta_secondary_link", label: "Secondary CTA Link", type: "text" },
            ]}
          />
        </TabsContent>

        <TabsContent value="about" className="space-y-6">
          <SectionEditor 
            section="about" 
            data={aboutData.data}
            fields={[
              { name: "section_title", label: "Section Title", type: "text" },
              { name: "section_subtitle", label: "Section Subtitle", type: "text" },
              { name: "description", label: "Description", type: "textarea" },
              { name: "image_url", label: "Image URL", type: "text" },
              { name: "mission_title", label: "Mission Title", type: "text" },
              { name: "mission_text", label: "Mission Text", type: "textarea" },
              { name: "vision_title", label: "Vision Title", type: "text" },
              { name: "vision_text", label: "Vision Text", type: "textarea" },
            ]}
          />
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <SectionEditor 
            section="services" 
            data={servicesData.data}
            fields={[
              { name: "title", label: "Section Title", type: "text" },
              { name: "subtitle", label: "Section Subtitle", type: "text" },
              { name: "description", label: "Description", type: "textarea" },
              { name: "background_image_url", label: "Background Image URL", type: "text" },
            ]}
          />
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          <SectionEditor 
            section="stats" 
            data={statsData.data}
            fields={[
              { name: "section_title", label: "Section Title", type: "text" },
              { name: "section_subtitle", label: "Section Subtitle", type: "text" },
              { name: "background_image_url", label: "Background Image URL", type: "text" },
            ]}
          />
        </TabsContent>

        <TabsContent value="contact" className="space-y-6">
          <SectionEditor 
            section="contact" 
            data={contactData.data}
            fields={[
              { name: "section_title", label: "Section Title", type: "text" },
              { name: "section_subtitle", label: "Section Subtitle", type: "text" },
              { name: "description", label: "Description", type: "textarea" },
              { name: "cta_text", label: "CTA Text", type: "text" },
              { name: "cta_description", label: "CTA Description", type: "textarea" },
            ]}
          />
        </TabsContent>

        <TabsContent value="markets" className="space-y-6">
          <SectionEditor 
            section="markets" 
            data={marketsData.data}
            fields={[
              { name: "section_title", label: "Section Title", type: "text" },
              { name: "section_subtitle", label: "Section Subtitle", type: "text" },
              { name: "description", label: "Description", type: "textarea" },
            ]}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
