"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

interface TeamPageContent {
  id: string
  title: string
  description: string
}

interface TeamPageFormProps {
  initialContent: TeamPageContent | null
}

export function TeamPageForm({ initialContent }: TeamPageFormProps) {
  const [title, setTitle] = useState(initialContent?.title || "Meet the Team")
  const [description, setDescription] = useState(
    initialContent?.description || "Our dedicated professionals bring expertise, passion, and innovation to every project. We're committed to delivering excellence in everything we do."
  )
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Error",
        description: "Title cannot be empty",
        variant: "destructive",
      })
      return
    }

    if (!description.trim()) {
      toast({
        title: "Error",
        description: "Description cannot be empty",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch("/api/admin/team-page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })

      if (!response.ok) {
        throw new Error("Failed to save team page content")
      }

      toast({
        title: "Success",
        description: "Team page content updated successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save changes",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-6">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-foreground mb-2">
          Page Title
        </label>
        <p className="text-xs text-muted-foreground mb-3">
          This appears as the main heading on the team page
        </p>
        <Input
          id="title"
          type="text"
          placeholder="Meet the Team"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">
          Page Description
        </label>
        <p className="text-xs text-muted-foreground mb-3">
          This appears below the title on the team page
        </p>
        <textarea
          id="description"
          placeholder="Enter team page description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-3 rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none h-32"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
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
            "Save Changes"
          )}
        </Button>
      </div>
    </div>
  )
}
