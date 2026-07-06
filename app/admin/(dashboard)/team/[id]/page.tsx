"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { TeamForm } from "@/components/admin/team-form"
import { Button } from "@/components/ui/button"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface TeamMember {
  id: string
  name: string
  title: string
  bio: string
  image_url: string
  display_order: number
}

export default function EditTeamMemberPage() {
  const [teamMember, setTeamMember] = useState<TeamMember | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const params = useParams()
  const memberId = params.id as string
  const supabase = createClient()

  useEffect(() => {
    if (!memberId) return

    const fetchTeamMember = async () => {
      const { data, error } = await supabase
        .from("team_members")
        .select("*")
        .eq("id", memberId)
        .single()

      if (error) {
        console.error("Error fetching team member:", error)
        router.push("/admin/team")
        return
      }

      if (data) setTeamMember(data)
      setLoading(false)
    }

    fetchTeamMember()
  }, [memberId, router, supabase])

  const handleSave = () => {
    router.push("/admin/team")
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!teamMember) {
    return (
      <div className="space-y-6">
        <p className="text-muted-foreground">Team member not found</p>
        <Link href="/admin/team">
          <Button>Back to Team</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/team">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Edit Team Member</h1>
        </div>
      </div>
      <TeamForm teamMember={teamMember} onSave={handleSave} />
    </div>
  )
}
