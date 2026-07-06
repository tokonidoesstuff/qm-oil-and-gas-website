"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Loader2, ExternalLink } from "lucide-react"
import AdminOnly from "@/components/admin/admin-only"

interface CustomPage {
  id: string
  title: string
  slug: string
  published: boolean
  template: string
  created_at: string
  updated_at: string
}

export default function PagesListPage() {
  const [pages, setPages] = useState<CustomPage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const supabase = createClient()

  const fetchPages = useCallback(async () => {
    const { data } = await supabase
      .from("custom_pages")
      .select("*")
      .order("created_at", { ascending: false })

    if (data) {
      setPages(data)
    }
    setIsLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchPages()
  }, [fetchPages])

  const togglePublish = async (page: CustomPage) => {
    const { error } = await supabase
      .from("custom_pages")
      .update({ published: !page.published })
      .eq("id", page.id)

    if (!error) {
      setPages(pages.map((p) => (p.id === page.id ? { ...p, published: !p.published } : p)))
    }
  }

  const deletePage = async (id: string) => {
    if (!confirm("Are you sure you want to delete this page?")) return

    await supabase.from("custom_pages").delete().eq("id", id)
    setPages(pages.filter((p) => p.id !== id))
  }

  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    page.slug.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pages</h1>
          <p className="text-muted-foreground mt-1">Create and manage custom pages</p>
        </div>
        <Link href="/admin/pages/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> New Page
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search pages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {filteredPages.length === 0 ? (
        <Card className="p-12 text-center">
          <h3 className="text-lg font-medium text-foreground">No pages yet</h3>
          <p className="mt-2 text-muted-foreground">Create your first custom page to get started</p>
          <Link href="/admin/pages/new">
            <Button className="mt-4">
              <Plus className="w-4 h-4 mr-2" /> Create Page
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredPages.map((page) => (
            <Card key={page.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-foreground truncate">{page.title}</h3>
                    {page.published ? (
                      <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                        Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">/{page.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  {page.published && (
                    <Link href={`/${page.slug}`} target="_blank">
                      <Button variant="ghost" size="icon">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => togglePublish(page)}>
                    {page.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Link href={`/admin/pages/${page.id}`}>
                    <Button variant="ghost" size="icon">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => deletePage(page.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
    </AdminOnly>
  )
}
