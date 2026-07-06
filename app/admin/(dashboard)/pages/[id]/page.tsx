"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, Loader2, ArrowLeft, Eye, Upload } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface PageData {
  id: string
  title: string
  slug: string
  content: string
  meta_description: string
  featured_image_url: string | null
  template: string
  published: boolean
}

export default function PageEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const isNew = id === "new"
  
  const [page, setPage] = useState<PageData>({
    id: "",
    title: "",
    slug: "",
    content: "",
    meta_description: "",
    featured_image_url: null,
    template: "default",
    published: false,
  })
  const [isLoading, setIsLoading] = useState(!isNew)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!isNew) {
      fetchPage()
    }
  }, [id, isNew])

  const fetchPage = async () => {
    const { data, error } = await supabase
      .from("custom_pages")
      .select("*")
      .eq("id", id)
      .single()

    if (data && !error) {
      setPage(data)
    }
    setIsLoading(false)
  }

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  const handleTitleChange = (title: string) => {
    setPage({ 
      ...page, 
      title,
      slug: isNew ? generateSlug(title) : page.slug 
    })
  }

  const handleSave = async (publish?: boolean) => {
    if (!page.title || !page.slug) {
      setMessage({ type: "error", text: "Title and slug are required" })
      return
    }

    setIsSaving(true)
    setMessage(null)

    const { data: { user } } = await supabase.auth.getUser()

    const pageData = {
      title: page.title,
      slug: page.slug,
      content: page.content,
      meta_description: page.meta_description,
      featured_image_url: page.featured_image_url,
      template: page.template,
      published: publish !== undefined ? publish : page.published,
      author_id: user?.id,
      updated_at: new Date().toISOString(),
    }

    if (isNew) {
      const { data, error } = await supabase
        .from("custom_pages")
        .insert(pageData)
        .select()
        .single()

      if (error) {
        setMessage({ type: "error", text: error.message })
      } else if (data) {
        setMessage({ type: "success", text: "Page created successfully" })
        router.push(`/admin/pages/${data.id}`)
      }
    } else {
      const { error } = await supabase
        .from("custom_pages")
        .update(pageData)
        .eq("id", id)

      if (error) {
        setMessage({ type: "error", text: error.message })
      } else {
        setPage({ ...page, published: publish !== undefined ? publish : page.published })
        setMessage({ type: "success", text: "Page saved successfully" })
      }
    }

    setIsSaving(false)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      const result = await res.json()
      if (result.url) {
        setPage({ ...page, featured_image_url: result.url })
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/pages">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isNew ? "New Page" : "Edit Page"}
            </h1>
            {!isNew && page.slug && (
              <p className="text-sm text-muted-foreground">/{page.slug}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!page.published && (
            <Button variant="outline" onClick={() => handleSave(true)} disabled={isSaving}>
              <Eye className="w-4 h-4 mr-2" /> Publish
            </Button>
          )}
          <Button onClick={() => handleSave()} disabled={isSaving}>
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {isNew ? "Create" : "Save"}
          </Button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
          {message.text}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Page Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <Input
                  value={page.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Page title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Slug</label>
                <div className="flex items-center">
                  <span className="text-muted-foreground mr-1">/</span>
                  <Input
                    value={page.slug}
                    onChange={(e) => setPage({ ...page, slug: generateSlug(e.target.value) })}
                    placeholder="page-url"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Content</label>
                <textarea
                  value={page.content || ""}
                  onChange={(e) => setPage({ ...page, content: e.target.value })}
                  rows={15}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
                  placeholder="Write your page content here... HTML is supported."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Page Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Template</label>
                <select
                  value={page.template}
                  onChange={(e) => setPage({ ...page, template: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="default">Default</option>
                  <option value="full-width">Full Width</option>
                  <option value="contact">Contact</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Meta Description</label>
                <textarea
                  value={page.meta_description || ""}
                  onChange={(e) => setPage({ ...page, meta_description: e.target.value })}
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="SEO description for search engines"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${page.published ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                  {page.published ? "Published" : "Draft"}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Featured Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {page.featured_image_url && (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <Image src={page.featured_image_url} alt="Featured" fill className="object-cover" />
                </div>
              )}
              <label className="cursor-pointer">
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <Button variant="outline" className="w-full" asChild disabled={isUploading}>
                  <span>
                    {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                    {page.featured_image_url ? "Change Image" : "Upload Image"}
                  </span>
                </Button>
              </label>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
