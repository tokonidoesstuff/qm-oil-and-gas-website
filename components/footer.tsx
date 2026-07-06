"use client"

import Link from "next/link"
import Image from "next/image"
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  MapPin,
  Phone,
  Mail,
} from "lucide-react"

interface SiteSettings {
  company_name?: string
  phone: string
  email: string
  address: string
  facebook_url?: string | null
  twitter_url?: string | null
  linkedin_url?: string | null
  instagram_url?: string | null
}

interface FooterProps {
  settings?: SiteSettings
}

const defaultSettings: SiteSettings = {
  company_name: "Q&M Oil and Gas",
  phone: "09063119291",
  email: "qmoilandgas@gmail.com",
  address: "2, Alexander road, Ikoyi, Lagos",
  facebook_url: "https://facebook.com/qmoilandgas",
  twitter_url: "https://twitter.com/qmoilandgas",
  linkedin_url: "https://linkedin.com/company/qmoilandgas",
  instagram_url: "https://instagram.com/qmoilandgas",
}

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Careers", href: "/careers" },
  { name: "Contact", href: "/contact" },
]

const services = [
  { name: "Diesel Supply", href: "/services" },
  { name: "Gas Distribution", href: "/services" },
  { name: "Distribution Services", href: "/services" },
  { name: "Customer Support", href: "/services" },
]

export default function Footer({ settings: propSettings }: FooterProps) {
  const settings = propSettings || defaultSettings
  const socialLinks = [
    { icon: Facebook, href: settings.facebook_url || "https://facebook.com/qmoilandgas", label: "Facebook" },
    { icon: Twitter, href: settings.twitter_url || "https://twitter.com/qmoilandgas", label: "Twitter" },
    { icon: Instagram, href: settings.instagram_url || "https://instagram.com/qmoilandgas", label: "Instagram" },
    { icon: Linkedin, href: settings.linkedin_url || "https://linkedin.com/company/qmoilandgas", label: "LinkedIn" },
  ].filter(link => link.href)
  return (
    <footer className="bg-foreground text-background">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Company Info */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center">
              <Image
                src="/images/logo.png"
                alt="Q&M Oil and Gas"
                width={180}
                height={60}
                className="h-14 w-auto brightness-0 invert"
              />
            </Link>

            <p className="text-background/70 leading-relaxed">
              A dedicated and reliable diesel distribution and supply company
              serving retailers, industries, and households across Nigeria with
              top-quality energy solutions.
            </p>

            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-background/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-background mb-6">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    href={link.href}
                    className="text-background/70 hover:text-secondary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold text-background mb-6">
              Our Services
            </h3>
            <ul className="space-y-3">
              {services.map((service, index) => (
                <li key={index}>
                  <Link
                    href={service.href}
                    className="text-background/70 hover:text-secondary transition-colors"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold text-background mb-6">
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-secondary mt-0.5 flex-shrink-0" />
                <span className="text-background/70">
                  {settings.address || "2, Alexander road, Ikoyi, Lagos"}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-secondary flex-shrink-0" />
                <a
                  href={`tel:${settings.phone || "09063119291"}`}
                  className="text-background/70 hover:text-secondary transition-colors"
                >
                  {settings.phone || "09063119291"}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-secondary flex-shrink-0" />
                <a
                  href={`mailto:${settings.email || "qmoilandgas@gmail.com"}`}
                  className="text-background/70 hover:text-secondary transition-colors"
                >
                  {settings.email || "qmoilandgas@gmail.com"}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-background/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-background/60 text-sm text-center md:text-left">
              &copy; {new Date().getFullYear()}{" "}
              <Link
                href="/admin/login"
                className="text-background/60 hover:text-background/80 transition-colors"
              >
                Q&M Oil and Gas
              </Link>
              . All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <Link
                href="#"
                className="text-background/60 hover:text-secondary transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="#"
                className="text-background/60 hover:text-secondary transition-colors"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Developer Signature - Not editable by admin */}
      <div className="border-t border-background/10 bg-background/5">
        <div className="container mx-auto px-4 py-3">
          <p className="text-background/50 text-xs text-center">
            Powered by{" "}
            <a
              href="https://flowncreatives.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary hover:text-secondary/80 transition-colors font-medium"
            >
              The Flown Creatives
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
