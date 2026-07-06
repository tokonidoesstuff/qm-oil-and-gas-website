"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { Droplets, Truck, Users, Flame, Zap, Shield, Clock, ArrowRight, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface ServiceData {
  id: string
  title: string
  description: string
  icon: string
  link: string | null
  display_order: number
}

interface ServiceImage {
  id: string
  service_id: string
  image_url: string
}

interface ServicesProps {
  data: ServiceData[]
  serviceImages?: ServiceImage[]
}

const iconMap: Record<string, LucideIcon> = {
  Fuel: Droplets,
  Droplet: Droplets,
  Truck: Truck,
  Headphones: Users,
  Flame: Flame,
  Zap: Zap,
  Shield: Shield,
  Clock: Clock,
}

const defaultImages = [
  // Diesel Supply
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/example.com-Qc53IhgfJXA5swRppsv5rzFWiAJZfB.jpg",
  // Distribution Services
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Unknown%202-l8wqxoeN3YTfXFhGZTAfdnGeLMQG7o.jpg",
  // Customer Services
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Unknown-YpuuNZXQeIZihNKGxl8dlsvAGybpQl.jpg",
  // Gas Distribution
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Aceros%20ACZA%C2%AE%EF%B8%8F-DGTqMfA1Nw305RT3d0ot9RVKRpclKx.jpg",
]

export default function Services({ data, serviceImages = [] }: ServicesProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  // If no data from database, use defaults
  const services = data.length > 0 ? data : [
    { id: "1", title: "Diesel Supply", description: "High-quality diesel fuel sourced from reputable suppliers.", icon: "Fuel", link: null, display_order: 1 },
    { id: "2", title: "Distribution Services", description: "Timely and efficient delivery to all customers.", icon: "Truck", link: null, display_order: 2 },
    { id: "3", title: "Customer Services", description: "24/7 support for all your energy needs.", icon: "Headphones", link: null, display_order: 3 },
    { id: "4", title: "Gas Distribution", description: "Quality gas products and exceptional service.", icon: "Flame", link: null, display_order: 4 },
  ]

  // Create a map of service images by display_order for quick lookup
  const imageMapByOrder = new Map(serviceImages.map(img => [img.display_order, img.image_url]))

  return (
    <section id="services" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 30 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="text-sm font-semibold text-primary uppercase tracking-widest">
            Our Business
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 text-balance">
            Comprehensive Energy Solutions
          </h2>
          <p className="text-muted-foreground mt-6 text-lg">
            From diesel supply to gas distribution, we provide end-to-end energy
            solutions tailored to meet the diverse needs of our customers.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {services.map((service, index) => {
            const IconComponent = iconMap[service.icon] || Droplets
            const image = imageMapByOrder.get(service.display_order) || defaultImages[index % defaultImages.length]
            
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 30 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-xl"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={image}
                    alt={service.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 w-14 h-14 bg-primary rounded-xl flex items-center justify-center shadow-lg">
                    <IconComponent className="w-7 h-7 text-primary-foreground" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  <h3 className="text-xl font-bold text-foreground">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground">{service.description}</p>

                  {/* CTA */}
                  <div className="pt-4">
                    <Button
                      asChild
                      variant="ghost"
                      className="p-0 h-auto text-primary hover:text-primary/80 font-semibold group/btn"
                    >
                      <Link href={service.link || "#contact"}>
                        Learn More
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
