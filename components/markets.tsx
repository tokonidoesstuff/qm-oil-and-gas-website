"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { Store, Factory, Home, UtensilsCrossed, Building, Truck, type LucideIcon } from "lucide-react"

interface MarketData {
  id: string
  title: string
  description: string | null
  image_url: string | null
  display_order: number
}

interface MarketImage {
  id: string
  market_id: string
  image_url: string
}

interface MarketsProps {
  data: MarketData[]
  marketImages?: MarketImage[]
}

const iconMap: Record<string, LucideIcon> = {
  "Retailers": Store,
  "Industries": Factory,
  "Households": Home,
  "Hotels & Restaurants": UtensilsCrossed,
}

const defaultImages = [
  // Retailers
  "https://images.unsplash.com/photo-1621996659490-3275b4d0d951?q=80&w=600&auto=format&fit=crop",
  // Industries
  "https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?q=80&w=600&auto=format&fit=crop",
  // Households
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/example.com%202-zCdAUI8BZhqhmeRPhenXqDdVoY6zYT.jpg",
  // Hotels & Restaurants
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Kochi%20Marriott%20Hotel%20%20Hotel%20with%20Wonderful%20Hospitality-Ux28OOoLvmuFBVoYLuNPcigX0uPBUz.jpg",
]

export default function Markets({ data, marketImages = [] }: MarketsProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  // If no data from database, use defaults
  const markets = data.length > 0 ? data : [
    { id: "1", title: "Retailers", description: "Gas station and independent retailers.", image_url: null, display_order: 1 },
    { id: "2", title: "Industries", description: "Manufacturing, construction, and other industrial sectors.", image_url: null, display_order: 2 },
    { id: "3", title: "Households", description: "Residential communities and individual households.", image_url: null, display_order: 3 },
    { id: "4", title: "Hotels & Restaurants", description: "Hospitality sector catering to their energy needs.", image_url: null, display_order: 4 },
  ]

  // Create a map of market images by display_order for quick lookup
  const imageMapByOrder = new Map(marketImages.map(img => [img.display_order, img.image_url]))

  return (
    <section id="markets" className="py-24 bg-muted/30">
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
            Our Markets
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 text-balance">
            Serving Diverse Sectors Across Nigeria
          </h2>
          <p className="text-muted-foreground mt-6 text-lg">
            From retail outlets to industrial giants, we power the businesses
            and homes that drive Nigeria&apos;s economy forward.
          </p>
        </motion.div>

        {/* Markets Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {markets.map((market, index) => {
            const IconComponent = iconMap[market.title] || Building
            const image = imageMapByOrder.get(market.display_order) || defaultImages[index % defaultImages.length]
            
            return (
              <motion.div
                key={market.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 30 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all duration-300"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={image}
                    alt={market.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />

                  {/* Icon Badge */}
                  <div className="absolute bottom-4 left-4 w-14 h-14 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <IconComponent className="w-7 h-7 text-primary-foreground" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    {market.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {market.description}
                  </p>
                </div>

                {/* Hover Accent */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
              </motion.div>
            )
          })}
        </div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 30 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 pt-16 border-t border-border"
        >
          <div className="text-center mb-8">
            <span className="text-muted-foreground text-sm uppercase tracking-widest">
              Why Choose Us
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "Reliable Supply", value: "24/7" },
              { label: "Quality Products", value: "Premium" },
              { label: "Delivery Speed", value: "Same Day" },
              { label: "Customer Support", value: "Always On" },
            ].map((item, index) => (
              <div key={index}>
                <div className="text-2xl md:text-3xl font-bold text-primary">
                  {item.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
