'use client';

import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';

export default function TermsPage() {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const sections = zh
    ? [
        ['一、文化與心理自省定位', 'Daimon 結合天文曆法（四柱大運與西方星曆）及 AI 推演提供文化與自我覺察參考，不構成醫療、心理治療、法律或投資建議。'],
        ['二、單次微購與聖殿訂閱', '單次微購專卷（$3.99–$8.99）一次買斷即可永久查閱；聖殿月卡（$7.99/月）與年卡（$59.99/年）按週期自動續訂，可隨時取消。'],
        ['三、隨時無門檻取消', '你可隨時在「設置」或帳單管理頁一鍵取消續訂，絕無隱藏捆綁，當前已付費週期內權益繼續有效。'],
      ]
    : [
        ['1. Cultural & Self-Reflection Scope', 'Daimon combines astronomical calendars (Four Pillars & Western Ephemeris) with AI synthesis for personal reflection—not medical, legal, psychological, or financial advice.'],
        ['2. Micro-Unlocks & Sanctuary Passes', 'One-time micro-unlocks ($3.99–$8.99) grant permanent access to the selected dossier. Sanctuary subscriptions ($7.99/mo or $59.99/yr) renew automatically unless cancelled before renewal.'],
        ['3. One-Tap Cancellation', 'Cancel any active subscription anytime from Settings without penalty; full access continues through the end of the paid period.'],
      ];

  return (
    <main className="min-h-[100dvh] bg-pattern px-4 pt-6 pb-20 max-w-lg mx-auto">
      <div className="mb-6">
        <Link href="/" className="min-h-[44px] inline-flex items-center gap-1.5 text-xs tracking-wider uppercase text-paper-300/70 hover:text-gold-400">
          ← Daimon
        </Link>
      </div>
      <section className="pillar-card p-6 space-y-5">
        <h1 className="font-serif text-2xl text-paper-100">{zh ? '服務條款' : 'Terms of Service'}</h1>
        {sections.map(([h, b]) => (
          <div key={h} className="space-y-1.5">
            <h2 className="text-xs tracking-[0.16em] uppercase text-gold-300 font-medium">{h}</h2>
            <p className="text-xs text-paper-200/80 leading-relaxed">{b}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
