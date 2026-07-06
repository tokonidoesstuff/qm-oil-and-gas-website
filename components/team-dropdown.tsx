"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronDown } from "lucide-react"

interface TeamMember {
  id: string
  name: string
  title: string
  bio: string
  image_url: string
}

export function TeamDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTeamMembers = async () => {
      try {
        const response = await fetch("/api/team-members")
        if (response.ok) {
          const data = await response.json()
          setTeamMembers(data.slice(0, 6)) // Show only first 6 members
        }
      } catch (error) {
        console.error("Failed to fetch team members:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTeamMembers()
  }, [])

  return (
    <div className="relative group">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
      >
        Team
        <ChevronDown className="w-4 h-4 group-hover:rotate-180 transition-transform duration-200" />
      </button>

      {/* Dropdown Panel */}
      <div
        className={`absolute left-0 mt-0 w-screen max-w-6xl bg-card border border-border rounded-lg shadow-lg p-6 transition-all duration-200 pointer-events-none group-hover:pointer-events-auto opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 z-50`}
        style={{
          marginLeft: "calc(-50vw + 50%)",
        }}
      >
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            Loading team members...
          </div>
        ) : teamMembers.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">No team members yet</p>
            <Link
              href="/team"
              className="text-primary hover:underline font-medium"
            >
              View Team Page
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {teamMembers.map((member) => (
                <Link
                  key={member.id}
                  href="/team"
                  className="group/member text-center hover:scale-105 transition-transform duration-200"
                >
                  <div className="relative mb-3 overflow-hidden rounded-lg bg-muted aspect-square">
                    {member.image_url ? (
                      <Image
                        src={member.image_url}
                        alt={member.name}
                        fill
                        className="object-cover object-center group-hover/member:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary/20 to-secondary/5">
                        <span className="text-xs text-muted-foreground">No image</span>
                      </div>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-foreground truncate">
                    {member.name}
                  </h4>
                  <p className="text-xs text-muted-foreground truncate">
                    {member.title}
                  </p>
                </Link>
              ))}
            </div>

            <div className="border-t border-border pt-4">
              <Link
                href="/team"
                className="text-center block text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                View All Team Members →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
