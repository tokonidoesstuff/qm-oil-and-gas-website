import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Check if admin
    const { data: adminUser } = await supabase
      .from("admin_users")
      .select("id")
      .eq("id", user.id)
      .single()

    if (!adminUser) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      )
    }

    const { title, description } = await request.json()

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required" },
        { status: 400 }
      )
    }

    // Get existing content or create if doesn't exist
    const { data: existing } = await supabase
      .from("team_page_content")
      .select("id")
      .single()

    if (existing) {
      // Update existing
      await supabase
        .from("team_page_content")
        .update({
          title,
          description,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
    } else {
      // Insert new
      await supabase
        .from("team_page_content")
        .insert({
          title,
          description,
        })
    }

    return NextResponse.json(
      { success: true, message: "Team page content updated successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Team page API error:", error)
    return NextResponse.json(
      { error: "Failed to update team page content" },
      { status: 500 }
    )
  }
}
