import { createClient } from "@/lib/supabase/server"

export async function getHeroContent() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("homepage_hero")
    .select("*")
    .single()
  
  return data || {
    title: "Fueling the Future.",
    title_highlight: "Powering Progress.",
    subtitle: "Wealth of experience delivering safe, efficient, and sustainable solutions.",
    background_image_url: null,
    cta_primary_text: "Get Started",
    cta_primary_link: "#contact",
    cta_secondary_text: "Our Services",
    cta_secondary_link: "#services",
    stat1_value: "3+",
    stat1_label: "Years Experience",
    stat2_value: "500+",
    stat2_label: "Happy Customers",
    stat3_value: "1000+",
    stat3_label: "Deliveries",
  }
}

export async function getAboutContent() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("homepage_about")
    .select("*")
    .single()
  
  return data || {
    section_title: "About Us",
    section_subtitle: "Who We Are",
    description: "Q&M Oil and Gas is a dedicated and reliable diesel distribution and supply company.",
    image_url: null,
    mission_title: "Our Mission",
    mission_text: "To provide reliable, efficient, and cost-effective energy solutions.",
    vision_title: "Our Vision",
    vision_text: "To become the most trusted energy distribution company in West Africa.",
    commitment_title: "Our Commitment",
    commitment_text: "We are committed to safety, quality, and customer satisfaction.",
    promise_title: "Our Promise",
    promise_text: "Timely delivery, competitive pricing, and exceptional customer service.",
  }
}

export async function getServicesContent() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("homepage_services")
    .select("*")
    .eq("is_active", true)
    .order("display_order")
  
  return data || []
}

export async function getStatsContent() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("homepage_stats")
    .select("*")
    .eq("is_active", true)
    .order("display_order")
  
  return data || []
}

export async function getMarketsContent() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("homepage_markets")
    .select("*")
    .eq("is_active", true)
    .order("display_order")
  
  return data || []
}

export async function getSiteSettings() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("site_settings")
    .select("*")
    .single()
  
  return data || {
    company_name: "Q&M Oil and Gas",
    tagline: "Fueling the Future. Powering Progress.",
    phone: "09063119291",
    email: "qmoilandgas@gmail.com",
    address: "2 Alexander road, Ikoyi, Lagos",
  }
}

export async function getNavigationLinks(location?: "header" | "footer" | "both") {
  const supabase = await createClient()
  let query = supabase
    .from("navigation_links")
    .select("*")
    .eq("is_active", true)
    .order("display_order")
  
  if (location) {
    query = query.or(`location.eq.${location},location.eq.both`)
  }
  
  const { data } = await query
  return data || []
}

export async function getCustomPage(slug: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("custom_pages")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single()
  
  return data
}

export async function getServiceImages() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("service_images")
    .select("*")
    .order("display_order")
  
  return data || []
}

export async function getMarketImages() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("market_images")
    .select("*")
    .order("display_order")
  
  return data || []
}

export async function getSectionImage(section_name: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("section_images")
    .select("image_url")
    .eq("section_name", section_name)
    .single()
  
  return data?.image_url || null
}
