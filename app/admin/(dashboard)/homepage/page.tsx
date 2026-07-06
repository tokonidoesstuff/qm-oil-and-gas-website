"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HeroEditor } from "@/components/admin/homepage/hero-editor"
import { AboutEditor } from "@/components/admin/homepage/about-editor"
import { ServicesEditor } from "@/components/admin/homepage/services-editor"
import { StatsEditor } from "@/components/admin/homepage/stats-editor"
import { MarketsEditor } from "@/components/admin/homepage/markets-editor"
import AdminOnly from "@/components/admin/admin-only"

export default function HomepageEditorPage() {
  const [activeTab, setActiveTab] = useState("hero")

  return (
    <AdminOnly>
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Homepage Editor</h1>
        <p className="text-muted-foreground mt-1">
          Customize your homepage sections
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="markets">Markets</TabsTrigger>
        </TabsList>

        <TabsContent value="hero" className="mt-6">
          <HeroEditor />
        </TabsContent>

        <TabsContent value="about" className="mt-6">
          <AboutEditor />
        </TabsContent>

        <TabsContent value="services" className="mt-6">
          <ServicesEditor />
        </TabsContent>

        <TabsContent value="stats" className="mt-6">
          <StatsEditor />
        </TabsContent>

        <TabsContent value="markets" className="mt-6">
          <MarketsEditor />
        </TabsContent>
      </Tabs>
    </div>
    </AdminOnly>
  )
}
