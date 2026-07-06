"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, Upload, X } from "lucide-react"
import Image from "next/image"
import AdminOnly from "@/components/admin/admin-only"

interface SiteSettings {
  id: string
  company_name: string
  tagline: string
  phone: string
  email: string
  emails?: string[]
  address: string
  logo_url: string | null
  facebook_url: string | null
  twitter_url: string | null
  linkedin_url: string | null
  instagram_url: string | null
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .single()

    if (data) {
      setSettings(data)
    } else if (error && error.code === "PGRST116") {
      // No settings exist, create default
      const { data: newSettings } = await supabase
        .from("site_settings")
        .insert({})
        .select()
        .single()
      setSettings(newSettings)
    }
    setIsLoading(false)
  }

  const handleSave = async () => {
    if (!settings) return
    setIsSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from("site_settings")
      .update({
        company_name: settings.company_name,
        tagline: settings.tagline,
        phone: settings.phone,
        email: settings.email,
        emails: settings.emails || [],
        address: settings.address,
        logo_url: settings.logo_url,
        facebook_url: settings.facebook_url,
        twitter_url: settings.twitter_url,
        linkedin_url: settings.linkedin_url,
        instagram_url: settings.instagram_url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", settings.id)

    if (error) {
      setMessage({ type: "error", text: "Failed to save settings" })
    } else {
      setMessage({ type: "success", text: "Settings saved successfully" })
    }
    setIsSaving(false)
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !settings) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (data.url) {
        setSettings({ ...settings, logo_url: data.url })
      }
    } catch (error) {
      console.error("Upload failed:", error)
    }
    setIsUploading(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!settings) return null

  return (
    <AdminOnly>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Site Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your website&apos;s general settings
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save Changes
        </Button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
            <CardDescription>Basic information about your company</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Company Name</label>
              <Input
                value={settings.company_name || ""}
                onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tagline</label>
              <Input
                value={settings.tagline || ""}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Logo</label>
              <div className="flex items-center gap-4">
                {settings.logo_url && (
                  <Image
                    src={settings.logo_url}
                    alt="Logo"
                    width={120}
                    height={40}
                    className="h-10 w-auto object-contain"
                  />
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button variant="outline" asChild disabled={isUploading}>
                    <span>
                      {isUploading ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4 mr-2" />
                      )}
                      Upload Logo
                    </span>
                  </Button>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>How customers can reach you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <Input
                value={settings.phone || ""}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Primary Email Address</label>
              <Input
                type="email"
                value={settings.email || ""}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Address</label>
              <Input
                value={settings.address || ""}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Additional Emails */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Company Emails</CardTitle>
            <CardDescription>Add multiple email addresses for your company</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {(settings.emails || []).map((email, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      const newEmails = [...(settings.emails || [])]
                      newEmails[index] = e.target.value
                      setSettings({ ...settings, emails: newEmails })
                    }}
                    placeholder="email@example.com"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newEmails = (settings.emails || []).filter((_, i) => i !== index)
                      setSettings({ ...settings, emails: newEmails })
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSettings({
                  ...settings,
                  emails: [...(settings.emails || []), ""]
                })
              }}
              className="w-full"
            >
              + Add Email
            </Button>
          </CardContent>
        </Card>

        {/* Social Media */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Social Media Links</CardTitle>
            <CardDescription>Connect your social media accounts</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-2">Facebook URL</label>
              <Input
                value={settings.facebook_url || ""}
                onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                placeholder="https://facebook.com/..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Twitter/X URL</label>
              <Input
                value={settings.twitter_url || ""}
                onChange={(e) => setSettings({ ...settings, twitter_url: e.target.value })}
                placeholder="https://twitter.com/..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">LinkedIn URL</label>
              <Input
                value={settings.linkedin_url || ""}
                onChange={(e) => setSettings({ ...settings, linkedin_url: e.target.value })}
                placeholder="https://linkedin.com/company/..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Instagram URL</label>
              <Input
                value={settings.instagram_url || ""}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                placeholder="https://instagram.com/..."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </AdminOnly>
  )
}
