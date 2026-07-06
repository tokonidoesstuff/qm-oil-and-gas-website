import { put, del } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    // Check if user is admin
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      console.error("Upload auth error:", authError)
      return NextResponse.json({ error: "Unauthorized - Please log in" }, { status: 401 })
    }

    const { data: adminUser, error: adminError } = await supabase
      .from("admin_users")
      .select("id")
      .eq("id", user.id)
      .single()

    if (adminError || !adminUser) {
      console.error("Admin check error:", adminError)
      return NextResponse.json({ error: "Unauthorized - Admin access required" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Sanitize filename
    const sanitizedName = file.name
      .replace(/[^a-zA-Z0-9.-]/g, "_")
      .substring(0, 100)

    // Upload to Vercel Blob
    const blob = await put(`uploads/${Date.now()}-${sanitizedName}`, file, {
      access: "private",
    })

    // Save to media library (optional - don't fail if this fails)
    try {
      await supabase
        .from("media_library")
        .insert({
          file_name: file.name,
          file_url: `/api/file?pathname=${encodeURIComponent(blob.pathname)}`,
          file_type: file.type,
          file_size: file.size,
          uploaded_by: user.id,
        })
    } catch (dbError) {
      console.error("Media library insert error:", dbError)
      // Continue anyway - the file was uploaded successfully
    }

    return NextResponse.json({ 
      url: `/api/file?pathname=${encodeURIComponent(blob.pathname)}`,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { url, id } = await request.json()

    if (url) {
      await del(url)
    }

    if (id) {
      await supabase.from("media_library").delete().eq("id", id)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: "Delete failed" }, { status: 500 })
  }
}
