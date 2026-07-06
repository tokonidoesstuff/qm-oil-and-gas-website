"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, Upload } from "lucide-react"
import Image from "next/image"

interface AboutData {
  id: string
  section_title: string
  section_subtitle: string
  description: string
  image_url: string | null
  mission_title: string
  mission_text: string
  vision_title: string
  vision_text: string
  commitment_title: string
  commitment_text: string
  promise_title: string
  promise_text: string
}

export function AboutEditor() {
  const [data, setData] = useState<AboutData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const { data: aboutData, error } = await supabase
      .from("homepage_about")
      .select("*")
      .single()

    if (aboutData) {
      setData(aboutData)
    } else if (error && error.code === "PGRST116") {
      const { data: newData } = await supabase
        .from("homepage_about")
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
      .from("homepage_about")
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id)

    if (error) {
      setMessage({ type: "error", text: "Failed to save changes" })
    } else {
      setMessage({ type: "success", text: "About section saved successfully" })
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
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      const result = await res.json()
      if (result.url) {
        setData({ ...data, image_url: result.url })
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
            <CardTitle>Section Header</CardTitle>
            <CardDescription>Title and main description</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Section Title</label>
              <Input value={data.section_title || ""} onChange={(e) => setData({ ...data, section_title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Section Subtitle</label>
              <Input value={data.section_subtitle || ""} onChange={(e) => setData({ ...data, section_subtitle: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={data.description || ""}
                onChange={(e) => setData({ ...data, description: e.target.value })}
                rows={4}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Section Image</CardTitle>
            <CardDescription>About section image</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.image_url && (
              <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                <Image src={data.image_url} alt="About" fill className="object-cover" />
              </div>
            )}
            <label className="cursor-pointer">
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              <Button variant="outline" asChild disabled={isUploading}>
                <span>
                  {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                  Upload Image
                </span>
              </Button>
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mission & Vision</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Mission Title</label>
              <Input value={data.mission_title || ""} onChange={(e) => setData({ ...data, mission_title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Mission Text</label>
              <textarea value={data.mission_text || ""} onChange={(e) => setData({ ...data, mission_text: e.target.value })} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Vision Title</label>
              <Input value={data.vision_title || ""} onChange={(e) => setData({ ...data, vision_title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Vision Text</label>
              <textarea value={data.vision_text || ""} onChange={(e) => setData({ ...data, vision_text: e.target.value })} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Commitment & Promise</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Commitment Title</label>
              <Input value={data.commitment_title || ""} onChange={(e) => setData({ ...data, commitment_title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Commitment Text</label>
              <textarea value={data.commitment_text || ""} onChange={(e) => setData({ ...data, commitment_text: e.target.value })} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Promise Title</label>
              <Input value={data.promise_title || ""} onChange={(e) => setData({ ...data, promise_title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Promise Text</label>
              <textarea value={data.promise_text || ""} onChange={(e) => setData({ ...data, promise_text: e.target.value })} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
