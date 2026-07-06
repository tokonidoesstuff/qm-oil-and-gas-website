"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { Target, Eye, Shield, Award } from "lucide-react"

interface AboutData {
  section_title: string
  section_subtitle: string
  description: string
  image_url: string | null
  mission_title: string
  mission_text: string
  vision_title: string
  vision_text: string
  commitment_title: string
  commitment_text: string
  promise_title: string
  promise_text: string
}

interface AboutProps {
  data: AboutData
}

export default function About({ data }: AboutProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  const values = [
    {
      icon: Target,
      title: data.mission_title,
      description: data.mission_text,
    },
    {
      icon: Eye,
      title: data.vision_title,
      description: data.vision_text,
    },
    {
      icon: Shield,
      title: data.commitment_title,
      description: data.commitment_text,
    },
    {
      icon: Award,
      title: data.promise_title,
      description: data.promise_text,
    },
  ]

  const imageUrl = data.image_url || 
    "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Office%20Building%20Skyscraper%20-%20Free%20photo%20on%20Pixabay-0lr6JUj178YIoi2jBzvWakfX0YuinM.jpg"

  return (
    <section id="about" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column - Image & Stats */}
          <motion.div
            ref={ref}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: isInView ? 1 : 0, x: isInView ? 0 : -50 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden">
              <img
                src={imageUrl}
                alt="Oil refinery at sunset"
                className="w-full h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent" />
            </div>

            {/* Floating Stats Card */}
            <div className="absolute -bottom-8 -right-8 bg-card p-8 rounded-2xl shadow-xl border border-border max-w-xs hidden lg:block">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center">
                  <svg
                    viewBox="0 0 40 40"
                    fill="none"
                    className="w-8 h-8 text-primary"
                  >
                    <path
                      d="M20 4L4 12V28L20 36L36 28V12L20 4Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="none"
                    />
                    <path
                      d="M20 12L12 16V24L20 28L28 24V16L20 12Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground">3+</div>
                  <div className="text-sm text-muted-foreground">
                    Years of Excellence
                  </div>
                </div>
              </div>
            </div>

            {/* Accent */}
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-secondary/20 rounded-full blur-2xl" />
          </motion.div>

          {/* Right Column - Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: isInView ? 1 : 0, x: isInView ? 0 : 50 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <span className="text-sm font-semibold text-primary uppercase tracking-widest">
                {data.section_subtitle}
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 text-balance">
                {data.section_title}
              </h2>
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed">
              {data.description}
            </p>

            <div className="grid sm:grid-cols-2 gap-6 pt-4">
              {values.map((value, index) => (
                <div key={index} className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <value.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {value.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {value.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
