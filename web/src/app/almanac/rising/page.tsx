import type { Metadata } from 'next';
import Link from 'next/link';
import { RISING_SIGN_GUIDES } from '@/lib/seo-rising';

export const metadata: Metadata = {
  title: '12 Rising Signs (Ascendant) × Eastern BaZi Timing — True Solar Time Calibration',
  description:
    'Decode all 12 Western Rising Signs (Aries through Pisces · 十二上升星座) paired with Eastern Four Pillars True Solar Time and 2026–2027 Fire-Horse timing windows.',
  alternates: { canonical: '/almanac/rising' },
};

export default function RisingSignsHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Almanac Hub
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/85">
          12 RISING SIGNS × BAZI · 十二上升星座×東盤全解
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          Your Rising Sign Shows How You Enter the Room. Your Eastern Clock Shows When to Strike.
          <span className="block text-paper-100 mt-1 text-xl sm:text-2xl">
            十二上升星座（Ascendant）× 真太陽時東盤 2026–2027 擇時圖鑑
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Both your Western Ascendant and Eastern BaZi Hour Pillar shift with exact birth minutes and longitude. Explore all 12 Rising Signs below—and calibrate your true East × West chart in 10 seconds.
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費 10 秒精算上升星座 × 真太陽時四柱 →
          </Link>
          <Link
            href="/almanac/hours"
            className="px-5 py-3 rounded-xl border border-gold-500/35 bg-gold-500/10 text-gold-200 text-xs font-medium hover:bg-gold-500/15"
          >
            查看十二時辰時柱全解 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {RISING_SIGN_GUIDES.map((r) => (
          <Link
            key={r.slug}
            href={`/almanac/rising/${r.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all block space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-lg font-bold text-gold-300">{r.signZh}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-gold-500/30 text-paper-200/85">
                {r.rulerZh}
              </span>
            </div>
            <p className="text-xs font-medium text-paper-100">{r.signEn} · {r.rulerEn}</p>
            <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">{r.personaZh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
