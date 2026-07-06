"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Briefcase,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Save,
  ExternalLink,
  Download,
  Linkedin,
  Globe,
  Building2,
  Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useActivityLog } from "@/hooks/use-activity-log"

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
  status: "open" | "closed" | "draft"
  published: boolean
  created_at: string
}

interface JobApplication {
  id: string
  job_id: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  resume_url: string | null
  cover_letter: string | null
  linkedin_url: string | null
  portfolio_url: string | null
  years_experience: number | null
  current_company: string | null
  current_title: string | null
  how_heard: string | null
  additional_info: string | null
  status: string
  created_at: string
  job_positions?: { title: string }
}

interface CareersPageContent {
  id: string
  hero_title: string
  hero_subtitle: string
  intro_text: string
  culture_title: string
  culture_text: string
  benefits_title: string
  benefit_1_title: string
  benefit_1_text: string
  benefit_2_title: string
  benefit_2_text: string
  benefit_3_title: string
  benefit_3_text: string
  benefit_4_title: string
  benefit_4_text: string
}

export default function CareersAdminPage() {
  const [activeTab, setActiveTab] = useState("positions")
  const [jobs, setJobs] = useState<JobPosition[]>([])
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [editingJob, setEditingJob] = useState<JobPosition | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null)
  const [pageContent, setPageContent] = useState<CareersPageContent | null>(null)
  const [savingContent, setSavingContent] = useState(false)
  
  const supabase = createClient()
  const { logActivity } = useActivityLog()

  // Form state for job position
  const [jobForm, setJobForm] = useState({
    title: "",
    department: "",
    location: "",
    employment_type: "full-time",
    description: "",
    requirements: "",
    benefits: "",
    salary_range: "",
    status: "draft" as "open" | "closed" | "draft",
    published: false,
  })

  const fetchJobs = async () => {
    const { data } = await supabase
      .from("job_positions")
      .select("*")
      .order("created_at", { ascending: false })
    
    if (data) setJobs(data)
  }

  const fetchApplications = async () => {
    const { data } = await supabase
      .from("job_applications")
      .select(`
        *,
        job_positions(title)
      `)
      .order("created_at", { ascending: false })
    
    if (data) setApplications(data)
  }

  const fetchPageContent = async () => {
    const { data } = await supabase
      .from("careers_page")
      .select("*")
      .single()
    
    if (data) setPageContent(data)
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([fetchJobs(), fetchApplications(), fetchPageContent()])
      setLoading(false)
    }
    loadData()
  }, [])

  const handleSavePageContent = async () => {
    if (!pageContent) return
    
    setSavingContent(true)
    const { error } = await supabase
      .from("careers_page")
      .upsert({
        id: pageContent.id,
        hero_title: pageContent.hero_title,
        hero_subtitle: pageContent.hero_subtitle,
        intro_text: pageContent.intro_text,
        culture_title: pageContent.culture_title,
        culture_text: pageContent.culture_text,
        benefits_title: pageContent.benefits_title,
        benefit_1_title: pageContent.benefit_1_title,
        benefit_1_text: pageContent.benefit_1_text,
        benefit_2_title: pageContent.benefit_2_title,
        benefit_2_text: pageContent.benefit_2_text,
        benefit_3_title: pageContent.benefit_3_title,
        benefit_3_text: pageContent.benefit_3_text,
        benefit_4_title: pageContent.benefit_4_title,
        benefit_4_text: pageContent.benefit_4_text,
        updated_at: new Date().toISOString(),
      })
    
    if (!error) {
      await logActivity({
        action: "update",
        entityType: "careers_page",
        entityTitle: "Careers Page Content",
      })
    }
    setSavingContent(false)
  }

  const resetForm = () => {
    setJobForm({
      title: "",
      department: "",
      location: "",
      employment_type: "full-time",
      description: "",
      requirements: "",
      benefits: "",
      salary_range: "",
      status: "draft",
      published: false,
    })
  }

  const handleCreateJob = () => {
    setIsCreating(true)
    setEditingJob(null)
    resetForm()
  }

  const handleEditJob = (job: JobPosition) => {
    setEditingJob(job)
    setIsCreating(false)
    setJobForm({
      title: job.title,
      department: job.department || "",
      location: job.location || "",
      employment_type: job.employment_type,
      description: job.description || "",
      requirements: job.requirements || "",
      benefits: job.benefits || "",
      salary_range: job.salary_range || "",
      status: job.status,
      published: job.published,
    })
  }

  const handleSaveJob = async () => {
    if (!jobForm.title) return
    
    setSaving(true)
    
    if (editingJob) {
      const { error } = await supabase
        .from("job_positions")
        .update({
          ...jobForm,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingJob.id)
      
      if (!error) {
        await logActivity({
          action: "update",
          entityType: "careers",
          entityId: editingJob.id,
          entityTitle: jobForm.title,
        })
        setEditingJob(null)
        fetchJobs()
      }
    } else {
      const { data, error } = await supabase
        .from("job_positions")
        .insert(jobForm)
        .select()
        .single()
      
      if (!error && data) {
        await logActivity({
          action: "create",
          entityType: "careers",
          entityId: data.id,
          entityTitle: jobForm.title,
        })
        setIsCreating(false)
        fetchJobs()
      }
    }
    
    setSaving(false)
    resetForm()
  }

  const handleDeleteJob = async (job: JobPosition) => {
    if (!confirm("Are you sure you want to delete this job position?")) return
    
    const { error } = await supabase
      .from("job_positions")
      .delete()
      .eq("id", job.id)
    
    if (!error) {
      await logActivity({
        action: "delete",
        entityType: "careers",
        entityId: job.id,
        entityTitle: job.title,
      })
      fetchJobs()
    }
  }

  const handleTogglePublish = async (job: JobPosition) => {
    const newPublished = !job.published
    const { error } = await supabase
      .from("job_positions")
      .update({ 
        published: newPublished,
        status: newPublished ? "open" : job.status,
      })
      .eq("id", job.id)
    
    if (!error) {
      await logActivity({
        action: newPublished ? "publish" : "unpublish",
        entityType: "careers",
        entityId: job.id,
        entityTitle: job.title,
      })
      fetchJobs()
    }
  }

  const handleUpdateApplicationStatus = async (appId: string, newStatus: string) => {
    const { error } = await supabase
      .from("job_applications")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", appId)
    
    if (!error) {
      await logActivity({
        action: "update",
        entityType: "job_applications",
        entityId: appId,
        details: { status: newStatus },
      })
      fetchApplications()
    }
  }

  const filteredJobs = jobs.filter((job) =>
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.department?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredApplications = applications.filter((app) =>
    `${app.first_name} ${app.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-green-100 text-green-700"
      case "closed": return "bg-red-100 text-red-700"
      case "draft": return "bg-gray-100 text-gray-700"
      case "new": return "bg-blue-100 text-blue-700"
      case "reviewing": return "bg-yellow-100 text-yellow-700"
      case "interviewed": return "bg-purple-100 text-purple-700"
      case "offered": return "bg-indigo-100 text-indigo-700"
      case "hired": return "bg-green-100 text-green-700"
      case "rejected": return "bg-red-100 text-red-700"
      default: return "bg-gray-100 text-gray-700"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Careers</h1>
          <p className="text-muted-foreground mt-1">
            Manage job positions and review applications
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              {jobs.filter(j => j.status === "open").length} Open
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {applications.filter(a => a.status === "new").length} New Apps
            </span>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="positions">Job Positions</TabsTrigger>
          <TabsTrigger value="applications">
            Applications
            {applications.filter(a => a.status === "new").length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                {applications.filter(a => a.status === "new").length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="page-content">Page Content</TabsTrigger>
        </TabsList>

        <TabsContent value="positions" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search positions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={handleCreateJob} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Position
            </Button>
          </div>

          {(isCreating || editingJob) && (
            <Card>
              <CardHeader>
                <CardTitle>{editingJob ? "Edit Position" : "New Position"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Job Title *</Label>
                    <Input
                      id="title"
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                      placeholder="e.g., Operations Manager"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      value={jobForm.department}
                      onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                      placeholder="e.g., Operations"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={jobForm.location}
                      onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                      placeholder="e.g., Lagos, Nigeria"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employment_type">Employment Type</Label>
                    <select
                      id="employment_type"
                      value={jobForm.employment_type}
                      onChange={(e) => setJobForm({ ...jobForm, employment_type: e.target.value })}
                      className="w-full h-10 rounded-md border border-input bg-background px-3"
                    >
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="salary_range">Salary Range</Label>
                    <Input
                      id="salary_range"
                      value={jobForm.salary_range}
                      onChange={(e) => setJobForm({ ...jobForm, salary_range: e.target.value })}
                      placeholder="e.g., Competitive / N500k - N800k"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value={jobForm.status}
                      onChange={(e) => setJobForm({ ...jobForm, status: e.target.value as "open" | "closed" | "draft" })}
                      className="w-full h-10 rounded-md border border-input bg-background px-3"
                    >
                      <option value="draft">Draft</option>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Job Description</Label>
                  <Textarea
                    id="description"
                    value={jobForm.description}
                    onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                    placeholder="Describe the role and responsibilities..."
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="requirements">Requirements</Label>
                  <Textarea
                    id="requirements"
                    value={jobForm.requirements}
                    onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                    placeholder="List the qualifications and requirements..."
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="benefits">Benefits</Label>
                  <Textarea
                    id="benefits"
                    value={jobForm.benefits}
                    onChange={(e) => setJobForm({ ...jobForm, benefits: e.target.value })}
                    placeholder="List the benefits offered..."
                    rows={3}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="published"
                    checked={jobForm.published}
                    onChange={(e) => setJobForm({ ...jobForm, published: e.target.checked })}
                    className="rounded"
                  />
                  <Label htmlFor="published">Publish immediately</Label>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveJob} disabled={saving || !jobForm.title}>
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Position
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false)
                      setEditingJob(null)
                      resetForm()
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-2">
            {filteredJobs.map((job) => (
              <Card key={job.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-foreground">{job.title}</h3>
                        <span className={cn("px-2 py-0.5 text-xs rounded-full font-medium", getStatusColor(job.status))}>
                          {job.status}
                        </span>
                        {!job.published && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-orange-100 text-orange-700">
                            Unpublished
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        {job.department && <span>{job.department}</span>}
                        {job.location && <span>{job.location}</span>}
                        <span className="capitalize">{job.employment_type.replace("-", " ")}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleTogglePublish(job)}
                        title={job.published ? "Unpublish" : "Publish"}
                      >
                        {job.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEditJob(job)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteJob(job)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredJobs.length === 0 && (
              <Card className="p-8 text-center">
                <Briefcase className="w-12 h-12 mx-auto text-muted-foreground/50" />
                <p className="text-muted-foreground mt-2">No job positions yet</p>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {selectedApplication ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Application Details</CardTitle>
                <Button variant="ghost" onClick={() => setSelectedApplication(null)}>
                  Back to List
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Info */}
                <div>
                  <h4 className="font-medium text-foreground mb-3">Contact Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-xs">Full Name</Label>
                      <p className="font-medium">{selectedApplication.first_name} {selectedApplication.last_name}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Email</Label>
                      <p className="font-medium">
                        <a href={`mailto:${selectedApplication.email}`} className="text-primary hover:underline">
                          {selectedApplication.email}
                        </a>
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Phone</Label>
                      <p className="font-medium">
                        {selectedApplication.phone ? (
                          <a href={`tel:${selectedApplication.phone}`} className="text-primary hover:underline">
                            {selectedApplication.phone}
                          </a>
                        ) : (
                          <span className="text-muted-foreground">Not provided</span>
                        )}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Applied For</Label>
                      <p className="font-medium">{selectedApplication.job_positions?.title || "Unknown"}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Applied On</Label>
                      <p className="font-medium flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(selectedApplication.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Professional Info */}
                {(selectedApplication.current_company || selectedApplication.current_title || selectedApplication.years_experience) && (
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Professional Background</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {selectedApplication.current_company && (
                        <div>
                          <Label className="text-muted-foreground text-xs">Current Company</Label>
                          <p className="font-medium flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {selectedApplication.current_company}
                          </p>
                        </div>
                      )}
                      {selectedApplication.current_title && (
                        <div>
                          <Label className="text-muted-foreground text-xs">Current Title</Label>
                          <p className="font-medium">{selectedApplication.current_title}</p>
                        </div>
                      )}
                      {selectedApplication.years_experience !== null && (
                        <div>
                          <Label className="text-muted-foreground text-xs">Years of Experience</Label>
                          <p className="font-medium">{selectedApplication.years_experience} years</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Links */}
                {(selectedApplication.linkedin_url || selectedApplication.portfolio_url) && (
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Links</h4>
                    <div className="flex flex-wrap gap-3">
                      {selectedApplication.linkedin_url && (
                        <a
                          href={selectedApplication.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors text-sm"
                        >
                          <Linkedin className="w-4 h-4" />
                          LinkedIn Profile
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {selectedApplication.portfolio_url && (
                        <a
                          href={selectedApplication.portfolio_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-md hover:bg-purple-100 transition-colors text-sm"
                        >
                          <Globe className="w-4 h-4" />
                          Portfolio
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Resume */}
                <div>
                  <h4 className="font-medium text-foreground mb-3">Resume</h4>
                  {selectedApplication.resume_url ? (
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={selectedApplication.resume_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View Resume
                      </a>
                      <a
                        href={selectedApplication.resume_url}
                        download
                        className="inline-flex items-center gap-2 px-4 py-2 border border-input bg-background rounded-md hover:bg-muted transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </a>
                    </div>
                  ) : (
                    <p className="text-muted-foreground italic">No resume uploaded</p>
                  )}
                </div>

                {/* Cover Letter */}
                {selectedApplication.cover_letter && (
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Cover Letter</h4>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="whitespace-pre-wrap text-sm">{selectedApplication.cover_letter}</p>
                    </div>
                  </div>
                )}

                {/* How they heard */}
                {selectedApplication.how_heard && (
                  <div>
                    <h4 className="font-medium text-foreground mb-3">How They Heard About Us</h4>
                    <p className="text-sm">{selectedApplication.how_heard}</p>
                  </div>
                )}

                {/* Additional Info */}
                {selectedApplication.additional_info && (
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Additional Information</h4>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="whitespace-pre-wrap text-sm">{selectedApplication.additional_info}</p>
                    </div>
                  </div>
                )}

                {/* Status */}
                <div className="pt-4 border-t">
                  <h4 className="font-medium text-foreground mb-3">Application Status</h4>
                  <select
                    value={selectedApplication.status}
                    onChange={(e) => {
                      handleUpdateApplicationStatus(selectedApplication.id, e.target.value)
                      setSelectedApplication({ ...selectedApplication, status: e.target.value })
                    }}
                    className="w-full max-w-xs h-10 rounded-md border border-input bg-background px-3"
                  >
                    <option value="new">New</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="interviewed">Interviewed</option>
                    <option value="offered">Offered</option>
                    <option value="hired">Hired</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredApplications.map((app) => (
                <Card
                  key={app.id}
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setSelectedApplication(app)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">
                            {app.first_name} {app.last_name}
                          </h3>
                          <span className={cn("px-2 py-0.5 text-xs rounded-full font-medium", getStatusColor(app.status))}>
                            {app.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {app.email} • Applied for: {app.job_positions?.title || "Unknown"}
                        </p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(app.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredApplications.length === 0 && (
                <Card className="p-8 text-center">
                  <Users className="w-12 h-12 mx-auto text-muted-foreground/50" />
                  <p className="text-muted-foreground mt-2">No applications yet</p>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        {/* Page Content Tab */}
        <TabsContent value="page-content" className="space-y-6">
          {pageContent ? (
            <>
              {/* Hero Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Hero Section</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Hero Title</Label>
                    <Input
                      value={pageContent.hero_title}
                      onChange={(e) => setPageContent({ ...pageContent, hero_title: e.target.value })}
                      placeholder="Join Our Team"
                    />
                  </div>
                  <div>
                    <Label>Hero Subtitle</Label>
                    <Input
                      value={pageContent.hero_subtitle}
                      onChange={(e) => setPageContent({ ...pageContent, hero_subtitle: e.target.value })}
                      placeholder="Build your career with us"
                    />
                  </div>
                  <div>
                    <Label>Introduction Text</Label>
                    <Textarea
                      value={pageContent.intro_text}
                      onChange={(e) => setPageContent({ ...pageContent, intro_text: e.target.value })}
                      placeholder="Why work with us..."
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Culture Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Culture Section</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Culture Title</Label>
                    <Input
                      value={pageContent.culture_title}
                      onChange={(e) => setPageContent({ ...pageContent, culture_title: e.target.value })}
                      placeholder="Our Culture"
                    />
                  </div>
                  <div>
                    <Label>Culture Text</Label>
                    <Textarea
                      value={pageContent.culture_text}
                      onChange={(e) => setPageContent({ ...pageContent, culture_text: e.target.value })}
                      placeholder="Describe company culture..."
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Benefits Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Benefits Section</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Benefits Section Title</Label>
                    <Input
                      value={pageContent.benefits_title}
                      onChange={(e) => setPageContent({ ...pageContent, benefits_title: e.target.value })}
                      placeholder="Why Work With Us"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Benefit 1 */}
                    <div className="space-y-2 p-4 border rounded-lg">
                      <Label>Benefit 1 Title</Label>
                      <Input
                        value={pageContent.benefit_1_title}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_1_title: e.target.value })}
                        placeholder="Competitive Salary"
                      />
                      <Label>Benefit 1 Description</Label>
                      <Textarea
                        value={pageContent.benefit_1_text}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_1_text: e.target.value })}
                        placeholder="Description..."
                        rows={2}
                      />
                    </div>

                    {/* Benefit 2 */}
                    <div className="space-y-2 p-4 border rounded-lg">
                      <Label>Benefit 2 Title</Label>
                      <Input
                        value={pageContent.benefit_2_title}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_2_title: e.target.value })}
                        placeholder="Health Benefits"
                      />
                      <Label>Benefit 2 Description</Label>
                      <Textarea
                        value={pageContent.benefit_2_text}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_2_text: e.target.value })}
                        placeholder="Description..."
                        rows={2}
                      />
                    </div>

                    {/* Benefit 3 */}
                    <div className="space-y-2 p-4 border rounded-lg">
                      <Label>Benefit 3 Title</Label>
                      <Input
                        value={pageContent.benefit_3_title}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_3_title: e.target.value })}
                        placeholder="Growth Opportunities"
                      />
                      <Label>Benefit 3 Description</Label>
                      <Textarea
                        value={pageContent.benefit_3_text}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_3_text: e.target.value })}
                        placeholder="Description..."
                        rows={2}
                      />
                    </div>

                    {/* Benefit 4 */}
                    <div className="space-y-2 p-4 border rounded-lg">
                      <Label>Benefit 4 Title</Label>
                      <Input
                        value={pageContent.benefit_4_title}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_4_title: e.target.value })}
                        placeholder="Work-Life Balance"
                      />
                      <Label>Benefit 4 Description</Label>
                      <Textarea
                        value={pageContent.benefit_4_text}
                        onChange={(e) => setPageContent({ ...pageContent, benefit_4_text: e.target.value })}
                        placeholder="Description..."
                        rows={2}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Save Button */}
              <div className="flex justify-end">
                <Button onClick={handleSavePageContent} disabled={savingContent} className="gap-2">
                  {savingContent ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="w-4 h-4" /> Save Changes</>
                  )}
                </Button>
              </div>
            </>
          ) : (
            <Card className="p-8 text-center">
              <Loader2 className="w-8 h-8 mx-auto animate-spin text-muted-foreground" />
              <p className="text-muted-foreground mt-2">Loading page content...</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
