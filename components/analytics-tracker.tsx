"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

function getVisitorId() {
  if (typeof window === "undefined") return ""
  let visitorId = localStorage.getItem("_vid")
  if (!visitorId) {
    visitorId = generateId()
    localStorage.setItem("_vid", visitorId)
  }
  return visitorId
}

function getSessionId() {
  if (typeof window === "undefined") return ""
  let sessionId = sessionStorage.getItem("_sid")
  if (!sessionId) {
    sessionId = generateId()
    sessionStorage.setItem("_sid", sessionId)
  }
  return sessionId
}

function getDeviceType() {
  if (typeof window === "undefined") return "desktop"
  const ua = navigator.userAgent
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "tablet"
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return "mobile"
  return "desktop"
}

function getBrowser() {
  if (typeof window === "undefined") return "unknown"
  const ua = navigator.userAgent
  if (ua.includes("Firefox")) return "Firefox"
  if (ua.includes("SamsungBrowser")) return "Samsung Browser"
  if (ua.includes("Opera") || ua.includes("OPR")) return "Opera"
  if (ua.includes("Trident")) return "IE"
  if (ua.includes("Edge")) return "Edge"
  if (ua.includes("Edg")) return "Edge"
  if (ua.includes("Chrome")) return "Chrome"
  if (ua.includes("Safari")) return "Safari"
  return "unknown"
}

function getOS() {
  if (typeof window === "undefined") return "unknown"
  const ua = navigator.userAgent
  if (ua.includes("Windows")) return "Windows"
  if (ua.includes("Mac")) return "macOS"
  if (ua.includes("Linux")) return "Linux"
  if (ua.includes("Android")) return "Android"
  if (ua.includes("iOS") || ua.includes("iPhone") || ua.includes("iPad")) return "iOS"
  return "unknown"
}

export function AnalyticsTracker() {
  const pathname = usePathname()
  const startTimeRef = useRef<number>(Date.now())
  const lastPathRef = useRef<string>("")

  useEffect(() => {
    // Skip tracking for admin pages
    if (pathname.startsWith("/admin")) return

    const visitorId = getVisitorId()
    const sessionId = getSessionId()

    // Track duration for previous page
    if (lastPathRef.current && lastPathRef.current !== pathname) {
      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000)
      if (duration > 0) {
        fetch("/api/analytics/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event_type: "duration",
            session_id: sessionId,
            visitor_id: visitorId,
            page_path: lastPathRef.current,
            duration,
          }),
        }).catch(() => {})
      }
    }

    // Reset start time for new page
    startTimeRef.current = Date.now()
    lastPathRef.current = pathname

    // Track page view
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: "pageview",
        session_id: sessionId,
        visitor_id: visitorId,
        page_path: pathname,
        page_title: document.title,
        referrer: document.referrer || null,
        device_type: getDeviceType(),
        browser: getBrowser(),
        os: getOS(),
      }),
    }).catch(() => {})

    // Track duration on page unload
    const handleUnload = () => {
      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000)
      if (duration > 0) {
        navigator.sendBeacon(
          "/api/analytics/track",
          JSON.stringify({
            event_type: "duration",
            session_id: sessionId,
            visitor_id: visitorId,
            page_path: pathname,
            duration,
          })
        )
      }
    }

    window.addEventListener("beforeunload", handleUnload)
    return () => window.removeEventListener("beforeunload", handleUnload)
  }, [pathname])

  return null
}
