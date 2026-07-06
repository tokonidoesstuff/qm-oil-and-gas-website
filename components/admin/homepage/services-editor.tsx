"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, Plus, Trash2, GripVertical } from "lucide-react"

interface ServiceItem {
  id: string
  title: string
  description: string
  icon: string
  link: string | null
  display_order: number
  is_active: boolean
}

const iconOptions = ["Fuel", "Truck", "Headphones", "Flame", "Droplet", "Zap", "Shield", "Clock"]

export function ServicesEditor() {
  const [services, setServices] = useState<ServiceItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const { data } = await supabase
      .from("homepage_services")
      .select("*")
      .order("display_order")

    if (data) {
      setServices(data)
    }
    setIsLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSave = async () => {
    setIsSaving(true)
    setMessage(null)

    try {
      for (const service of services) {
        await supabase
          .from("homepage_services")
          .update({
            title: service.title,
            description: service.description,
            icon: service.icon,
            link: service.link,
            display_order: service.display_order,
            is_active: service.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq("id", service.id)
      }
      setMessage({ type: "success", text: "Services saved successfully" })
    } catch {
      setMessage({ type: "error", text: "Failed to save services" })
    }
    setIsSaving(false)
  }

  const addService = async () => {
    const newOrder = services.length > 0 ? Math.max(...services.map((s) => s.display_order)) + 1 : 1
    const { data, error } = await supabase
      .from("homepage_services")
      .insert({
        title: "New Service",
        description: "Service description",
        icon: "Fuel",
        display_order: newOrder,
      })
      .select()
      .single()

    if (data && !error) {
      setServices([...services, data])
    }
  }

  const deleteService = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return

    await supabase.from("homepage_services").delete().eq("id", id)
    setServices(services.filter((s) => s.id !== id))
  }

  const updateService = (id: string, field: keyof ServiceItem, value: string | boolean | number) => {
    setServices(services.map((s) => (s.id === id ? { ...s, [field]: value } : s)))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <Button variant="outline" onClick={addService}>
          <Plus className="w-4 h-4 mr-2" /> Add Service
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save All
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
          {message.text}
        </div>
      )}

      <div className="space-y-4">
        {services.map((service, index) => (
          <Card key={service.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-5 h-5 text-muted-foreground cursor-move" />
                  <CardTitle className="text-lg">Service {index + 1}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={service.is_active}
                      onChange={(e) => updateService(service.id, "is_active", e.target.checked)}
                      className="rounded"
                    />
                    Active
                  </label>
                  <Button variant="ghost" size="icon" onClick={() => deleteService(service.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <Input
                    value={service.title}
                    onChange={(e) => updateService(service.id, "title", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Icon</label>
                  <select
                    value={service.icon}
                    onChange={(e) => updateService(service.id, "icon", e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {iconOptions.map((icon) => (
                      <option key={icon} value={icon}>{icon}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={service.description || ""}
                  onChange={(e) => updateService(service.id, "description", e.target.value)}
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Link (optional)</label>
                <Input
                  value={service.link || ""}
                  onChange={(e) => updateService(service.id, "link", e.target.value)}
                  placeholder="/services#diesel"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
