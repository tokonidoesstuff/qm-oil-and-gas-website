"use client";

import { motion } from "framer-motion";
import {
  Fuel,
  Truck,
  Headphones,
  Flame,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/page-header";
import Footer from "@/components/footer";

const services = [
  {
    icon: Fuel,
    title: "Diesel Supply",
    description:
      "High-quality diesel fuel sourced from reputable suppliers. Competitive pricing to ensure cost savings for our customers.",
    features: [
      "Premium quality diesel fuel",
      "Competitive market pricing",
      "Bulk order discounts",
      "Quality assurance guaranteed",
    ],
  },
  {
    icon: Truck,
    title: "Distribution Services",
    description:
      "Efficient and timely delivery services covering all areas within Lagos. Flexible scheduling to meet diverse customer needs.",
    features: [
      "Lagos-wide coverage",
      "Flexible delivery scheduling",
      "Real-time tracking",
      "Safe transportation",
    ],
  },
  {
    icon: Headphones,
    title: "Customer Services",
    description:
      "High-quality diesel fuel sourced from reputable suppliers. Competitive pricing to ensure cost savings for our customers.",
    features: [
      "24/7 customer support",
      "Dedicated account managers",
      "Quick response times",
      "Order tracking assistance",
    ],
  },
  {
    icon: Flame,
    title: "Gas Distribution",
    description:
      "At Q&M Gas, we're committed to delivering top-quality gas products and exceptional service. Experience the convenience of reliable gas delivery, competitive pricing, and unmatched customer support.",
    features: [
      "LPG and cooking gas",
      "Residential delivery",
      "Commercial supply",
      "Safety-certified handling",
    ],
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHeader />

      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative bg-primary py-24 md:py-32">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518173946687-a4c036bc7d5e?q=80&w=2070')] bg-cover bg-center opacity-20" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                Our Services
              </h1>
              <p className="text-xl text-white/80 max-w-3xl mx-auto">
                Comprehensive energy solutions tailored to meet your specific needs
              </p>
            </motion.div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-20 md:py-28 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-8">
              {services.map((service, index) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                    <service.icon className="w-8 h-8 text-primary" />
                  </div>

                  <h3 className="text-2xl font-bold text-foreground mb-4">
                    {service.title}
                  </h3>

                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {service.description}
                  </p>

                  <ul className="space-y-3">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Ready to Get Started?
              </h2>
              <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
                Contact us today to discuss your energy needs and get a customized solution.
              </p>
              <Link href="/contact">
                <Button
                  size="lg"
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold"
                >
                  Contact Us
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
