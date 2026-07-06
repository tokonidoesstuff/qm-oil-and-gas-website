"use client"

import { motion } from "framer-motion"
import { Target, Eye, Shield, Award, Users, Truck, Clock, CheckCircle } from "lucide-react"
import PageHeader from "@/components/page-header"
import Footer from "@/components/footer"

const values = [
  {
    icon: Target,
    title: "Our Mission",
    description:
      "To be the most reliable energy distribution partner, delivering top-quality diesel and gas products with unmatched efficiency and customer service.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    description:
      "To power progress across Nigeria by making clean, efficient energy accessible to every business and household that needs it.",
  },
  {
    icon: Shield,
    title: "Our Commitment",
    description:
      "We are committed to safety, quality, and sustainability in every delivery, ensuring our customers receive only the best products at competitive prices.",
  },
  {
    icon: Award,
    title: "Our Promise",
    description:
      "Timely delivery, competitive pricing, and exceptional customer service - every time, without exception.",
  },
]

const stats = [
  { value: "3+", label: "Years of Excellence" },
  { value: "500+", label: "Happy Customers" },
  { value: "1000+", label: "Successful Deliveries" },
  { value: "24/7", label: "Customer Support" },
]

const whyChooseUs = [
  {
    icon: CheckCircle,
    title: "Quality Assurance",
    description: "We source only the highest quality diesel and gas products from reputable suppliers.",
  },
  {
    icon: Truck,
    title: "Reliable Delivery",
    description: "Our fleet ensures timely and efficient delivery to your location, every time.",
  },
  {
    icon: Users,
    title: "Customer First",
    description: "Dedicated support team available to assist with all your energy needs.",
  },
  {
    icon: Clock,
    title: "24/7 Service",
    description: "Round-the-clock service availability for urgent energy requirements.",
  },
]

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <PageHeader />
      
      {/* Hero Section */}
      <section className="relative pt-40 pb-20 bg-primary">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1920&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              About Q&M Oil and Gas
            </h1>
            <p className="text-xl text-primary-foreground/80">
              A dedicated and reliable diesel distribution and supply company serving Lagos.
            </p>
          </motion.div>
        </div>
      </section>

      {/* About Content */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop"
                  alt="Oil refinery at sunset"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent" />
              </div>
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-secondary/20 rounded-full blur-2xl" />
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <span className="text-sm font-semibold text-primary uppercase tracking-widest">
                Who We Are
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                Powering Nigeria&apos;s Growth Since Day One
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Q&M Oil and Gas</strong> is a
                dedicated and reliable diesel distribution and supply company
                targeting retailers, industries, households, hotels, and
                restaurants in Lagos. With a commitment to offering the best
                prices, unparalleled services, and top quality products.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We understand that energy is the lifeblood of modern business and
                daily life. That&apos;s why we&apos;ve built our operations around
                reliability, efficiency, and customer satisfaction.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission, Vision, etc. */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-sm font-semibold text-primary uppercase tracking-widest">
              Our Values
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-4">
              What Drives Us Forward
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex gap-6 p-6 bg-card rounded-2xl border border-border"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <value.icon className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    {value.title}
                  </h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-sm font-semibold text-secondary uppercase tracking-widest">
              Why Choose Us
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mt-4">
              The Q&M Advantage
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyChooseUs.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center p-6"
              >
                <div className="w-16 h-16 bg-primary-foreground/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-primary-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-primary-foreground/70 text-sm">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
