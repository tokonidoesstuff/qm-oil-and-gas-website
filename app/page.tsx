import Header from "@/components/header"
import Hero from "@/components/hero"
import About from "@/components/about"
import Services from "@/components/services"
import Stats from "@/components/stats"
import Markets from "@/components/markets"
import Contact from "@/components/contact"
import Footer from "@/components/footer"
import {
  getHeroContent,
  getAboutContent,
  getServicesContent,
  getStatsContent,
  getMarketsContent,
  getSiteSettings,
  getServiceImages,
  getMarketImages,
  getSectionImage,
} from "@/lib/cms"

export const revalidate = 60 // Revalidate every 60 seconds

export default async function Home() {
  const [hero, about, services, stats, markets, settings, serviceImages, marketImages, heroImage, aboutImage] = await Promise.all([
    getHeroContent(),
    getAboutContent(),
    getServicesContent(),
    getStatsContent(),
    getMarketsContent(),
    getSiteSettings(),
    getServiceImages(),
    getMarketImages(),
    getSectionImage("hero"),
    getSectionImage("about"),
  ])

  return (
    <main className="min-h-screen">
      <Header settings={settings} />
      <Hero data={{...hero, background_image_url: heroImage || hero.background_image_url}} />
      <About data={{...about, image_url: aboutImage || about.image_url}} />
      <Services data={services} serviceImages={serviceImages} />
      <Stats data={stats} />
      <Markets data={markets} marketImages={marketImages} />
      <Contact settings={settings} />
      <Footer settings={settings} />
    </main>
  )
}
