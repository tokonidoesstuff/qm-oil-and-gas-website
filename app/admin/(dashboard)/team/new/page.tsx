"use client"

import { useRouter } from "next/navigation"
import { TeamForm } from "@/components/admin/team-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NewTeamMemberPage() {
  const router = useRouter()

  const handleSave = () => {
    router.push("/admin/team")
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
          <h1 className="text-3xl font-bold">Add Team Member</h1>
        </div>
      </div>
      <TeamForm onSave={handleSave} />
    </div>
  )
}
