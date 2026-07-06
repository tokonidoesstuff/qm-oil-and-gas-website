"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Newspaper,
  FileText,
  Calendar,
  LogOut,
  Menu,
  X,
  ChevronRight,
  User,
  Users,
  Settings,
  Home,
  Link2,
  Image as ImageIcon,
  FilePlus,
  Activity,
  Briefcase,
  BarChart3,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface AdminSidebarProps {
  user: {
    id: string
    email: string
    full_name: string | null
    role: "admin" | "member"
  }
}

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { name: "Homepage", href: "/admin/homepage", icon: Home },
  { name: "Homepage Sections", href: "/admin/homepage-sections", icon: FileText },
  { name: "Image Management", href: "/admin/image-management", icon: ImageIcon },
  { name: "Navigation", href: "/admin/navigation", icon: Link2 },
  { name: "Team", href: "/admin/team", icon: Users },
  { name: "Team Settings", href: "/admin/team-settings", icon: Settings },
  { name: "Careers", href: "/admin/careers", icon: Briefcase },
  { name: "Media", href: "/admin/media", icon: ImageIcon },
  { name: "Quotes", href: "/admin/quotes", icon: FileText },
  { name: "Users", href: "/admin/users", icon: Users, adminOnly: true },
  { name: "Activity Log", href: "/admin/activity", icon: Activity, adminOnly: true },
  { name: "Settings", href: "/admin/settings", icon: Settings },
]

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/admin/login")
    router.refresh()
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b">
        <Link href="/admin" className="flex items-center gap-2">
          <Image
            src="/images/logo.png"
            alt="Q&M Oil and Gas"
            width={140}
            height={50}
            className="h-10 w-auto"
          />
        </Link>
        <span className="text-xs text-muted-foreground mt-1 block">Admin Portal</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navigation
          .filter((item) => !("adminOnly" in item) || (item.adminOnly && user.role === "admin"))
          .map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== "/admin" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
              {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="p-4 border-t">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-foreground truncate">
                {user.full_name || "User"}
              </p>
              <span className={cn(
                "text-[10px] px-1.5 py-0.5 rounded font-medium uppercase",
                user.role === "admin" 
                  ? "bg-primary/10 text-primary" 
                  : "bg-muted text-muted-foreground"
              )}>
                {user.role}
              </span>
            </div>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-background border-b px-4 py-3 flex items-center justify-between">
        <Link href="/admin" className="flex items-center">
          <Image
            src="/images/logo.png"
            alt="Q&M Oil and Gas"
            width={120}
            height={40}
            className="h-8 w-auto"
          />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30">
          <div 
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-14 left-0 bottom-0 w-72 bg-background border-r">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-1 bg-background border-r">
          <SidebarContent />
        </div>
      </div>

      {/* Mobile top padding */}
      <div className="lg:hidden h-14" />
    </>
  )
}
