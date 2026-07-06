"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Save, Upload, X } from "lucide-react"
import Image from "next/image"

interface TeamMember {
  id: string
  name: string
  title: string
  bio: string
  image_url: string
  display_order: number
}

interface TeamFormProps {
  teamMember?: TeamMember
  onSave: () => void
}

export function TeamForm({ teamMember, onSave }: TeamFormProps) {
  const [formData, setFormData] = useState<Partial<TeamMember>>({
    name: "",
    title: "",
    bio: "",
    image_url: "",
    display_order: 0,
  })

  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [imagePreview, setImagePreview] = useState("")
  const supabase = createClient()

  useEffect(() => {
    if (teamMember) {
      setFormData(teamMember)
      setImagePreview(teamMember.image_url || "")
    }
  }, [teamMember])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setError("")
    const formDataUpload = new FormData()
    formDataUpload.append("file", file)

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formDataUpload })
      const result = await res.json()
      if (res.ok && result.url) {
        setFormData((prev) => ({ ...prev, image_url: result.url }))
        setImagePreview(result.url)
      } else {
        setError(result.error || "Failed to upload image")
      }
    } catch (err) {
      console.error("Upload failed:", err)
      setError("Failed to upload image. Please try again.")
    }
    setIsUploading(false)
  }

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image_url: "" }))
    setImagePreview("")
  }

  const handleSave = async () => {
    if (!formData.name || !formData.title) {
      setError("Name and title are required")
      return
    }

    setIsSaving(true)
    setError("")

    try {
      if (teamMember?.id) {
        // Update existing
        const { error: updateError } = await supabase
          .from("team_members")
          .update({
            name: formData.name,
            title: formData.title,
            bio: formData.bio,
            image_url: formData.image_url,
            display_order: formData.display_order,
            updated_at: new Date().toISOString(),
          })
          .eq("id", teamMember.id)

        if (updateError) throw updateError
      } else {
        // Create new
        const { error: insertError } = await supabase
          .from("team_members")
          .insert([
            {
              name: formData.name,
              title: formData.title,
              bio: formData.bio,
              image_url: formData.image_url,
              display_order: formData.display_order,
            },
          ])

        if (insertError) throw insertError
      }

      onSave()
    } catch (err) {
      console.error("Save error:", err)
      setError("Failed to save team member. Please try again.")
    }
    setIsSaving(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{teamMember ? "Edit Team Member" : "Add Team Member"}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Image Upload */}
        <div className="space-y-2">
          <Label>Profile Image</Label>
          <div className="flex gap-4">
            {imagePreview && (
              <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-border">
                <Image
                  src={imagePreview}
                  alt={formData.name || "Team member"}
                  fill
                  className="object-cover"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg cursor-pointer hover:bg-primary/90">
                <Upload className="w-4 h-4" />
                Upload Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
              {isUploading && <span className="text-sm text-muted-foreground">Uploading...</span>}
            </div>
          </div>
        </div>

        {/* Name */}
        <div>
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={formData.name || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., John Doe"
          />
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={formData.title || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g., Chief Executive Officer"
          />
        </div>

        {/* Bio */}
        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            value={formData.bio || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
            placeholder="Tell us about this team member..."
            rows={4}
          />
        </div>

        {/* Display Order */}
        <div>
          <Label htmlFor="order">Display Order</Label>
          <Input
            id="order"
            type="number"
            value={formData.display_order || 0}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                display_order: parseInt(e.target.value) || 0,
              }))
            }
            placeholder="0"
          />
        </div>

        {/* Save Button */}
        <div className="flex justify-end gap-2 pt-4">
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Team Member
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
