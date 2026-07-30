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
  themeColor: '#0a0a16',
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon-aqa.pages.dev'),
  title: 'Daimon — 八字自省與每日指引',
  description: '以可核對的八字排盤、每日記錄與AI對話，幫助您整理感受、關係與下一步行動。',
  keywords: '八字, 四柱命理, 占星, 命運, 命理分析, bazi, astrology, 星座, 運勢, 合盤',
  openGraph: {
    title: 'Daimon — 知命・改運',
    description: '可核對的八字排盤、每日記錄與AI自省對話。',
    type: 'website',
    siteName: 'Daimon',
    locale: 'zh_TW',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Daimon — 知命・改運',
    description: '可核對的八字排盤、每日記錄與AI自省對話',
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
