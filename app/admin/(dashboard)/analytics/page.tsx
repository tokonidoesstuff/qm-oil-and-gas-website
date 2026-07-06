"use client"

import { useEffect, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  Users,
  Eye,
  Clock,
  TrendingUp,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Loader2,
  Activity,
} from "lucide-react"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

interface AnalyticsData {
  totalVisitors: number
  totalPageViews: number
  avgSessionDuration: number
  bounceRate: number
  todayVisitors: number
  todayPageViews: number
  activeNow: number
  visitorsTrend: number
  pageViewsTrend: number
}

interface PageView {
  page_path: string
  count: number
}

interface DeviceStats {
  device_type: string
  count: number
}

interface BrowserStats {
  browser: string
  count: number
}

interface TrafficByDay {
  date: string
  visitors: number
  pageviews: number
}

const COLORS = ["#0d5c3d", "#d4a039", "#1a7a5a", "#b8892e", "#2d8e6e", "#f0c050"]

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [timeRange, setTimeRange] = useState("7d")
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalVisitors: 0,
    totalPageViews: 0,
    avgSessionDuration: 0,
    bounceRate: 0,
    todayVisitors: 0,
    todayPageViews: 0,
    activeNow: 0,
    visitorsTrend: 0,
    pageViewsTrend: 0,
  })
  const [topPages, setTopPages] = useState<PageView[]>([])
  const [deviceStats, setDeviceStats] = useState<DeviceStats[]>([])
  const [browserStats, setBrowserStats] = useState<BrowserStats[]>([])
  const [trafficByDay, setTrafficByDay] = useState<TrafficByDay[]>([])
  const [recentVisitors, setRecentVisitors] = useState<any[]>([])

  const supabase = createClient()

  const getDateRange = useCallback(() => {
    const now = new Date()
    let startDate = new Date()
    
    switch (timeRange) {
      case "24h":
        startDate.setHours(startDate.getHours() - 24)
        break
      case "7d":
        startDate.setDate(startDate.getDate() - 7)
        break
      case "30d":
        startDate.setDate(startDate.getDate() - 30)
        break
      case "90d":
        startDate.setDate(startDate.getDate() - 90)
        break
      default:
        startDate.setDate(startDate.getDate() - 7)
    }
    
    return { startDate: startDate.toISOString(), endDate: now.toISOString() }
  }, [timeRange])

  const fetchAnalytics = useCallback(async () => {
    const { startDate, endDate } = getDateRange()
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayStr = today.toISOString()
    
    // Get previous period for trend calculation
    const periodDays = timeRange === "24h" ? 1 : timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90
    const prevStart = new Date()
    prevStart.setDate(prevStart.getDate() - (periodDays * 2))
    const prevEnd = new Date()
    prevEnd.setDate(prevEnd.getDate() - periodDays)

    try {
      // Total unique visitors (all time)
      const { count: totalVisitors } = await supabase
        .from("visitor_sessions")
        .select("visitor_id", { count: "exact", head: true })

      // Total page views (all time)
      const { count: totalPageViews } = await supabase
        .from("page_views")
        .select("*", { count: "exact", head: true })

      // Today's visitors
      const { count: todayVisitors } = await supabase
        .from("visitor_sessions")
        .select("*", { count: "exact", head: true })
        .gte("started_at", todayStr)

      // Today's page views
      const { count: todayPageViews } = await supabase
        .from("page_views")
        .select("*", { count: "exact", head: true })
        .gte("created_at", todayStr)

      // Current period visitors
      const { count: currentPeriodVisitors } = await supabase
        .from("visitor_sessions")
        .select("*", { count: "exact", head: true })
        .gte("started_at", startDate)
        .lte("started_at", endDate)

      // Previous period visitors
      const { count: prevPeriodVisitors } = await supabase
        .from("visitor_sessions")
        .select("*", { count: "exact", head: true })
        .gte("started_at", prevStart.toISOString())
        .lte("started_at", prevEnd.toISOString())

      // Current period page views
      const { count: currentPeriodViews } = await supabase
        .from("page_views")
        .select("*", { count: "exact", head: true })
        .gte("created_at", startDate)
        .lte("created_at", endDate)

      // Previous period page views
      const { count: prevPeriodViews } = await supabase
        .from("page_views")
        .select("*", { count: "exact", head: true })
        .gte("created_at", prevStart.toISOString())
        .lte("created_at", prevEnd.toISOString())

      // Calculate trends
      const visitorsTrend = prevPeriodVisitors && prevPeriodVisitors > 0 
        ? Math.round(((currentPeriodVisitors || 0) - prevPeriodVisitors) / prevPeriodVisitors * 100)
        : 0
      const pageViewsTrend = prevPeriodViews && prevPeriodViews > 0
        ? Math.round(((currentPeriodViews || 0) - prevPeriodViews) / prevPeriodViews * 100)
        : 0

      // Average session duration
      const { data: sessionDurations } = await supabase
        .from("visitor_sessions")
        .select("total_duration")
        .gte("started_at", startDate)
        .not("total_duration", "is", null)
      
      const avgDuration = sessionDurations && sessionDurations.length > 0
        ? Math.round(sessionDurations.reduce((sum, s) => sum + (s.total_duration || 0), 0) / sessionDurations.length)
        : 0

      // Bounce rate
      const { count: totalSessions } = await supabase
        .from("visitor_sessions")
        .select("*", { count: "exact", head: true })
        .gte("started_at", startDate)

      const { count: bouncedSessions } = await supabase
        .from("visitor_sessions")
        .select("*", { count: "exact", head: true })
        .gte("started_at", startDate)
        .eq("is_bounce", true)

      const bounceRate = totalSessions && totalSessions > 0
        ? Math.round((bouncedSessions || 0) / totalSessions * 100)
        : 0

      // Active users (last 5 minutes)
      const fiveMinAgo = new Date()
      fiveMinAgo.setMinutes(fiveMinAgo.getMinutes() - 5)
      const { count: activeNow } = await supabase
        .from("page_views")
        .select("session_id", { count: "exact", head: true })
        .gte("created_at", fiveMinAgo.toISOString())

      setAnalytics({
        totalVisitors: totalVisitors || 0,
        totalPageViews: totalPageViews || 0,
        avgSessionDuration: avgDuration,
        bounceRate,
        todayVisitors: todayVisitors || 0,
        todayPageViews: todayPageViews || 0,
        activeNow: activeNow || 0,
        visitorsTrend,
        pageViewsTrend,
      })

      // Top pages
      const { data: pageData } = await supabase
        .from("page_views")
        .select("page_path")
        .gte("created_at", startDate)

      if (pageData) {
        const pageCounts: Record<string, number> = {}
        pageData.forEach(p => {
          pageCounts[p.page_path] = (pageCounts[p.page_path] || 0) + 1
        })
        const sorted = Object.entries(pageCounts)
          .map(([page_path, count]) => ({ page_path, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10)
        setTopPages(sorted)
      }

      // Device stats
      const { data: deviceData } = await supabase
        .from("visitor_sessions")
        .select("device_type")
        .gte("started_at", startDate)

      if (deviceData) {
        const deviceCounts: Record<string, number> = {}
        deviceData.forEach(d => {
          const type = d.device_type || "unknown"
          deviceCounts[type] = (deviceCounts[type] || 0) + 1
        })
        setDeviceStats(
          Object.entries(deviceCounts)
            .map(([device_type, count]) => ({ device_type, count }))
            .sort((a, b) => b.count - a.count)
        )
      }

      // Browser stats
      const { data: browserData } = await supabase
        .from("visitor_sessions")
        .select("browser")
        .gte("started_at", startDate)

      if (browserData) {
        const browserCounts: Record<string, number> = {}
        browserData.forEach(b => {
          const browser = b.browser || "unknown"
          browserCounts[browser] = (browserCounts[browser] || 0) + 1
        })
        setBrowserStats(
          Object.entries(browserCounts)
            .map(([browser, count]) => ({ browser, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6)
        )
      }

      // Traffic by day
      const { data: dailyData } = await supabase
        .from("page_views")
        .select("created_at, visitor_id")
        .gte("created_at", startDate)
        .order("created_at")

      if (dailyData) {
        const dailyCounts: Record<string, { visitors: Set<string>, pageviews: number }> = {}
        dailyData.forEach(d => {
          const date = new Date(d.created_at).toISOString().split("T")[0]
          if (!dailyCounts[date]) {
            dailyCounts[date] = { visitors: new Set(), pageviews: 0 }
          }
          dailyCounts[date].visitors.add(d.visitor_id)
          dailyCounts[date].pageviews++
        })
        setTrafficByDay(
          Object.entries(dailyCounts)
            .map(([date, data]) => ({
              date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
              visitors: data.visitors.size,
              pageviews: data.pageviews,
            }))
            .slice(-14) // Last 14 data points
        )
      }

      // Recent visitors
      const { data: recent } = await supabase
        .from("visitor_sessions")
        .select("*")
        .order("started_at", { ascending: false })
        .limit(10)

      if (recent) setRecentVisitors(recent)

    } catch (error) {
      console.error("Error fetching analytics:", error)
    }
  }, [supabase, getDateRange, timeRange])

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await fetchAnalytics()
      setLoading(false)
    }
    loadData()
  }, [fetchAnalytics])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchAnalytics()
    setRefreshing(false)
  }

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case "mobile": return <Smartphone className="w-4 h-4" />
      case "tablet": return <Tablet className="w-4 h-4" />
      default: return <Monitor className="w-4 h-4" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">Track your website performance and visitor insights</p>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={timeRange} onValueChange={setTimeRange}>
            <TabsList>
              <TabsTrigger value="24h">24h</TabsTrigger>
              <TabsTrigger value="7d">7d</TabsTrigger>
              <TabsTrigger value="30d">30d</TabsTrigger>
              <TabsTrigger value="90d">90d</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" size="icon" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Real-time indicator */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Activity className="w-6 h-6 text-primary" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">{analytics.activeNow}</p>
              <p className="text-sm text-muted-foreground">Active users right now</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Visitors</p>
                <p className="text-2xl font-bold">{analytics.totalVisitors.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-xs text-muted-foreground">Today:</span>
                  <span className="text-xs font-medium">{analytics.todayVisitors}</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
            </div>
            {analytics.visitorsTrend !== 0 && (
              <div className={`flex items-center gap-1 mt-2 text-xs ${analytics.visitorsTrend > 0 ? "text-green-600" : "text-red-600"}`}>
                {analytics.visitorsTrend > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {Math.abs(analytics.visitorsTrend)}% vs previous period
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Page Views</p>
                <p className="text-2xl font-bold">{analytics.totalPageViews.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-xs text-muted-foreground">Today:</span>
                  <span className="text-xs font-medium">{analytics.todayPageViews}</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-secondary/10">
                <Eye className="w-5 h-5 text-secondary" />
              </div>
            </div>
            {analytics.pageViewsTrend !== 0 && (
              <div className={`flex items-center gap-1 mt-2 text-xs ${analytics.pageViewsTrend > 0 ? "text-green-600" : "text-red-600"}`}>
                {analytics.pageViewsTrend > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {Math.abs(analytics.pageViewsTrend)}% vs previous period
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Session</p>
                <p className="text-2xl font-bold">{formatDuration(analytics.avgSessionDuration)}</p>
                <p className="text-xs text-muted-foreground mt-1">Time on site</p>
              </div>
              <div className="p-3 rounded-full bg-blue-500/10">
                <Clock className="w-5 h-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bounce Rate</p>
                <p className="text-2xl font-bold">{analytics.bounceRate}%</p>
                <p className="text-xs text-muted-foreground mt-1">Single page visits</p>
              </div>
              <div className="p-3 rounded-full bg-orange-500/10">
                <TrendingUp className="w-5 h-5 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Over Time */}
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Traffic Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficByDay}>
                  <defs>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d5c3d" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#0d5c3d" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPageviews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d4a039" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#d4a039" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--background))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px"
                    }} 
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="visitors" 
                    stroke="#0d5c3d" 
                    fillOpacity={1} 
                    fill="url(#colorVisitors)" 
                    name="Visitors"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="pageviews" 
                    stroke="#d4a039" 
                    fillOpacity={1} 
                    fill="url(#colorPageviews)" 
                    name="Page Views"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Pages */}
        <Card>
          <CardHeader>
            <CardTitle>Top Pages</CardTitle>
          </CardHeader>
          <CardContent>
            {topPages.length > 0 ? (
              <div className="space-y-3">
                {topPages.map((page, index) => (
                  <div key={page.page_path} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-muted-foreground w-5">{index + 1}</span>
                      <span className="text-sm truncate max-w-[200px]" title={page.page_path}>
                        {page.page_path === "/" ? "Home" : page.page_path}
                      </span>
                    </div>
                    <span className="text-sm font-medium">{page.count.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
            )}
          </CardContent>
        </Card>

        {/* Device & Browser Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Devices & Browsers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              {/* Devices */}
              <div>
                <p className="text-sm font-medium mb-3">Devices</p>
                {deviceStats.length > 0 ? (
                  <div className="space-y-2">
                    {deviceStats.map(device => {
                      const total = deviceStats.reduce((sum, d) => sum + d.count, 0)
                      const percentage = Math.round((device.count / total) * 100)
                      return (
                        <div key={device.device_type} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              {getDeviceIcon(device.device_type)}
                              <span className="capitalize">{device.device_type}</span>
                            </div>
                            <span>{percentage}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No data</p>
                )}
              </div>

              {/* Browsers */}
              <div>
                <p className="text-sm font-medium mb-3">Browsers</p>
                {browserStats.length > 0 ? (
                  <div className="h-[150px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={browserStats}
                          dataKey="count"
                          nameKey="browser"
                          cx="50%"
                          cy="50%"
                          innerRadius={30}
                          outerRadius={60}
                        >
                          {browserStats.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No data</p>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  {browserStats.slice(0, 4).map((b, i) => (
                    <div key={b.browser} className="flex items-center gap-1 text-xs">
                      <span 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      {b.browser}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Visitors */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Visitors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-2 font-medium">Time</th>
                  <th className="text-left py-3 px-2 font-medium">Entry Page</th>
                  <th className="text-left py-3 px-2 font-medium">Pages</th>
                  <th className="text-left py-3 px-2 font-medium">Duration</th>
                  <th className="text-left py-3 px-2 font-medium">Device</th>
                  <th className="text-left py-3 px-2 font-medium">Browser</th>
                </tr>
              </thead>
              <tbody>
                {recentVisitors.length > 0 ? (
                  recentVisitors.map(visitor => (
                    <tr key={visitor.id} className="border-b last:border-0">
                      <td className="py-3 px-2 text-muted-foreground">
                        {new Date(visitor.started_at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-3 px-2 max-w-[150px] truncate" title={visitor.entry_page}>
                        {visitor.entry_page === "/" ? "Home" : visitor.entry_page}
                      </td>
                      <td className="py-3 px-2">{visitor.page_count}</td>
                      <td className="py-3 px-2">{formatDuration(visitor.total_duration || 0)}</td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1">
                          {getDeviceIcon(visitor.device_type)}
                          <span className="capitalize">{visitor.device_type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2">{visitor.browser || "Unknown"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      No visitors yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
