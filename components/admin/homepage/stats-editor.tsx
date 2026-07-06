"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, Plus, Trash2, GripVertical } from "lucide-react"

interface StatItem {
  id: string
  value: number
  suffix: string
  label: string
  description: string | null
  display_order: number
  is_active: boolean
}

export function StatsEditor() {
  const [stats, setStats] = useState<StatItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const { data } = await supabase
      .from("homepage_stats")
      .select("*")
      .order("display_order")

    if (data) {
      setStats(data)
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
      for (const stat of stats) {
        await supabase
          .from("homepage_stats")
          .update({
            value: stat.value,
            suffix: stat.suffix,
            label: stat.label,
            description: stat.description,
            display_order: stat.display_order,
            is_active: stat.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq("id", stat.id)
      }
      setMessage({ type: "success", text: "Stats saved successfully" })
    } catch {
      setMessage({ type: "error", text: "Failed to save stats" })
    }
    setIsSaving(false)
  }

  const addStat = async () => {
    const newOrder = stats.length > 0 ? Math.max(...stats.map((s) => s.display_order)) + 1 : 1
    const { data, error } = await supabase
      .from("homepage_stats")
      .insert({
        value: 100,
        suffix: "+",
        label: "New Stat",
        description: "Description",
        display_order: newOrder,
      })
      .select()
      .single()

    if (data && !error) {
      setStats([...stats, data])
    }
  }

  const deleteStat = async (id: string) => {
    if (!confirm("Are you sure you want to delete this stat?")) return

    await supabase.from("homepage_stats").delete().eq("id", id)
    setStats(stats.filter((s) => s.id !== id))
  }

  const updateStat = (id: string, field: keyof StatItem, value: string | boolean | number) => {
    setStats(stats.map((s) => (s.id === id ? { ...s, [field]: value } : s)))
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
        <Button variant="outline" onClick={addStat}>
          <Plus className="w-4 h-4 mr-2" /> Add Stat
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
        {stats.map((stat, index) => (
          <Card key={stat.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-5 h-5 text-muted-foreground cursor-move" />
                  <CardTitle className="text-lg">Stat {index + 1}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={stat.is_active}
                      onChange={(e) => updateStat(stat.id, "is_active", e.target.checked)}
                      className="rounded"
                    />
                    Active
                  </label>
                  <Button variant="ghost" size="icon" onClick={() => deleteStat(stat.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Value</label>
                  <Input
                    type="number"
                    value={stat.value}
                    onChange={(e) => updateStat(stat.id, "value", parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Suffix</label>
                  <Input
                    value={stat.suffix}
                    onChange={(e) => updateStat(stat.id, "suffix", e.target.value)}
                    placeholder="+"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Label</label>
                <Input
                  value={stat.label}
                  onChange={(e) => updateStat(stat.id, "label", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Input
                  value={stat.description || ""}
                  onChange={(e) => updateStat(stat.id, "description", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
