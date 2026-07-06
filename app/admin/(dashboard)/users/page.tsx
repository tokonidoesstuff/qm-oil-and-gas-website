"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Users,
  UserPlus,
  Shield,
  User,
  Trash2,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Mail,
  Clock,
  Copy,
  Send,
  XCircle,
} from "lucide-react"
import { useActivityLog } from "@/hooks/use-activity-log"

interface AdminUser {
  id: string
  email: string
  full_name: string | null
  role: "admin" | "member"
  created_at: string
}

interface Invite {
  id: string
  email: string
  role: "admin" | "member"
  status: "pending" | "accepted" | "expired"
  token: string
  expires_at: string
  created_at: string
}

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [invites, setInvites] = useState<Invite[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  
  // Invite form
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<"admin" | "member">("member")
  const [inviteLoading, setInviteLoading] = useState(false)
  
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)
  
  const supabase = createClient()
  const { logActivity } = useActivityLog()

  useEffect(() => {
    fetchData()
    getCurrentUser()
  }, [])

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      setCurrentUserId(user.id)
      const { data } = await supabase
        .from("admin_users")
        .select("role")
        .eq("id", user.id)
        .single()
      setIsAdmin(data?.role === "admin")
    }
  }

  const fetchData = async () => {
    setLoading(true)
    
    const [usersRes, invitesRes] = await Promise.all([
      supabase.from("admin_users").select("*").order("created_at", { ascending: true }),
      supabase.from("admin_invites").select("*").order("created_at", { ascending: false }),
    ])

    if (usersRes.data) setUsers(usersRes.data)
    if (invitesRes.data) setInvites(invitesRes.data)
    
    setLoading(false)
  }

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setInviteLoading(true)
    setMessage(null)

    const { data, error } = await supabase.rpc("invite_user", {
      p_email: inviteEmail,
      p_role: inviteRole,
    })

    if (error) {
      setMessage({ type: "error", text: error.message })
    } else if (data && !data.success) {
      setMessage({ type: "error", text: data.error })
    } else {
      await logActivity({
        action: "invite",
        entityType: "users",
        entityTitle: inviteEmail,
        details: { role: inviteRole },
      })
      setMessage({ type: "success", text: `Invite sent to ${inviteEmail}!` })
      setInviteEmail("")
      setInviteRole("member")
      setShowInviteForm(false)
      fetchData()
    }
    
    setInviteLoading(false)
  }

  const handleCancelInvite = async (inviteId: string) => {
    if (!confirm("Are you sure you want to cancel this invite?")) return

    await supabase.from("admin_invites").delete().eq("id", inviteId)
    setMessage({ type: "success", text: "Invite cancelled" })
    fetchData()
  }

  const copyInviteLink = (token: string) => {
    const link = `${window.location.origin}/admin/accept-invite?token=${token}`
    navigator.clipboard.writeText(link)
    setCopiedToken(token)
    setTimeout(() => setCopiedToken(null), 2000)
  }

  const handleUpdateRole = async (userId: string, newRole: "admin" | "member") => {
    setMessage(null)
    
    const { data, error } = await supabase.rpc("update_user_role", {
      target_user_id: userId,
      new_role: newRole,
    })

    if (error) {
      setMessage({ type: "error", text: error.message })
    } else if (data && !data.success) {
      setMessage({ type: "error", text: data.error })
    } else {
      await logActivity({
        action: "role_change",
        entityType: "users",
        entityId: userId,
        details: { new_role: newRole },
      })
      setMessage({ type: "success", text: "Role updated successfully!" })
      fetchData()
    }
  }

  const handleRemoveUser = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to remove ${userName}? They will lose access to the admin panel.`)) {
      return
    }

    setMessage(null)
    
    const { data, error } = await supabase.rpc("remove_admin_user", {
      target_user_id: userId,
    })

    if (error) {
      setMessage({ type: "error", text: error.message })
    } else if (data && !data.success) {
      setMessage({ type: "error", text: data.error })
    } else {
      await logActivity({
        action: "delete",
        entityType: "users",
        entityId: userId,
        entityTitle: userName,
      })
      setMessage({ type: "success", text: "User removed successfully!" })
      fetchData()
    }
  }

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date()

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Admin Access Required</h2>
          <p className="text-muted-foreground">Only administrators can manage users.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Users</h1>
          <p className="text-muted-foreground mt-1">
            Manage admin and member access to the dashboard
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button onClick={() => setShowInviteForm(true)}>
            <Mail className="w-4 h-4 mr-2" />
            Invite User
          </Button>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`flex items-center gap-2 p-4 rounded-lg ${
          message.type === "success" 
            ? "bg-green-50 text-green-700 border border-green-200" 
            : "bg-red-50 text-red-700 border border-red-200"
        }`}>
          {message.type === "success" ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          {message.text}
        </div>
      )}

      {/* Invite User Form */}
      {showInviteForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Invite New User
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Send an invite link to a new user. They will be able to sign up and join directly with the assigned role.
            </p>
            <form onSubmit={handleInviteUser} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Email Address *
                  </label>
                  <Input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="user@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Role *
                  </label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as "admin" | "member")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="member">Member - Can manage content</option>
                    <option value="admin">Admin - Full access</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={inviteLoading}>
                  {inviteLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Invite
                    </>
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowInviteForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">
            Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="invites">
            Pending Invites ({invites.filter(i => i.status === "pending" && !isExpired(i.expires_at)).length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          {/* Users List */}
          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="p-4 border-b bg-muted/30">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span className="font-medium">All Users</span>
              </div>
            </div>

            {loading ? (
              <div className="p-8 text-center text-muted-foreground">Loading users...</div>
            ) : users.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No users found</div>
            ) : (
              <div className="divide-y">
                {users.map((user) => (
                  <div key={user.id} className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {user.role === "admin" ? (
                        <Shield className="w-5 h-5 text-primary" />
                      ) : (
                        <User className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground truncate">
                          {user.full_name || "Unnamed User"}
                        </p>
                        {user.id === currentUserId && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-medium">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={user.role}
                        onChange={(e) => handleUpdateRole(user.id, e.target.value as "admin" | "member")}
                        disabled={user.id === currentUserId}
                        className="text-sm border rounded-lg px-3 py-2 bg-background disabled:opacity-50"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveUser(user.id, user.full_name || user.email)}
                        disabled={user.id === currentUserId}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="invites" className="mt-4">
          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="p-4 border-b bg-muted/30">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <span className="font-medium">Pending Invites</span>
              </div>
            </div>

            {invites.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No invites sent yet</div>
            ) : (
              <div className="divide-y">
                {invites.map((invite) => {
                  const expired = isExpired(invite.expires_at)
                  const isPending = invite.status === "pending" && !expired
                  
                  return (
                    <div key={invite.id} className="p-4 flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        invite.status === "accepted" ? "bg-green-100" :
                        expired ? "bg-red-100" :
                        "bg-yellow-100"
                      }`}>
                        {invite.status === "accepted" ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : expired ? (
                          <XCircle className="w-5 h-5 text-red-600" />
                        ) : (
                          <Clock className="w-5 h-5 text-yellow-600" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground truncate">
                            {invite.email}
                          </p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase ${
                            invite.status === "accepted" ? "bg-green-100 text-green-700" :
                            expired ? "bg-red-100 text-red-700" :
                            "bg-yellow-100 text-yellow-700"
                          }`}>
                            {expired ? "expired" : invite.status}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            invite.role === "admin" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                          }`}>
                            {invite.role}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Sent {new Date(invite.created_at).toLocaleDateString()} • 
                          Expires {new Date(invite.expires_at).toLocaleDateString()}
                        </p>
                      </div>

                      {isPending && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyInviteLink(invite.token)}
                          >
                            {copiedToken === invite.token ? (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 mr-1" />
                                Copy Link
                              </>
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleCancelInvite(invite.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Role Permissions Info */}
      <div className="bg-muted/50 border rounded-xl p-6">
        <h3 className="font-semibold text-foreground mb-4">Role Permissions</h3>
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-medium text-foreground">Admin</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 ml-7">
              <li>Full access to all features</li>
              <li>Manage homepage, pages, navigation</li>
              <li>Create, edit, delete news, posts, events</li>
              <li>Manage media library and settings</li>
              <li>Invite and manage users</li>
              <li>View activity logs</li>
            </ul>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <User className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">Member</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 ml-7">
              <li>Create, edit, delete news articles</li>
              <li>Create, edit, delete blog posts</li>
              <li>Create, edit, delete events</li>
              <li>Upload media files</li>
              <li>View dashboard statistics</li>
              <li>Cannot manage users or settings</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
