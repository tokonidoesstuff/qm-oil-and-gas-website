import { createClient } from "@/lib/supabase/server"
import { PageHeader } from "@/components/page-header"
import Footer from "@/components/footer"
import { Metadata } from "next"
import Image from "next/image"

export const metadata: Metadata = {
  title: "Meet the Team | Q&M Oil and Gas",
  description: "Meet our talented team of professionals dedicated to excellence in the oil and gas industry.",
}

interface TeamMember {
  id: string
  name: string
  title: string
  bio: string
  image_url: string
  display_order: number
}

export default async function TeamPage() {
  const supabase = await createClient()

  const { data: teamMembers = [] } = await supabase
    .from("team_members")
    .select("*")
    .order("display_order", { ascending: true })

  const { data: pageContent } = await supabase
    .from("team_page_content")
    .select("*")
    .single()

  const title = pageContent?.title || "Meet the Team"
  const description =
    pageContent?.description ||
    "Our dedicated professionals bring expertise, passion, and innovation to every project. We're committed to delivering excellence in everything we do."

  return (
    <>
      <PageHeader />
      <main className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="py-20 px-4 bg-gradient-to-b from-background to-background/50">
          <div className="container mx-auto text-center max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">{title}</h1>
            <p className="text-lg text-foreground/70 text-balance">{description}</p>
          </div>
        </section>

        {/* Team Members Grid */}
        <section className="py-20 px-4">
          <div className="container mx-auto">
            {teamMembers.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg">No team members added yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {teamMembers.map((member: TeamMember) => (
                  <div
                    key={member.id}
                    className="group"
                  >
                    <div className="bg-card rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300">
                      {/* Image */}
                      <div className="relative w-full aspect-square bg-muted overflow-hidden">
                        {member.image_url ? (
                          <Image
                            src={member.image_url}
                            alt={member.name}
                            fill
                            className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary/20 to-secondary/5">
                            <span className="text-muted-foreground">No image</span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-6 space-y-3">
                        <div>
                          <h3 className="text-xl font-bold text-foreground">{member.name}</h3>
                          <p className="text-sm text-secondary font-medium">{member.title}</p>
                        </div>
                        {member.bio && (
                          <p className="text-foreground/70 text-sm leading-relaxed">
                            {member.bio}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
