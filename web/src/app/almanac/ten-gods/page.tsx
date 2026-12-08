import type { Metadata } from 'next';
import Link from 'next/link';
import { TEN_GOD_GUIDES } from '@/lib/seo-ten-gods';

export const metadata: Metadata = {
  title: '2026–2027 BaZi Ten Gods (Shi Shen · 十神流年) Timing Almanac',
  description:
    'Explore all 10 Eastern BaZi Ten Gods (Zheng Guan, Qi Sha, Direct/Indirect Wealth, Eating God, Hurting Officer, Resource & Rob Wealth) across the 2026–2027 double-Fire cycle.',
  alternates: { canonical: '/almanac/ten-gods' },
};

export default function TenGodsHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
          THE 10 GODS TIMING · 十神流年大運全解
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          The 10 BaZi Ten Gods (2026–2027)
          <span className="block text-paper-100 mt-1 text-2xl sm:text-3xl">
            流年大運走到哪一顆十神？看清破局槓桿與必避陷阱
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Every solar year activates a specific Ten-God (Shi Shen · 十神) relationship against your Day Master—shifting your focus between Authority, Wealth, Output, Resource, and Peers. Select any Ten God below, or run your free 10-second True Solar Time chart.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒免費查我的 2026–2027 流年十神 →
          </Link>
          <Link
            href="/account"
            className="px-5 py-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-200 text-xs font-semibold"
          >
            免費領取 +30 ✦ 靈犀積分 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        {TEN_GOD_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/ten-gods/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all space-y-2 block"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl chinese-char font-bold text-gold-300">{g.hanzi}</span>
                <span className="font-display text-sm font-semibold text-paper-100">{g.pinyin}</span>
              </div>
              <span className="text-[10px] font-mono text-gold-300/85">{g.promoPrice} · DAIMON20</span>
            </div>
            <p className="text-xs text-gold-400/90">{g.archetypeZh} · {g.archetypeEn}</p>
            <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">{g.cycle2027Zh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
