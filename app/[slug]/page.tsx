import { notFound } from "next/navigation"
import { getCustomPage, getSiteSettings } from "@/lib/cms"
import PageHeader from "@/components/page-header"
import Footer from "@/components/footer"
import type { Metadata } from "next"

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const page = await getCustomPage(slug)
  
  if (!page) {
    return { title: "Page Not Found" }
  }
  
  return {
    title: `${page.title} | Q&M Oil and Gas`,
    description: page.meta_description || undefined,
  }
}

export default async function CustomPage({ params }: PageProps) {
  const { slug } = await params
  
  // Skip certain routes that have their own pages
  const reservedRoutes = ["about", "services", "contact", "admin"]
  if (reservedRoutes.includes(slug)) {
    notFound()
  }
  
  const [page, settings] = await Promise.all([
    getCustomPage(slug),
    getSiteSettings(),
  ])
  
  if (!page) {
    notFound()
  }

  return (
    <main className="min-h-screen">
      <PageHeader />
      
      {/* Page Content */}
      <section className="py-24 bg-background">
        <div className={page.template === "full-width" ? "" : "container mx-auto px-4"}>
          {page.template !== "full-width" && (
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-8">
                {page.title}
              </h1>
              
              {page.featured_image_url && (
                <div className="relative aspect-video rounded-2xl overflow-hidden mb-8">
                  <img 
                    src={page.featured_image_url} 
                    alt={page.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div 
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: page.content || "" }}
              />
            </div>
          )}
          
          {page.template === "full-width" && (
            <div 
              dangerouslySetInnerHTML={{ __html: page.content || "" }}
            />
          )}
        </div>
      </section>
      
      <Footer settings={settings} />
    </main>
  )
}
