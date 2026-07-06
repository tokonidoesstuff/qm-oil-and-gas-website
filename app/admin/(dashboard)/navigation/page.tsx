"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, Plus, Trash2, GripVertical, ExternalLink, ChevronDown, ChevronRight } from "lucide-react"
import AdminOnly from "@/components/admin/admin-only"
import { useActivityLog } from "@/hooks/use-activity-log"
import { cn } from "@/lib/utils"

interface NavLink {
  id: string
  label: string
  url: string
  location: "header" | "footer" | "both"
  display_order: number
  parent_id: string | null
  is_dropdown: boolean
  is_external: boolean
  is_active: boolean
}

export default function NavigationPage() {
  const [links, setLinks] = useState<NavLink[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [expandedDropdowns, setExpandedDropdowns] = useState<Set<string>>(new Set())
  const supabase = createClient()
  const { logActivity } = useActivityLog()

  const fetchData = useCallback(async () => {
    const { data } = await supabase
      .from("navigation_links")
      .select("*")
      .order("display_order")

    if (data) {
      setLinks(data)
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
      for (const link of links) {
        await supabase
          .from("navigation_links")
          .update({
            label: link.label,
            url: link.url,
            location: link.location,
            display_order: link.display_order,
            parent_id: link.parent_id,
            is_dropdown: link.is_dropdown,
            is_external: link.is_external,
            is_active: link.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq("id", link.id)
      }
      await logActivity({
        action: "update",
        entityType: "navigation",
        entityTitle: "Navigation Links",
      })
      setMessage({ type: "success", text: "Navigation saved successfully" })
    } catch {
      setMessage({ type: "error", text: "Failed to save navigation" })
    }
    setIsSaving(false)
  }

  const addLink = async (parentId: string | null = null) => {
    const siblingLinks = links.filter(l => l.parent_id === parentId)
    const newOrder = siblingLinks.length > 0 ? Math.max(...siblingLinks.map((l) => l.display_order)) + 1 : 1
    
    const { data, error } = await supabase
      .from("navigation_links")
      .insert({
        label: parentId ? "Sub Link" : "New Link",
        url: "/",
        location: "header",
        display_order: newOrder,
        parent_id: parentId,
        is_dropdown: false,
      })
      .select()
      .single()

    if (data && !error) {
      setLinks([...links, data])
      await logActivity({
        action: "create",
        entityType: "navigation",
        entityId: data.id,
        entityTitle: data.label,
      })
    }
  }

  const addDropdown = async () => {
    const topLevelLinks = links.filter(l => !l.parent_id)
    const newOrder = topLevelLinks.length > 0 ? Math.max(...topLevelLinks.map((l) => l.display_order)) + 1 : 1
    
    const { data, error } = await supabase
      .from("navigation_links")
      .insert({
        label: "Dropdown Menu",
        url: "#",
        location: "header",
        display_order: newOrder,
        parent_id: null,
        is_dropdown: true,
      })
      .select()
      .single()

    if (data && !error) {
      setLinks([...links, data])
      setExpandedDropdowns(prev => new Set(prev).add(data.id))
      await logActivity({
        action: "create",
        entityType: "navigation",
        entityId: data.id,
        entityTitle: "Dropdown: " + data.label,
      })
    }
  }

  const deleteLink = async (id: string) => {
    const link = links.find(l => l.id === id)
    const childLinks = links.filter(l => l.parent_id === id)
    
    if (childLinks.length > 0) {
      if (!confirm("This dropdown has sub-links. Deleting it will also delete all sub-links. Continue?")) return
      // Delete children first
      for (const child of childLinks) {
        await supabase.from("navigation_links").delete().eq("id", child.id)
      }
    } else if (!confirm("Are you sure you want to delete this link?")) {
      return
    }

    await supabase.from("navigation_links").delete().eq("id", id)
    setLinks(links.filter((l) => l.id !== id && l.parent_id !== id))
    
    await logActivity({
      action: "delete",
      entityType: "navigation",
      entityId: id,
      entityTitle: link?.label,
    })
  }

  const updateLink = (id: string, field: keyof NavLink, value: string | boolean | number | null) => {
    setLinks(links.map((l) => (l.id === id ? { ...l, [field]: value } : l)))
  }

  const toggleDropdown = (id: string) => {
    setExpandedDropdowns(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  // Get top-level links (no parent)
  const topLevelLinks = links.filter(l => !l.parent_id).sort((a, b) => a.display_order - b.display_order)
  
  // Get child links for a parent
  const getChildLinks = (parentId: string) => 
    links.filter(l => l.parent_id === parentId).sort((a, b) => a.display_order - b.display_order)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <AdminOnly>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Navigation</h1>
            <p className="text-muted-foreground mt-1">Manage header and footer links with dropdown support</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => addLink(null)}>
              <Plus className="w-4 h-4 mr-2" /> Add Link
            </Button>
            <Button variant="outline" onClick={addDropdown}>
              <ChevronDown className="w-4 h-4 mr-2" /> Add Dropdown
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </div>

        {message && (
          <div className={`p-4 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
            {message.text}
          </div>
        )}

        <div className="space-y-3">
          {topLevelLinks.map((link) => (
            <div key={link.id}>
              <Card className={cn(link.is_dropdown && "border-primary/50")}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-5 h-5 text-muted-foreground cursor-move" />
                      {link.is_dropdown && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => toggleDropdown(link.id)}
                        >
                          {expandedDropdowns.has(link.id) ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </Button>
                      )}
                      <CardTitle className="text-base">
                        {link.label || "Untitled"}
                        {link.is_dropdown && (
                          <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                            Dropdown
                          </span>
                        )}
                      </CardTitle>
                      {link.is_external && <ExternalLink className="w-4 h-4 text-muted-foreground" />}
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={link.is_active}
                          onChange={(e) => updateLink(link.id, "is_active", e.target.checked)}
                          className="rounded"
                        />
                        Active
                      </label>
                      <Button variant="ghost" size="icon" onClick={() => deleteLink(link.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Label</label>
                      <Input
                        value={link.label}
                        onChange={(e) => updateLink(link.id, "label", e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">URL</label>
                      <Input
                        value={link.url}
                        onChange={(e) => updateLink(link.id, "url", e.target.value)}
                        placeholder={link.is_dropdown ? "#" : "/about or https://..."}
                        disabled={link.is_dropdown}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Location</label>
                      <select
                        value={link.location}
                        onChange={(e) => updateLink(link.id, "location", e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="header">Header Only</option>
                        <option value="footer">Footer Only</option>
                        <option value="both">Both</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Options</label>
                      {!link.is_dropdown && (
                        <label className="flex items-center gap-2 h-10">
                          <input
                            type="checkbox"
                            checked={link.is_external}
                            onChange={(e) => updateLink(link.id, "is_external", e.target.checked)}
                            className="rounded"
                          />
                          <span className="text-sm">Open in new tab</span>
                        </label>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Child links for dropdown */}
              {link.is_dropdown && expandedDropdowns.has(link.id) && (
                <div className="ml-8 mt-2 space-y-2 border-l-2 border-primary/20 pl-4">
                  {getChildLinks(link.id).map((childLink) => (
                    <Card key={childLink.id} className="bg-muted/30">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <GripVertical className="w-4 h-4 text-muted-foreground cursor-move" />
                            <span className="text-sm font-medium">{childLink.label || "Untitled"}</span>
                            {childLink.is_external && <ExternalLink className="w-3 h-3 text-muted-foreground" />}
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-xs">
                              <input
                                type="checkbox"
                                checked={childLink.is_active}
                                onChange={(e) => updateLink(childLink.id, "is_active", e.target.checked)}
                                className="rounded"
                              />
                              Active
                            </label>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteLink(childLink.id)}>
                              <Trash2 className="w-3 h-3 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid md:grid-cols-3 gap-3">
                          <Input
                            value={childLink.label}
                            onChange={(e) => updateLink(childLink.id, "label", e.target.value)}
                            placeholder="Label"
                            className="h-9"
                          />
                          <Input
                            value={childLink.url}
                            onChange={(e) => updateLink(childLink.id, "url", e.target.value)}
                            placeholder="URL"
                            className="h-9"
                          />
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={childLink.is_external}
                              onChange={(e) => updateLink(childLink.id, "is_external", e.target.checked)}
                              className="rounded"
                            />
                            <span className="text-xs">External link</span>
                          </label>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addLink(link.id)}
                    className="w-full border-dashed"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Sub-Link
                  </Button>
                </div>
              )}
            </div>
          ))}

          {topLevelLinks.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No navigation links yet. Add your first link above.</p>
            </Card>
          )}
        </div>

        {/* Help text */}
        <Card className="bg-muted/30">
          <CardContent className="p-4">
            <h3 className="font-medium text-sm mb-2">Tips:</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• <strong>Regular Links</strong>: Single navigation items that link directly to a page</li>
              <li>• <strong>Dropdown Menus</strong>: Container for multiple sub-links that appear on hover</li>
              <li>• Sub-links appear under their parent dropdown in the header navigation</li>
              <li>• External links will open in a new tab</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminOnly>
  )
}
