import type { Metadata } from 'next';
import Link from 'next/link';
import { EAST_WEST_CROSSOVERS } from '@/lib/seo-crossovers';

export const metadata: Metadata = {
  title: '12 Western Zodiac Signs × Eastern BaZi (2026–2027) — East × West Crossover Almanac',
  description:
    'Discover how all 12 Western Zodiac archetypes (Aries to Pisces) interact with your True Solar Time Eastern Four Pillars (BaZi) during the 2026–2027 double-Fire peak.',
  alternates: { canonical: '/almanac/crossovers' },
};

export default function CrossoversHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
          EAST × WEST CROSSOVERS · 十二星座 × 八字合參
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          12 Western Signs × Eastern Four Pillars
          <span className="block text-paper-100 mt-1 text-2xl sm:text-3xl">
            為什麼同一個星座，在 2026–2027 的命運截然不同？
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Western Sun & Rising signs reveal your psychological drive, while your True Solar Time BaZi Day Master determines whether the 2026 Bing-Wu and 2027 Ding-Wei double-Fire years act as rocket fuel or thermal overload. Select your Western sign below.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/account"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs tracking-wide"
          >
            免費領取 +30 ✦ 靈犀積分並排真太陽時盤 →
          </Link>
          <Link
            href="/almanac/decisions"
            className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs font-medium hover:bg-gold-500/10"
          >
            8 大人生重大抉擇全案 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        {EAST_WEST_CROSSOVERS.map((c) => (
          <Link
            key={c.sign}
            href={`/almanac/crossovers/${c.sign}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all space-y-2.5 block"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold text-gold-300">
                {c.nameZh} · {c.nameEn}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-gold-500/30 text-gold-300">
                {c.dates}
              </span>
            </div>
            <p className="text-xs text-paper-100 font-medium leading-snug">{c.titleZh}</p>
            <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">{c.tensionZh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
