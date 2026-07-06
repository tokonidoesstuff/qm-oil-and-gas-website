"use client"

import { useRef, useState } from "react"
import { motion, useInView } from "framer-motion"
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SiteSettings {
  phone: string
  email: string
  address: string
}

interface ContactProps {
  settings: SiteSettings
}

export default function Contact({ settings }: ContactProps) {
  const contactInfo = [
    {
      icon: MapPin,
      label: "Address",
      value: settings.address || "2, Alexander road, Ikoyi, Lagos",
      href: `https://maps.google.com/?q=${encodeURIComponent(settings.address || "2 Alexander road Ikoyi Lagos")}`,
    },
    {
      icon: Phone,
      label: "Phone",
      value: settings.phone || "09063119291",
      href: `tel:${settings.phone || "09063119291"}`,
    },
    {
      icon: Mail,
      label: "Email",
      value: settings.email || "qmoilandgas@gmail.com",
      href: `mailto:${settings.email || "qmoilandgas@gmail.com"}`,
    },
    {
      icon: Clock,
      label: "Working Hours",
      value: "24/7 Service Available",
      href: null,
    },
  ]
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsSubmitting(false)
    setIsSubmitted(true)

    // Reset after 5 seconds
    setTimeout(() => setIsSubmitted(false), 5000)
  }

  return (
    <section id="contact" className="py-24 bg-primary relative overflow-hidden">
      {/* Background Pattern - Same as Stats Section */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Floating Shapes - Same as Stats Section */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-secondary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 30 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="text-sm font-semibold text-secondary uppercase tracking-widest">
            Get In Touch
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mt-4 text-balance">
            Get In Touch
          </h2>
          <p className="text-primary-foreground/80 mt-6 text-lg">
            We&apos;re here to answer your questions and discuss your needs.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: isInView ? 1 : 0, x: isInView ? 0 : -50 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-lg"
          >
            {isSubmitted ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-secondary/30 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="text-xl font-bold text-primary-foreground mb-2">
                  Message Sent!
                </h3>
                <p className="text-primary-foreground/80">
                  Thank you for contacting us. We&apos;ll get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-primary-foreground mb-2"
                  >
                    Name *
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    required
                    className="h-12 bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-primary-foreground mb-2"
                  >
                    Email *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    className="h-12 bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-primary-foreground mb-2"
                  >
                    Phone Number *
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Your phone number"
                    required
                    className="h-12 bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiries"
                    className="block text-sm font-medium text-primary-foreground mb-2"
                  >
                    Enquiries
                  </label>
                  <textarea
                    id="enquiries"
                    name="enquiries"
                    rows={4}
                    placeholder="Tell us about your enquiry..."
                    className="flex min-h-[120px] w-full rounded-lg border border-white/20 bg-white/10 px-3 py-3 text-sm text-primary-foreground placeholder:text-primary-foreground/50 focus:outline-none focus:ring-2 focus:ring-white/50 resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Send
                      <Send className="w-4 h-4" />
                    </span>
                  )}
                </Button>
              </form>
            )}
          </motion.div>

          {/* Contact Info & Map */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: isInView ? 1 : 0, x: isInView ? 0 : 50 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-8"
          >
            {/* Contact Cards */}
            <div className="grid sm:grid-cols-2 gap-4">
              {contactInfo.map((item, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:border-white/40 transition-colors"
                >
                  <div className="w-12 h-12 bg-secondary/30 rounded-lg flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-secondary" />
                  </div>
                  <div className="text-sm text-primary-foreground/70 mb-1">
                    {item.label}
                  </div>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="font-semibold text-primary-foreground hover:text-secondary transition-colors"
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={
                        item.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="font-semibold text-primary-foreground">
                      {item.value}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Map */}
            <div className="relative rounded-2xl overflow-hidden h-80 border border-white/20 bg-white/10">
              <iframe
                src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address || "2 Norman Williams Street Koyi Lagos Nigeria")}&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Q&M Oil and Gas Location"
              />
            </div>

            {/* CTA Box */}
            <div className="bg-secondary/20 backdrop-blur-md rounded-2xl p-8 text-center border border-white/20">
              <h3 className="text-xl font-bold text-primary-foreground mb-2">
                Need Urgent Delivery?
              </h3>
              <p className="text-primary-foreground/80 mb-4">
                Call our 24/7 hotline for immediate assistance
              </p>
              <a
                href={`tel:${settings.phone || "09063119291"}`}
                className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-secondary/90 transition-colors"
              >
                <Phone className="w-5 h-5" />
                {settings.phone || "09063119291"}
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
