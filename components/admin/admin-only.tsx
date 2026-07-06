"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Shield } from "lucide-react"

interface AdminOnlyProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export default function AdminOnly({ children, fallback }: AdminOnlyProps) {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const supabase = createClient()

  useEffect(() => {
    checkAdmin()
  }, [])

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase
        .from("admin_users")
        .select("role")
        .eq("id", user.id)
        .single()
      setIsAdmin(data?.role === "admin")
    } else {
      setIsAdmin(false)
    }
  }

  if (isAdmin === null) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!isAdmin) {
    return fallback || (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Admin Access Required</h2>
          <p className="text-muted-foreground">Only administrators can access this section.</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
