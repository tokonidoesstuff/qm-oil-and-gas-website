import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      event_type,
      session_id, 
      visitor_id, 
      page_path, 
      page_title,
      referrer,
      duration,
      device_type,
      browser,
      os
    } = body

    const supabase = await createClient()

    if (event_type === "pageview") {
      // Record page view
      await supabase.from("page_views").insert({
        session_id,
        visitor_id,
        page_path,
        page_title,
        referrer,
        device_type,
        browser,
        os,
      })

      // Check if session exists
      const { data: existingSession } = await supabase
        .from("visitor_sessions")
        .select("id, page_count")
        .eq("session_id", session_id)
        .single()

      if (existingSession) {
        // Update existing session
        await supabase
          .from("visitor_sessions")
          .update({
            page_count: existingSession.page_count + 1,
            exit_page: page_path,
            is_bounce: false,
          })
          .eq("session_id", session_id)
      } else {
        // Create new session
        await supabase.from("visitor_sessions").insert({
          session_id,
          visitor_id,
          entry_page: page_path,
          exit_page: page_path,
          referrer,
          device_type,
          browser,
          os,
        })
      }
    } else if (event_type === "duration") {
      // Update duration for page view and session
      if (duration && duration > 0) {
        await supabase
          .from("page_views")
          .update({ duration })
          .eq("session_id", session_id)
          .eq("page_path", page_path)
          .order("created_at", { ascending: false })
          .limit(1)

        // Update session total duration
        await supabase
          .from("visitor_sessions")
          .update({ 
            total_duration: duration,
            ended_at: new Date().toISOString()
          })
          .eq("session_id", session_id)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Analytics tracking error:", error)
    return NextResponse.json({ error: "Tracking failed" }, { status: 500 })
  }
}
