import type { Metadata, Viewport } from 'next'
import './globals.css'
import BottomNav from '@/components/BottomNav'
import InstallPrompt from '@/components/InstallPrompt'
import { LocaleProvider } from '@/components/LocaleProvider'
import PrivacyNotice from '@/components/PrivacyNotice'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#09090B',
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon.quest'),
  title: 'Daimon — Eastern Four Pillars Timing × Western Natal Astrolabe',
  description: 'Western astrology tells you WHO you are; Eastern Four Pillars tell you WHEN to move. Zero-hallucination True Solar Time BaZi, Meeus ephemeris, 80-year luck scrubbers, and dual-chart timing sync.',
  keywords: 'BaZi, Four Pillars of Destiny, True Solar Time, Natal Chart, Astrology, Timing, Synastry, 八字, 四柱大運, 真太陽時, 東西合參',
  openGraph: {
    title: 'Daimon — Know Who You Are. Know When to Move.',
    description: 'Museum-grade Eastern Four Pillars timing × Western psychological astrology.',
    type: 'website',
    siteName: 'Daimon',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Daimon — Eastern Four Pillars × Western Astrolabe',
    description: 'Western astrology tells you WHO you are; Eastern Four Pillars tell you WHEN to move.',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Daimon',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-Hant" className="antialiased">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Daimon",
              "description": "以八字排盤、每日記錄與AI對話提供自省指引",
              "url": process.env.NEXT_PUBLIC_SITE_URL || "https://daimon-aqa.pages.dev",
              "applicationCategory": "LifestyleApplication",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "HKD"
              },
              "inLanguage": ["zh-TW", "en"]
            })
          }}
        />
        <link rel="manifest" href="/manifest.json" />
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', function() { navigator.serviceWorker.register('/sw.js').catch(function() {}); }); }`,
          }}
        />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Serif+SC:wght@400;600;700&family=Noto+Sans+SC:wght@300;400;500;700&family=Playfair+Display:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="bg-pattern min-h-screen safe-bottom noise-overlay relative">
        <LocaleProvider>
          {children}
          <BottomNav />
          <InstallPrompt />
          <PrivacyNotice />
        </LocaleProvider>
      </body>
    </html>
  )
}
