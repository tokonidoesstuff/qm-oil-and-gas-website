"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Building2,
  ArrowLeft,
  CheckCircle,
  Upload,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

interface JobPosition {
  id: string
  title: string
  department: string | null
  location: string | null
  employment_type: string
  description: string | null
  requirements: string | null
  benefits: string | null
  salary_range: string | null
}

interface JobDetailContentProps {
  job: JobPosition
}

export default function JobDetailContent({ job }: JobDetailContentProps) {
  const [isApplying, setIsApplying] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeError, setResumeError] = useState("")
  const [uploadingResume, setUploadingResume] = useState(false)
  const [uploadedResumeUrl, setUploadedResumeUrl] = useState<string | null>(null)
  
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    cover_letter: "",
    linkedin_url: "",
    portfolio_url: "",
    years_experience: "",
    current_company: "",
    current_title: "",
    how_heard: "",
    additional_info: "",
  })

  const supabase = createClient()

  const handleResumeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    setResumeError("")
    
    if (!file) {
      setResumeFile(null)
      setUploadedResumeUrl(null)
      return
    }

    // Validate file type by extension (more reliable than MIME type)
    const fileName = file.name.toLowerCase()
    const allowedExtensions = ['.pdf', '.doc', '.docx']
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext))
    
    if (!hasValidExtension) {
      setResumeError("Please upload a PDF, DOC, or DOCX file")
      return
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setResumeError("File size must be less than 10MB")
      return
    }

    setResumeFile(file)
    setUploadingResume(true)

    // Upload immediately
    try {
      const formData = new FormData()
      formData.append("file", file)

      const uploadRes = await fetch("/api/apply/upload", {
        method: "POST",
        body: formData,
      })

      if (uploadRes.ok) {
        const uploadData = await uploadRes.json()
        setUploadedResumeUrl(uploadData.url)
      } else {
        const errorData = await uploadRes.json()
        setResumeError(errorData.error || "Upload failed")
        setResumeFile(null)
      }
    } catch (err) {
      setResumeError("Failed to upload resume. Please try again.")
      setResumeFile(null)
    } finally {
      setUploadingResume(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    // Validate resume is uploaded
    if (!uploadedResumeUrl) {
      setResumeError("Please upload your resume")
      return
    }

    setLoading(true)

    try {
      // Submit application
      const { error: submitError } = await supabase
        .from("job_applications")
        .insert({
          job_id: job.id,
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          phone: form.phone || null,
          resume_url: uploadedResumeUrl,
          cover_letter: form.cover_letter || null,
          linkedin_url: form.linkedin_url || null,
          portfolio_url: form.portfolio_url || null,
          years_experience: form.years_experience ? parseInt(form.years_experience) : null,
          current_company: form.current_company || null,
          current_title: form.current_title || null,
          how_heard: form.how_heard || null,
          additional_info: form.additional_info || null,
        })

      if (submitError) throw submitError

      setSubmitted(true)
    } catch (err) {
      setError("Failed to submit application. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg mx-auto text-center"
          >
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-4">
              Application Submitted!
            </h2>
            <p className="text-muted-foreground mb-8">
              Thank you for applying for the {job.title} position. We&apos;ll review your application and get back to you soon.
            </p>
            <Button asChild>
              <Link href="/careers">Back to Careers</Link>
            </Button>
          </motion.div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <Link
          href="/careers"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all positions
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Job Details */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {job.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-6">
                {job.department && (
                  <span className="flex items-center gap-1">
                    <Building2 className="w-4 h-4" />
                    {job.department}
                  </span>
                )}
                {job.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {job.location}
                  </span>
                )}
                <span className="flex items-center gap-1 capitalize">
                  <Clock className="w-4 h-4" />
                  {job.employment_type.replace("-", " ")}
                </span>
                {job.salary_range && (
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    {job.salary_range}
                  </span>
                )}
              </div>

              {!isApplying && (
                <Button size="lg" onClick={() => setIsApplying(true)}>
                  Apply for this Position
                </Button>
              )}
            </motion.div>

            {job.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                    {job.description}
                  </div>
                </CardContent>
              </Card>
            )}

            {job.requirements && (
              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                    {job.requirements}
                  </div>
                </CardContent>
              </Card>
            )}

            {job.benefits && (
              <Card>
                <CardHeader>
                  <CardTitle>Benefits</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                    {job.benefits}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Application Form */}
          <div className="lg:col-span-1">
            {isApplying ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="sticky top-24">
                  <CardHeader>
                    <CardTitle>Apply Now</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="first_name">First Name *</Label>
                          <Input
                            id="first_name"
                            required
                            value={form.first_name}
                            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="last_name">Last Name *</Label>
                          <Input
                            id="last_name"
                            required
                            value={form.last_name}
                            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="resume">Resume *</Label>
                        <div className="space-y-2">
                          <Input
                            id="resume"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleResumeChange}
                            disabled={uploadingResume}
                            className="file:mr-4 file:py-1 file:px-4 file:rounded file:border-0 file:text-sm file:bg-primary file:text-primary-foreground"
                          />
                          {uploadingResume && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Uploading...
                            </div>
                          )}
                          {uploadedResumeUrl && !uploadingResume && (
                            <div className="flex items-center gap-2 text-sm text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              Resume uploaded successfully
                            </div>
                          )}
                          {resumeError && (
                            <p className="text-sm text-destructive">{resumeError}</p>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">PDF, DOC, or DOCX (Max 10MB)</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="linkedin_url">LinkedIn Profile</Label>
                        <Input
                          id="linkedin_url"
                          type="url"
                          placeholder="https://linkedin.com/in/..."
                          value={form.linkedin_url}
                          onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="current_company">Current Company</Label>
                          <Input
                            id="current_company"
                            value={form.current_company}
                            onChange={(e) => setForm({ ...form, current_company: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="years_experience">Years Exp.</Label>
                          <Input
                            id="years_experience"
                            type="number"
                            min="0"
                            value={form.years_experience}
                            onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="cover_letter">Cover Letter</Label>
                        <Textarea
                          id="cover_letter"
                          rows={4}
                          placeholder="Tell us why you're interested in this role..."
                          value={form.cover_letter}
                          onChange={(e) => setForm({ ...form, cover_letter: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="how_heard">How did you hear about us?</Label>
                        <Input
                          id="how_heard"
                          value={form.how_heard}
                          onChange={(e) => setForm({ ...form, how_heard: e.target.value })}
                        />
                      </div>

                      {error && (
                        <p className="text-sm text-destructive">{error}</p>
                      )}

                      <div className="flex gap-2">
                        <Button type="submit" disabled={loading} className="flex-1">
                          {loading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              Submitting...
                            </>
                          ) : (
                            "Submit Application"
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsApplying(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card className="sticky top-24">
                <CardContent className="p-6 text-center">
                  <h3 className="font-semibold text-foreground mb-2">
                    Interested in this role?
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Submit your application and join our team.
                  </p>
                  <Button onClick={() => setIsApplying(true)} className="w-full">
                    Apply Now
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
