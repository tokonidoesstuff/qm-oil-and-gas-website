"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Image from "next/image"
import { Upload, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface ServiceImage {
  id: string
  service_id: string
  service_title: string
  image_url: string
  display_order: number
}

interface MarketImage {
  id: string
  market_id: string
  market_title: string
  image_url: string
  display_order: number
}

interface SectionImage {
  id: string
  section_name: string
  image_url: string
}

export default function ImageManagementPage() {
  const [serviceImages, setServiceImages] = useState<ServiceImage[]>([])
  const [marketImages, setMarketImages] = useState<MarketImage[]>([])
  const [sectionImages, setSectionImages] = useState<SectionImage[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchImages()
  }, [])

  async function fetchImages() {
    try {
      const [servicesRes, marketsRes, sectionsRes] = await Promise.all([
        supabase.from("service_images").select("*").order("display_order"),
        supabase.from("market_images").select("*").order("display_order"),
        supabase.from("section_images").select("*"),
      ])

      if (servicesRes.data) setServiceImages(servicesRes.data)
      if (marketsRes.data) setMarketImages(marketsRes.data)
      if (sectionsRes.data) setSectionImages(sectionsRes.data)
    } catch (error) {
      console.error("Error fetching images:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    type: "service" | "market" | "section",
    id: string
  ) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(id)
    try {
      // Upload to Vercel Blob (you would use Vercel Blob integration)
      const formData = new FormData()
      formData.append("file", file)

      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })

      const { url } = await uploadRes.json()

      if (type === "service") {
        await supabase.from("service_images").update({ image_url: url }).eq("id", id)
        setServiceImages(prev =>
          prev.map(img => (img.id === id ? { ...img, image_url: url } : img))
        )
      } else if (type === "market") {
        await supabase.from("market_images").update({ image_url: url }).eq("id", id)
        setMarketImages(prev =>
          prev.map(img => (img.id === id ? { ...img, image_url: url } : img))
        )
      } else {
        await supabase.from("section_images").update({ image_url: url }).eq("id", id)
        setSectionImages(prev =>
          prev.map(img => (img.id === id ? { ...img, image_url: url } : img))
        )
      }
    } catch (error) {
      console.error("Error uploading image:", error)
    } finally {
      setUploading(null)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Image Management</h1>
        <p className="text-muted-foreground mt-2">
          Manage all homepage section images from here
        </p>
      </div>

      {/* Service Images */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Service Images (Our Business)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {serviceImages.map(service => (
            <Card key={service.id}>
              <CardHeader>
                <CardTitle>{service.service_title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative w-full h-48 bg-muted rounded-lg overflow-hidden">
                  <Image
                    src={service.image_url}
                    alt={service.service_title}
                    fill
                    className="object-cover"
                  />
                </div>
                <label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageUpload(e, "service", service.id)}
                    disabled={uploading === service.id}
                    className="hidden"
                  />
                  <Button
                    asChild
                    variant="outline"
                    className="w-full cursor-pointer"
                    disabled={uploading === service.id}
                  >
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      {uploading === service.id ? "Uploading..." : "Upload Image"}
                    </span>
                  </Button>
                </label>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Market Images */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Market Images (Our Markets)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {marketImages.map(market => (
            <Card key={market.id}>
              <CardHeader>
                <CardTitle>{market.market_title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative w-full h-48 bg-muted rounded-lg overflow-hidden">
                  <Image
                    src={market.image_url}
                    alt={market.market_title}
                    fill
                    className="object-cover"
                  />
                </div>
                <label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageUpload(e, "market", market.id)}
                    disabled={uploading === market.id}
                    className="hidden"
                  />
                  <Button
                    asChild
                    variant="outline"
                    className="w-full cursor-pointer"
                    disabled={uploading === market.id}
                  >
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      {uploading === market.id ? "Uploading..." : "Upload Image"}
                    </span>
                  </Button>
                </label>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Section Images */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Section Background Images</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sectionImages.map(section => (
            <Card key={section.id}>
              <CardHeader>
                <CardTitle className="capitalize">{section.section_name} Section</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative w-full h-48 bg-muted rounded-lg overflow-hidden">
                  <Image
                    src={section.image_url}
                    alt={section.section_name}
                    fill
                    className="object-cover"
                  />
                </div>
                <label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageUpload(e, "section", section.id)}
                    disabled={uploading === section.id}
                    className="hidden"
                  />
                  <Button
                    asChild
                    variant="outline"
                    className="w-full cursor-pointer"
                    disabled={uploading === section.id}
                  >
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      {uploading === section.id ? "Uploading..." : "Upload Image"}
                    </span>
                  </Button>
                </label>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
