import { Resend } from "resend"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface QuoteRequest {
  companyName: string
  address: string
  quantity: string | number
  contact: string
  email: string
}

export async function POST(request: NextRequest) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const body = (await request.json()) as QuoteRequest

    // Validate required fields
    if (!body.companyName || !body.address || !body.quantity || !body.contact || !body.email) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      )
    }

    // Get Supabase client and fetch quote email from settings
    const supabase = await createClient()
    const { data: quoteEmailSetting } = await supabase
      .from("app_settings")
      .select("setting_value")
      .eq("setting_key", "quote_email")
      .single()

    const quoteEmail = quoteEmailSetting?.setting_value || "qmoilandgas@gmail.com"

    // Save quote request to database
    const { error: dbError } = await supabase
      .from("quote_requests")
      .insert({
        company_name: body.companyName,
        address: body.address,
        quantity: parseInt(String(body.quantity)),
        contact: body.contact,
        email: body.email,
        status: "new",
      })

    if (dbError) {
      console.error("Database error:", dbError)
      return NextResponse.json(
        { error: "Failed to save quote request" },
        { status: 500 }
      )
    }

    // Send email notification to company (non-critical - proceed even if it fails)
    try {
      if (process.env.RESEND_API_KEY) {
        await resend.emails.send({
          from: "quotes@qmoilandgas.com",
          to: quoteEmail,
          replyTo: body.email,
          subject: `New Quote Request from ${body.companyName}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <h2 style="color: #1f2937; margin-top: 0;">New Quote Request</h2>
                <p style="color: #6b7280; margin: 0;">You have received a new quote request. Here are the details:</p>
              </div>

              <div style="background-color: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                <div style="margin-bottom: 15px;">
                  <label style="display: block; font-weight: 600; color: #374151; margin-bottom: 5px;">Company Name</label>
                  <p style="margin: 0; color: #1f2937;">${body.companyName}</p>
                </div>

                <div style="margin-bottom: 15px;">
                  <label style="display: block; font-weight: 600; color: #374151; margin-bottom: 5px;">Address</label>
                  <p style="margin: 0; color: #1f2937;">${body.address}</p>
                </div>

                <div style="margin-bottom: 15px;">
                  <label style="display: block; font-weight: 600; color: #374151; margin-bottom: 5px;">Quantity (Litres)</label>
                  <p style="margin: 0; color: #1f2937;">${Number(body.quantity).toLocaleString()} L</p>
                </div>

                <div style="margin-bottom: 15px;">
                  <label style="display: block; font-weight: 600; color: #374151; margin-bottom: 5px;">Phone Number</label>
                  <p style="margin: 0; color: #1f2937;">${body.contact}</p>
                </div>

                <div>
                  <label style="display: block; font-weight: 600; color: #374151; margin-bottom: 5px;">Email Address</label>
                  <p style="margin: 0; color: #1f2937;">${body.email}</p>
                </div>
              </div>

              <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6;">
                <p style="margin: 0; color: #1f2937; font-size: 14px;">
                  <strong>Timestamp:</strong> ${new Date().toLocaleString()}
                </p>
              </div>
            </div>
          `,
        })
      }
    } catch (emailErr) {
      console.error("Email notification error:", emailErr)
      // Continue - quote was saved to database successfully
    }

    // Send confirmation email to customer (non-critical)
    try {
      if (process.env.RESEND_API_KEY) {
        await resend.emails.send({
          from: "quotes@qmoilandgas.com",
          to: body.email,
          subject: "Quote Request Received - Q&M Oil and Gas",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <h2 style="color: #1f2937; margin-top: 0;">Quote Request Received</h2>
                <p style="color: #6b7280; margin: 0;">Thank you for choosing Q&M Oil and Gas. We have received your quote request.</p>
              </div>

              <div style="background-color: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                <p style="color: #1f2937; margin-bottom: 10px;">Dear ${body.companyName},</p>
                
                <p style="color: #1f2937; margin-bottom: 10px;">We have received your quote request for <strong>${Number(body.quantity).toLocaleString()} litres</strong> and will process it shortly.</p>
                
                <p style="color: #1f2937; margin-bottom: 10px;">Our team will review your request and contact you at <strong>${body.contact}</strong> or <strong>${body.email}</strong> within 24 hours with a competitive quote.</p>

                <p style="color: #1f2937;">If you have any urgent inquiries, feel free to reach out to us directly.</p>
              </div>

              <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px;">
                <p style="margin: 0; color: #1f2937; font-weight: 600;">Q&M Oil and Gas</p>
                <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">
                  Your trusted petroleum partner
                </p>
              </div>
            </div>
          `,
        })
      }
    } catch (confirmErr) {
      console.error("Confirmation email error:", confirmErr)
      // Continue - quote was saved successfully
    }

    return NextResponse.json(
      { success: true, message: "Quote request submitted successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Quote API error:", error)
    return NextResponse.json(
      { error: "Failed to process quote request" },
      { status: 500 }
    )
  }
}
