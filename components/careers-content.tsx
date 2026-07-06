"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  Heart, 
  TrendingUp, 
  Coffee,
  ChevronRight,
  Building2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface JobPosition {
  id: string
  title: string
  department: string | null
  location: string | null
  employment_type: string
  description: string | null
  salary_range: string | null
}

interface CareersPageContent {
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

interface CareersContentProps {
  pageContent: CareersPageContent | null
  jobs: JobPosition[]
}

const benefitIcons = [DollarSign, Heart, TrendingUp, Coffee]

export default function CareersContent({ pageContent, jobs }: CareersContentProps) {
  const content = pageContent || {
    hero_title: "Join Our Team",
    hero_subtitle: "Build your career with Q&M Oil and Gas",
    intro_text: "At Q&M Oil and Gas, we believe our people are our greatest asset.",
    culture_title: "Our Culture",
    culture_text: "We foster an inclusive environment where innovation thrives.",
    benefits_title: "Why Work With Us",
    benefit_1_title: "Competitive Salary",
    benefit_1_text: "We offer industry-leading compensation packages.",
    benefit_2_title: "Health Benefits",
    benefit_2_text: "Comprehensive medical, dental, and vision coverage.",
    benefit_3_title: "Growth Opportunities",
    benefit_3_text: "Clear career paths and professional development.",
    benefit_4_title: "Work-Life Balance",
    benefit_4_text: "Flexible schedules and generous time off.",
  }

  const benefits = [
    { title: content.benefit_1_title, text: content.benefit_1_text, icon: benefitIcons[0] },
    { title: content.benefit_2_title, text: content.benefit_2_text, icon: benefitIcons[1] },
    { title: content.benefit_3_title, text: content.benefit_3_text, icon: benefitIcons[2] },
    { title: content.benefit_4_title, text: content.benefit_4_text, icon: benefitIcons[3] },
  ]

  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-24 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              {content.hero_title}
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {content.hero_subtitle}
            </p>
            <p className="text-lg text-muted-foreground">
              {content.intro_text}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-foreground mb-4">
              {content.benefits_title}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <benefit.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground">{benefit.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Culture Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Users className="w-12 h-12 text-primary mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-foreground mb-4">
                {content.culture_title}
              </h2>
              <p className="text-lg text-muted-foreground">
                {content.culture_text}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-20 bg-background" id="positions">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Open Positions
            </h2>
            <p className="text-muted-foreground">
              {jobs.length > 0 
                ? `We have ${jobs.length} open position${jobs.length > 1 ? "s" : ""} available`
                : "No open positions at the moment. Check back soon!"}
            </p>
          </motion.div>

          {jobs.length > 0 && (
            <div className="max-w-3xl mx-auto space-y-4">
              {jobs.map((job, index) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Link href={`/careers/${job.id}`}>
                    <Card className="hover:shadow-lg transition-all hover:border-primary/50 cursor-pointer group">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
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
                              <span className="flex items-center gap-1">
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
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {jobs.length === 0 && (
            <div className="max-w-md mx-auto text-center">
              <Card className="p-8">
                <Briefcase className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  We don&apos;t have any open positions right now, but we&apos;re always looking for talented individuals.
                </p>
                <Button asChild className="mt-4">
                  <Link href="/contact">Contact Us</Link>
                </Button>
              </Card>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
