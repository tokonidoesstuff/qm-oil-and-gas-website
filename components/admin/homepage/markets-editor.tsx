"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, Plus, Trash2, GripVertical, Upload } from "lucide-react"
import Image from "next/image"

interface MarketItem {
  id: string
  title: string
  description: string | null
  image_url: string | null
  display_order: number
  is_active: boolean
}

export function MarketsEditor() {
  const [markets, setMarkets] = useState<MarketItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const { data } = await supabase
      .from("homepage_markets")
      .select("*")
      .order("display_order")

    if (data) {
      setMarkets(data)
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
      for (const market of markets) {
        await supabase
          .from("homepage_markets")
          .update({
            title: market.title,
            description: market.description,
            image_url: market.image_url,
            display_order: market.display_order,
            is_active: market.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq("id", market.id)
      }
      setMessage({ type: "success", text: "Markets saved successfully" })
    } catch {
      setMessage({ type: "error", text: "Failed to save markets" })
    }
    setIsSaving(false)
  }

  const addMarket = async () => {
    const newOrder = markets.length > 0 ? Math.max(...markets.map((m) => m.display_order)) + 1 : 1
    const { data, error } = await supabase
      .from("homepage_markets")
      .insert({
        title: "New Market",
        description: "Market description",
        display_order: newOrder,
      })
      .select()
      .single()

    if (data && !error) {
      setMarkets([...markets, data])
    }
  }

  const deleteMarket = async (id: string) => {
    if (!confirm("Are you sure you want to delete this market?")) return

    await supabase.from("homepage_markets").delete().eq("id", id)
    setMarkets(markets.filter((m) => m.id !== id))
  }

  const updateMarket = (id: string, field: keyof MarketItem, value: string | boolean | number | null) => {
    setMarkets(markets.map((m) => (m.id === id ? { ...m, [field]: value } : m)))
  }

  const handleImageUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingId(id)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      const result = await res.json()
      if (result.url) {
        updateMarket(id, "image_url", result.url)
      }
    } catch (error) {
      console.error("Upload failed:", error)
    }
    setUploadingId(null)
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
        <Button variant="outline" onClick={addMarket}>
          <Plus className="w-4 h-4 mr-2" /> Add Market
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

      <div className="grid md:grid-cols-2 gap-4">
        {markets.map((market, index) => (
          <Card key={market.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-5 h-5 text-muted-foreground cursor-move" />
                  <CardTitle className="text-lg">Market {index + 1}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={market.is_active}
                      onChange={(e) => updateMarket(market.id, "is_active", e.target.checked)}
                      className="rounded"
                    />
                    Active
                  </label>
                  <Button variant="ghost" size="icon" onClick={() => deleteMarket(market.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <Input
                  value={market.title}
                  onChange={(e) => updateMarket(market.id, "title", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={market.description || ""}
                  onChange={(e) => updateMarket(market.id, "description", e.target.value)}
                  rows={2}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Image</label>
                <div className="flex items-center gap-4">
                  {market.image_url && (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted">
                      <Image src={market.image_url} alt={market.title} fill className="object-cover" />
                    </div>
                  )}
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(market.id, e)} className="hidden" />
                    <Button variant="outline" size="sm" asChild disabled={uploadingId === market.id}>
                      <span>
                        {uploadingId === market.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        Upload
                      </span>
                    </Button>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
