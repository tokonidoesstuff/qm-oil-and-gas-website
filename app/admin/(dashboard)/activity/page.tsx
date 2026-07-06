"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Search,
  Filter,
  RefreshCw,
  User,
  FileText,
  Settings,
  Trash2,
  Plus,
  Edit,
  Eye,
  LogIn,
  UserPlus,
  Image,
  Link,
  Home,
  Calendar,
  Newspaper,
  Briefcase,
  Activity,
} from "lucide-react"
import { cn } from "@/lib/utils"
import AdminOnly from "@/components/admin/admin-only"

interface ActivityLog {
  id: string
  user_id: string | null
  user_email: string | null
  user_name: string | null
  action: string
  entity_type: string
  entity_id: string | null
  entity_title: string | null
  details: Record<string, unknown> | null
  created_at: string
}

const actionIcons: Record<string, React.ElementType> = {
  create: Plus,
  update: Edit,
  delete: Trash2,
  publish: Eye,
  unpublish: Eye,
  login: LogIn,
  invite: UserPlus,
  role_change: User,
}

const entityIcons: Record<string, React.ElementType> = {
  news: Newspaper,
  posts: FileText,
  events: Calendar,
  pages: FileText,
  media: Image,
  navigation: Link,
  homepage: Home,
  settings: Settings,
  users: User,
  careers: Briefcase,
  job_applications: Briefcase,
}

const actionColors: Record<string, string> = {
  create: "text-green-600 bg-green-50",
  update: "text-blue-600 bg-blue-50",
  delete: "text-red-600 bg-red-50",
  publish: "text-purple-600 bg-purple-50",
  unpublish: "text-orange-600 bg-orange-50",
  login: "text-gray-600 bg-gray-50",
  invite: "text-indigo-600 bg-indigo-50",
  role_change: "text-yellow-600 bg-yellow-50",
}

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [entityFilter, setEntityFilter] = useState<string>("all")
  const [actionFilter, setActionFilter] = useState<string>("all")
  const supabase = createClient()

  const fetchLogs = async () => {
    setLoading(true)
    let query = supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)

    if (entityFilter !== "all") {
      query = query.eq("entity_type", entityFilter)
    }

    if (actionFilter !== "all") {
      query = query.eq("action", actionFilter)
    }

    const { data, error } = await query

    if (!error && data) {
      setLogs(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [entityFilter, actionFilter])

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery) return true
    const search = searchQuery.toLowerCase()
    return (
      log.user_email?.toLowerCase().includes(search) ||
      log.user_name?.toLowerCase().includes(search) ||
      log.entity_title?.toLowerCase().includes(search) ||
      log.action.toLowerCase().includes(search) ||
      log.entity_type.toLowerCase().includes(search)
    )
  })

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    })
  }

  const formatAction = (action: string) => {
    return action
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  const getActionIcon = (action: string) => {
    return actionIcons[action] || Edit
  }

  const getEntityIcon = (entityType: string) => {
    return entityIcons[entityType] || FileText
  }

  return (
    <AdminOnly>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Activity Log</h1>
            <p className="text-muted-foreground mt-1">
              Track all actions performed in the admin dashboard
            </p>
          </div>
          <Button onClick={fetchLogs} variant="outline" className="gap-2">
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by user, action, or content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={entityFilter}
                  onChange={(e) => setEntityFilter(e.target.value)}
                  className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="news">News</option>
                  <option value="posts">Posts</option>
                  <option value="events">Events</option>
                  <option value="pages">Pages</option>
                  <option value="media">Media</option>
                  <option value="navigation">Navigation</option>
                  <option value="homepage">Homepage</option>
                  <option value="settings">Settings</option>
                  <option value="users">Users</option>
                  <option value="careers">Careers</option>
                </select>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="all">All Actions</option>
                  <option value="create">Create</option>
                  <option value="update">Update</option>
                  <option value="delete">Delete</option>
                  <option value="publish">Publish</option>
                  <option value="unpublish">Unpublish</option>
                  <option value="login">Login</option>
                  <option value="invite">Invite</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity List */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
                <p className="text-muted-foreground mt-2">Loading activity...</p>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="p-8 text-center">
                <Activity className="w-12 h-12 mx-auto text-muted-foreground/50" />
                <p className="text-muted-foreground mt-2">No activity found</p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredLogs.map((log) => {
                  const ActionIcon = getActionIcon(log.action)
                  const EntityIcon = getEntityIcon(log.entity_type)
                  const colorClass = actionColors[log.action] || "text-gray-600 bg-gray-50"

                  return (
                    <div
                      key={log.id}
                      className="p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                            colorClass
                          )}
                        >
                          <ActionIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-foreground">
                              {log.user_name || log.user_email || "System"}
                            </span>
                            <span className="text-muted-foreground">
                              {formatAction(log.action)}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-xs font-medium">
                              <EntityIcon className="w-3 h-3" />
                              {log.entity_type}
                            </span>
                          </div>
                          {log.entity_title && (
                            <p className="text-sm text-muted-foreground mt-1 truncate">
                              {log.entity_title}
                            </p>
                          )}
                          {log.details && Object.keys(log.details).length > 0 && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {JSON.stringify(log.details)}
                            </p>
                          )}
                        </div>
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          {formatDate(log.created_at)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminOnly>
  )
}
