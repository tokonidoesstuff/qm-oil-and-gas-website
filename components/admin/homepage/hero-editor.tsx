"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, Upload } from "lucide-react"
import Image from "next/image"

interface HeroData {
  id: string
  title: string
  title_highlight: string
  subtitle: string
  background_image_url: string | null
  cta_primary_text: string
  cta_primary_link: string
  cta_secondary_text: string
  cta_secondary_link: string
  stat1_value: string
  stat1_label: string
  stat2_value: string
  stat2_label: string
  stat3_value: string
  stat3_label: string
}

export function HeroEditor() {
  const [data, setData] = useState<HeroData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const { data: heroData, error } = await supabase
      .from("homepage_hero")
      .select("*")
      .single()

    if (heroData) {
      setData(heroData)
    } else if (error && error.code === "PGRST116") {
      const { data: newData } = await supabase
        .from("homepage_hero")
        .insert({})
        .select()
        .single()
      setData(newData)
    }
    setIsLoading(false)
  }

  const handleSave = async () => {
    if (!data) return
    setIsSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from("homepage_hero")
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id)

    if (error) {
      setMessage({ type: "error", text: "Failed to save changes" })
    } else {
      setMessage({ type: "success", text: "Hero section saved successfully" })
    }
    setIsSaving(false)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !data) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      const result = await res.json()
      if (result.url) {
        setData({ ...data, background_image_url: result.url })
      }
    } catch (error) {
      console.error("Upload failed:", error)
    }
    setIsUploading(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
          {message.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Hero Text</CardTitle>
            <CardDescription>Main headline and subtitle</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <Input
                value={data.title || ""}
                onChange={(e) => setData({ ...data, title: e.target.value })}
                placeholder="Fueling the Future."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Title Highlight</label>
              <Input
                value={data.title_highlight || ""}
                onChange={(e) => setData({ ...data, title_highlight: e.target.value })}
                placeholder="Powering Progress."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Subtitle</label>
              <Input
                value={data.subtitle || ""}
                onChange={(e) => setData({ ...data, subtitle: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Background Image</CardTitle>
            <CardDescription>Hero section background</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.background_image_url && (
              <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                <Image
                  src={data.background_image_url}
                  alt="Hero background"
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <label className="cursor-pointer">
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              <Button variant="outline" asChild disabled={isUploading}>
                <span>
                  {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                  Upload Background
                </span>
              </Button>
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Call to Action Buttons</CardTitle>
            <CardDescription>Primary and secondary buttons</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Primary Button Text</label>
                <Input
                  value={data.cta_primary_text || ""}
                  onChange={(e) => setData({ ...data, cta_primary_text: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Primary Button Link</label>
                <Input
                  value={data.cta_primary_link || ""}
                  onChange={(e) => setData({ ...data, cta_primary_link: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Secondary Button Text</label>
                <Input
                  value={data.cta_secondary_text || ""}
                  onChange={(e) => setData({ ...data, cta_secondary_text: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Secondary Button Link</label>
                <Input
                  value={data.cta_secondary_link || ""}
                  onChange={(e) => setData({ ...data, cta_secondary_link: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hero Stats</CardTitle>
            <CardDescription>Statistics shown in hero section</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Stat 1 Value</label>
                <Input
                  value={data.stat1_value || ""}
                  onChange={(e) => setData({ ...data, stat1_value: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Stat 1 Label</label>
                <Input
                  value={data.stat1_label || ""}
                  onChange={(e) => setData({ ...data, stat1_label: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Stat 2 Value</label>
                <Input
                  value={data.stat2_value || ""}
                  onChange={(e) => setData({ ...data, stat2_value: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Stat 2 Label</label>
                <Input
                  value={data.stat2_label || ""}
                  onChange={(e) => setData({ ...data, stat2_label: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Stat 3 Value</label>
                <Input
                  value={data.stat3_value || ""}
                  onChange={(e) => setData({ ...data, stat3_value: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Stat 3 Label</label>
                <Input
                  value={data.stat3_label || ""}
                  onChange={(e) => setData({ ...data, stat3_label: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
