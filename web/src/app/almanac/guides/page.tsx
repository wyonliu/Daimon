import type { Metadata } from 'next';
import Link from 'next/link';
import { TIMING_GUIDES } from '@/lib/seo-guides';

export const metadata: Metadata = {
  title: 'East × West Timing & Reality Decision Guides — True Solar BaZi, Career Pivots & Period 9',
  description:
    'Deep bilingual guides on True Solar Time BaZi calibration, 2026–2027 career pivot timing, Period-9 Li Fire compass orientation, 10-Year Decade Luck, and bilingual auspicious naming.',
  alternates: {
    canonical: '/almanac/guides',
  },
};

export default function GuidesHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← 2026–2027 Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
          TIMING & DECISION GUIDES · 擇時與決策深度指南
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          High-Stakes Timing & East × West Methodology
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          深入拆解真太陽時四柱精度、2026–2027 丙午丁未年跳槽創業擇時、離火九運空間羅盤與喜用神雙語賜名方法論，零江湖黑話，直擊現代人的關鍵抉擇。
        </p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        {TIMING_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/guides/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.07] hover:border-gold-500/45 transition-all flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.18em] uppercase text-gold-400/90 block">
                {g.categoryZh}
              </span>
              <h2 className="font-display text-base font-bold text-paper-100 leading-snug">
                {g.titleZh}
              </h2>
              <p className="text-xs text-paper-300/75 leading-relaxed">{g.summaryZh}</p>
            </div>
            <span className="text-xs text-gold-300 font-medium pt-1">
              閱讀雙語專文 · Read Guide →
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
