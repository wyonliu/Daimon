import type { Metadata, Viewport } from 'next'
import './globals.css'
import BottomNav from '@/components/BottomNav'
import InstallPrompt from '@/components/InstallPrompt'
import { LocaleProvider } from '@/components/LocaleProvider'
import PrivacyNotice from '@/components/PrivacyNotice'
import AttributionTracker from '@/components/AttributionTracker'
import SanctuaryTopBar from '@/components/SanctuaryTopBar'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon.quest'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#09090B',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Daimon — Eastern Four Pillars Timing × Western Natal Astrolabe',
    template: '%s | Daimon',
  },
  description:
    'Western astrology tells you WHO you are; Eastern Four Pillars tell you WHEN to move. Zero-hallucination True Solar Time BaZi, Meeus ephemeris, 80-year luck timeline, and dual-chart timing sync.',
  keywords: [
    'BaZi calculator',
    'Four Pillars of Destiny',
    'True Solar Time BaZi',
    'Eastern and Western Astrology',
    '80 year luck pillars',
    'BaZi compatibility synastry',
    '八字排盤',
    '真太陽時八字',
    '四柱大運流年',
    '東西方星盤合參',
    '雙人合盤大運同頻',
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Daimon — Know Who You Are. Know When to Move.',
    description:
      'Western astrology reveals your psychological spine; Eastern Four Pillars reveal your exact timing clock. Calibrate in True Solar Time.',
    url: SITE_URL,
    type: 'website',
    siteName: 'Daimon',
    locale: 'en_US',
    images: [
      {
        url: '/og-card.png',
        width: 1200,
        height: 630,
        alt: 'Daimon — Eastern Four Pillars Timing × Western Natal Astrolabe',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Daimon — Know Who You Are. Know When to Move.',
    description:
      'Western astrology tells you WHO you are; Eastern Four Pillars tell you WHEN to move.',
    images: ['/og-card.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Daimon',
  },
}

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Daimon',
    alternateName: 'Daimon East × West Timing Astrolabe',
    description:
      'Astronomical True Solar Time Four Pillars (BaZi) timing engine braided with 11-body Meeus Western natal ephemeris, 80-year decade timelines, and dual-chart synastry.',
    url: SITE_URL,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'iOS, Web',
    inLanguage: ['en', 'zh-TW'],
    offers: [
      {
        '@type': 'Offer',
        name: 'True Solar Natal Astrolabe & Daily 12-Shichen Compass',
        price: '0',
        priceCurrency: 'USD',
      },
      {
        '@type': 'Offer',
        name: 'Dual-Chart Bond & Timing Deep Dossier',
        price: '3.99',
        priceCurrency: 'USD',
      },
      {
        '@type': 'Offer',
        name: 'Daimon Sanctuary Monthly',
        price: '7.99',
        priceCurrency: 'USD',
      },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Why combine Western natal astrology with Eastern Four Pillars (BaZi)?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Western planetary aspects map your psychological architecture (who you are), while Eastern Four Pillars and 10-Year Decade Luck cycles map temporal momentum (when to conserve and when to strike).',
        },
      },
      {
        '@type': 'Question',
        name: 'Why does Daimon use True Solar Time and Honest 3-Pillar mode?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Standard clock time can drift over 45 minutes from local solar meridian time due to longitude, historical DST, and the Equation of Time. When birth hour is unknown, Daimon computes an honest 6-character 3-Pillar chart rather than fabricating a fake noon hour pillar.',
        },
      },
    ],
  },
]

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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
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
          <AttributionTracker />
          <SanctuaryTopBar />
          {children}
          <BottomNav />
          <InstallPrompt />
          <PrivacyNotice />
        </LocaleProvider>
      </body>
    </html>
  )
}
