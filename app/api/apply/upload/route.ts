import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"

// Public upload endpoint for job application resumes
// Does NOT require authentication

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Get file extension
    const fileName = file.name || "resume"
    const ext = fileName.split(".").pop()?.toLowerCase() || ""
    
    // Validate file type by extension only (more reliable than MIME type)
    const allowedExtensions = ["pdf", "doc", "docx"]
    
    if (!allowedExtensions.includes(ext)) {
      return NextResponse.json(
        { error: "Invalid file type. Please upload a PDF, DOC, or DOCX file." },
        { status: 400 }
      )
    }

    // Limit file size to 10MB
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size exceeds 10MB limit" },
        { status: 400 }
      )
    }

    // Sanitize filename - remove special characters and spaces
    const sanitizedName = fileName
      .replace(/[^a-zA-Z0-9.-]/g, "_")
      .substring(0, 100)

    // Upload to Vercel Blob with a resumes prefix
    const blob = await put(`resumes/${Date.now()}-${sanitizedName}`, file, {
      access: "private",
    })

    return NextResponse.json({ 
      url: `/api/file?pathname=${encodeURIComponent(blob.pathname)}`,
      filename: fileName,
    })
  } catch (error) {
    console.error("Resume upload error:", error)
    return NextResponse.json(
      { error: "Upload failed. Please try again." }, 
      { status: 500 }
    )
  }
}
