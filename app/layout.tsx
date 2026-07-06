import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AnalyticsTracker } from '@/components/analytics-tracker'
import './globals.css'

const geist = Geist({ 
  subsets: ['latin'],
  variable: '--font-geist-sans',
})

const geistMono = Geist_Mono({ 
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'Q&M Oil and Gas | Fueling the Future, Powering Progress',
  description: 'Q&M Oil and Gas is a leading diesel distribution and supply company in Lagos, Nigeria. We serve retailers, industries, households, hotels, and restaurants with top-quality energy solutions.',
  keywords: ['oil and gas', 'diesel supply', 'gas distribution', 'energy solutions', 'Lagos', 'Nigeria', 'fuel delivery'],
  authors: [{ name: 'Q&M Oil and Gas' }],
  creator: 'Q&M Oil and Gas',
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: 'https://qmoilandgas.com',
    siteName: 'Q&M Oil and Gas',
    title: 'Q&M Oil and Gas | Fueling the Future, Powering Progress',
    description: 'Your trusted partner for diesel and gas distribution in Lagos. Safe, efficient, and sustainable energy solutions.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Q&M Oil and Gas',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Q&M Oil and Gas | Fueling the Future, Powering Progress',
    description: 'Your trusted partner for diesel and gas distribution in Lagos.',
    creator: '@qmoilandgas',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0d5c3d' },
    { media: '(prefers-color-scheme: dark)', color: '#0d5c3d' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} bg-background scroll-smooth`}>
      <body className="font-sans antialiased">
        {children}
        <AnalyticsTracker />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
