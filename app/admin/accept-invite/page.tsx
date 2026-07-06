"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle, XCircle, Mail } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

function AcceptInviteContent() {
  const [loading, setLoading] = useState(true)
  const [invite, setInvite] = useState<{
    email: string
    role: string
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<"loading" | "signup" | "success" | "error">("loading")
  
  const [fullName, setFullName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [signupLoading, setSignupLoading] = useState(false)
  const [signupError, setSignupError] = useState("")
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  
  const supabase = createClient()

  useEffect(() => {
    if (!token) {
      setError("Invalid invite link")
      setStep("error")
      setLoading(false)
      return
    }

    // Check if invite is valid
    const checkInvite = async () => {
      const { data, error } = await supabase
        .from("admin_invites")
        .select("email, role, status, expires_at")
        .eq("token", token)
        .single()

      if (error || !data) {
        setError("Invite not found or has been cancelled")
        setStep("error")
      } else if (data.status === "accepted") {
        setError("This invite has already been used")
        setStep("error")
      } else if (new Date(data.expires_at) < new Date()) {
        setError("This invite has expired")
        setStep("error")
      } else {
        setInvite({ email: data.email, role: data.role })
        setStep("signup")
      }
      
      setLoading(false)
    }

    checkInvite()
  }, [token, supabase])

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setSignupError("")

    if (password !== confirmPassword) {
      setSignupError("Passwords do not match")
      return
    }

    if (password.length < 8) {
      setSignupError("Password must be at least 8 characters")
      return
    }

    setSignupLoading(true)

    try {
      // Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: invite!.email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      })

      if (authError) throw authError

      if (authData.user) {
        // Accept the invite
        const { data: acceptData, error: acceptError } = await supabase.rpc("accept_invite", {
          p_token: token,
          p_user_id: authData.user.id,
          p_full_name: fullName,
        })

        if (acceptError) throw acceptError

        if (acceptData && !acceptData.success) {
          throw new Error(acceptData.error)
        }

        setStep("success")
        
        // Redirect to admin after 2 seconds
        setTimeout(() => {
          router.push("/admin")
        }, 2000)
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setSignupError(err.message)
      } else {
        setSignupError("Failed to create account. Please try again.")
      }
    } finally {
      setSignupLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link href="/" className="inline-block mb-4">
            <Image
              src="/images/logo.png"
              alt="Q&M Oil and Gas"
              width={160}
              height={60}
              className="h-12 w-auto mx-auto"
            />
          </Link>
          
          {step === "error" && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <CardTitle className="text-red-600">Invalid Invite</CardTitle>
              <CardDescription>{error}</CardDescription>
            </>
          )}
          
          {step === "signup" && (
            <>
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <CardTitle>You&apos;re Invited!</CardTitle>
              <CardDescription>
                You&apos;ve been invited to join Q&M Oil and Gas as a <strong>{invite?.role}</strong>. 
                Create your account to get started.
              </CardDescription>
            </>
          )}
          
          {step === "success" && (
            <>
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-green-600">Welcome!</CardTitle>
              <CardDescription>
                Your account has been created. Redirecting to the admin dashboard...
              </CardDescription>
            </>
          )}
        </CardHeader>

        {step === "signup" && (
          <CardContent>
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={invite?.email || ""}
                  disabled
                  className="bg-muted"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  required
                  minLength={8}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  required
                />
              </div>

              {signupError && (
                <p className="text-sm text-destructive">{signupError}</p>
              )}

              <Button type="submit" className="w-full" disabled={signupLoading}>
                {signupLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account & Join"
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link href="/admin/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        )}

        {step === "error" && (
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/login">Go to Login</Link>
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  )
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <AcceptInviteContent />
    </Suspense>
  )
}
