import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: teamMembers = [] } = await supabase
      .from("team_members")
      .select("*")
      .order("display_order", { ascending: true })

    return NextResponse.json(teamMembers, { status: 200 })
  } catch (error) {
    console.error("Team members API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch team members" },
      { status: 500 }
    )
  }
}
