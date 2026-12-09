import type { Metadata } from 'next';
import Link from 'next/link';
import { LUCK_PILLAR_GUIDES } from '@/lib/seo-luck-pillars';

export const metadata: Metadata = {
  title: 'BaZi 10-Year Great Luck Pillars (Da Yun) Guide — Handover, Sui Yun Bing Lin & Decade Pivots',
  description:
    'Decode all 10 major Eastern BaZi 10-Year Luck Pillar (十年大運) transitions: Jiao Yun handover, Sui Yun Bing Lin, Tian Ke Di Chong, Wealth, Seven Killings, Hurting Officer, and Resource decades.',
  alternates: { canonical: '/almanac/luck-pillars' },
};

export default function LuckPillarsHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Almanac Hub
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/85">
          10-YEAR LUCK PILLARS · 十年大運換運全解
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          Western Astrology Shows Your Wiring. Your 10-Year Luck Pillar Shows the Season.
          <span className="block text-paper-100 mt-1 text-xl sm:text-2xl">
            大運換運、歲運並臨、天剋地沖與十神十年大運全解
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Every 10 years, Eastern Four Pillars shifts the entire background terrain of your career, wealth, and relationships. Explore the 10 highest-stakes Luck Pillar transitions below—or generate your free 80-year True Solar Time timeline in 10 seconds.
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費 10 秒排演 80 年真太陽時大運時間軸 →
          </Link>
          <Link
            href="/almanac/hours"
            className="px-5 py-3 rounded-xl border border-gold-500/35 bg-gold-500/10 text-gold-200 text-xs font-medium hover:bg-gold-500/15"
          >
            查看十二時辰時柱全解 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-3.5">
        {LUCK_PILLAR_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/luck-pillars/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all block space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-lg font-bold text-gold-300">{g.hanzi}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-gold-500/30 text-paper-200/85">
                {g.phaseBadgeZh}
              </span>
            </div>
            <p className="text-xs font-medium text-paper-100">{g.pinyin} · {g.phaseBadgeEn}</p>
            <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">{g.signalZh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
