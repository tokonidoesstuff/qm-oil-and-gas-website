"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Mail, Phone, MapPin, Building2 } from "lucide-react"

interface Setting {
  id: string
  setting_key: string
  setting_value: string
  description: string
}

interface SettingsFormProps {
  initialSettings: Setting[]
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [settings, setSettings] = useState<Record<string, string>>(
    initialSettings.reduce((acc, setting) => {
      acc[setting.setting_key] = setting.setting_value || ""
      return acc
    }, {} as Record<string, string>)
  )
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()

  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })

      if (!response.ok) {
        throw new Error("Failed to save settings")
      }

      toast({
        title: "Success",
        description: "Settings saved successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save settings",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Email Settings */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Mail className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Email Settings</h2>
            <p className="text-sm text-muted-foreground">Configure email addresses for notifications</p>
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <div>
            <label htmlFor="quote_email" className="block text-sm font-medium text-foreground mb-2">
              Quote Request Email
            </label>
            <p className="text-xs text-muted-foreground mb-2">
              This email will receive all quote requests from the "Get a Quote" form
            </p>
            <Input
              id="quote_email"
              type="email"
              placeholder="email@example.com"
              value={settings.quote_email || ""}
              onChange={(e) => handleChange("quote_email", e.target.value)}
              className="h-11"
            />
          </div>
        </div>
      </div>

      {/* Company Settings */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Company Settings</h2>
            <p className="text-sm text-muted-foreground">Update your company information</p>
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <div>
            <label htmlFor="company_name" className="block text-sm font-medium text-foreground mb-2">
              Company Name
            </label>
            <Input
              id="company_name"
              type="text"
              placeholder="Your company name"
              value={settings.company_name || ""}
              onChange={(e) => handleChange("company_name", e.target.value)}
              className="h-11"
            />
          </div>

          <div>
            <label htmlFor="company_phone" className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Company Phone
            </label>
            <Input
              id="company_phone"
              type="tel"
              placeholder="Your phone number"
              value={settings.company_phone || ""}
              onChange={(e) => handleChange("company_phone", e.target.value)}
              className="h-11"
            />
          </div>

          <div>
            <label htmlFor="company_address" className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Company Address
            </label>
            <Input
              id="company_address"
              type="text"
              placeholder="Your company address"
              value={settings.company_address || ""}
              onChange={(e) => handleChange("company_address", e.target.value)}
              className="h-11"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {isSaving ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Saving...
            </span>
          ) : (
            "Save Settings"
          )}
        </Button>
      </div>
    </div>
  )
}
