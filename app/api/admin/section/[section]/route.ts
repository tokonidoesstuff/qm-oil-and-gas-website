import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

const sectionTableMap: Record<string, string> = {
  hero: "homepage_hero",
  about: "homepage_about",
  services: "homepage_services",
  stats: "homepage_stats_content",
  contact: "homepage_contact",
  markets: "homepage_markets",
}

export async function POST(
  request: NextRequest,
  { params }: { params: { section: string } }
) {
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

    const tableName = sectionTableMap[params.section]
    if (!tableName) {
      return NextResponse.json(
        { error: "Invalid section" },
        { status: 400 }
      )
    }

    const body = await request.json()

    // For sections that don't exist yet, insert; otherwise update
    const { data: existing } = await supabase
      .from(tableName)
      .select("id")
      .single()

    if (existing) {
      const { error: updateError } = await supabase
        .from(tableName)
        .update({
          ...body,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)

      if (updateError) throw updateError
    } else {
      const { error: insertError } = await supabase
        .from(tableName)
        .insert([body])

      if (insertError) throw insertError
    }

    return NextResponse.json(
      { success: true, message: "Section updated successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Section API error:", error)
    return NextResponse.json(
      { error: "Failed to update section" },
      { status: 500 }
    )
  }
}
