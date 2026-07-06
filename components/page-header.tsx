"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, X, Phone, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

interface NavLink {
  id: string
  label: string
  url: string
  is_external: boolean
  is_dropdown: boolean
  parent_id: string | null
  children?: NavLink[]
}

// Fallback static navigation
const defaultNavigation = [
  { id: "1", label: "Home", url: "/", is_external: false, is_dropdown: false, parent_id: null },
  { id: "2", label: "About", url: "/about", is_external: false, is_dropdown: false, parent_id: null },
  { id: "3", label: "Services", url: "/services", is_external: false, is_dropdown: false, parent_id: null },
  { id: "4", label: "Team", url: "/team", is_external: false, is_dropdown: false, parent_id: null },
  { id: "5", label: "Careers", url: "/careers", is_external: false, is_dropdown: false, parent_id: null },
  { id: "6", label: "Contact", url: "/contact", is_external: false, is_dropdown: false, parent_id: null },
]

export function PageHeader() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [navigation, setNavigation] = useState<NavLink[]>(defaultNavigation)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const fetchNavigation = async () => {
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from("navigation_links")
          .select("*")
          .eq("is_active", true)
          .in("location", ["header", "both"])
          .order("display_order")

        if (data && data.length > 0) {
          // Organize into parent-child structure
          const topLevel = data.filter(link => !link.parent_id)
          const withChildren = topLevel.map(parent => ({
            ...parent,
            children: data.filter(child => child.parent_id === parent.id)
          }))
          setNavigation(withChildren)
        }
      } catch (error) {
        // Use default navigation on error
        console.error("Failed to fetch navigation:", error)
      }
    }
    fetchNavigation()
  }, [])

  const renderNavLink = (item: NavLink) => {
    if (item.is_dropdown && item.children && item.children.length > 0) {
      return (
        <div
          key={item.id}
          className="relative"
          onMouseEnter={() => setOpenDropdown(item.id)}
          onMouseLeave={() => setOpenDropdown(null)}
        >
          <button
            className="flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-md transition-colors text-foreground hover:bg-muted"
          >
            {item.label}
            <ChevronDown className={cn(
              "w-4 h-4 transition-transform",
              openDropdown === item.id && "rotate-180"
            )} />
          </button>
          
          {openDropdown === item.id && (
            <div className="absolute top-full left-0 mt-1 py-2 w-48 bg-background rounded-lg shadow-lg border border-border">
              {item.children.map((child) => (
                <Link
                  key={child.id}
                  href={child.url}
                  target={child.is_external ? "_blank" : undefined}
                  rel={child.is_external ? "noopener noreferrer" : undefined}
                  className="block px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )
    }

    return (
      <Link
        key={item.id}
        href={item.url}
        target={item.is_external ? "_blank" : undefined}
        rel={item.is_external ? "noopener noreferrer" : undefined}
        className="px-4 py-2 text-sm font-medium rounded-md transition-colors text-foreground hover:bg-muted"
      >
        {item.label}
      </Link>
    )
  }

  const renderMobileNavLink = (item: NavLink) => {
    if (item.is_dropdown && item.children && item.children.length > 0) {
      return (
        <div key={item.id}>
          <button
            onClick={() => setOpenMobileDropdown(openMobileDropdown === item.id ? null : item.id)}
            className="flex items-center justify-between w-full px-4 py-3 text-foreground hover:bg-muted rounded-md font-medium"
          >
            {item.label}
            <ChevronDown className={cn(
              "w-4 h-4 transition-transform",
              openMobileDropdown === item.id && "rotate-180"
            )} />
          </button>
          
          {openMobileDropdown === item.id && (
            <div className="ml-4 border-l-2 border-border pl-4 space-y-1">
              {item.children.map((child) => (
                <Link
                  key={child.id}
                  href={child.url}
                  target={child.is_external ? "_blank" : undefined}
                  rel={child.is_external ? "noopener noreferrer" : undefined}
                  className="block px-4 py-2 text-sm text-foreground hover:bg-muted rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )
    }

    return (
      <Link
        key={item.id}
        href={item.url}
        target={item.is_external ? "_blank" : undefined}
        rel={item.is_external ? "noopener noreferrer" : undefined}
        className="block px-4 py-3 text-foreground hover:bg-muted rounded-md font-medium"
        onClick={() => setIsMobileMenuOpen(false)}
      >
        {item.label}
      </Link>
    )
  }

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        "bg-background/95 backdrop-blur-md shadow-sm border-b border-border"
      )}
    >
      {/* Top bar */}
      <div className="hidden lg:block border-b border-border bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-10 text-sm">
            <div className="flex items-center gap-6 text-muted-foreground">
              <a href="tel:09063119291" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <Phone className="h-3.5 w-3.5" />
                <span>09063119291</span>
              </a>
              <span>qmoilandgas@gmail.com</span>
            </div>
            <div className="flex items-center gap-4 text-muted-foreground">
              <span>2, Alexander road, Ikoyi, Lagos</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt="Q&M Oil and Gas"
              width={44}
              height={44}
              className="h-11 w-11"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navigation.map(renderNavLink)}
          </nav>

          {/* CTA Button */}
          <div className="hidden lg:flex items-center gap-4">
            <Button
              asChild
              className="font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Link href="/contact">Get a Quote</Link>
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6 text-foreground" />
            ) : (
              <Menu className="h-6 w-6 text-foreground" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-background border-t border-border">
          <nav className="container mx-auto px-4 py-4 space-y-1">
            {navigation.map(renderMobileNavLink)}
            <div className="pt-4">
              <Button asChild className="w-full bg-primary text-primary-foreground">
                <Link href="/contact">Get a Quote</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

// Default export for backwards compatibility
export default PageHeader
