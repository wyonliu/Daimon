import type { Metadata } from 'next';
import Link from 'next/link';
import { BIRTH_HOUR_GUIDES } from '@/lib/seo-hours';

export const metadata: Metadata = {
  title: '12 BaZi Birth Hours (Shichen) Guide — Hour Pillar Career, Destiny & True Solar Time',
  description:
    'Decode all 12 Eastern BaZi Birth Hours (Zi through Hai · 子時至亥時): how your Hour Pillar governs career peaks after 38, relationship blind spots, and True Solar Time shifts.',
  alternates: { canonical: '/almanac/hours' },
};

export default function BirthHoursHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Almanac Hub
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/85">
          12 BIRTH HOURS · 十二時辰時柱全解
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          Your Birth Hour Decides 25% of Your BaZi Chart
          <span className="block text-paper-100 mt-1 text-xl sm:text-2xl">
            十二時辰出生格局、事業收穫與真太陽時校準指南
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          In Four Pillars (BaZi), your Hour Pillar represents your hidden drive, career results after 38, and late-life rhythm. Explore all 12 Shichen below—and verify your exact True Solar Time before assuming your clock hour is right.
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費 10 秒真太陽時精算四柱 →
          </Link>
          <Link
            href="/almanac/cities"
            className="px-5 py-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 text-emerald-200 text-xs font-medium hover:bg-emerald-500/15"
          >
            核對全球 10 城真太陽時偏差 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {BIRTH_HOUR_GUIDES.map((h) => (
          <Link
            key={h.slug}
            href={`/almanac/hours/${h.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all block space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-lg font-bold text-gold-300">{h.hanzi}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-gold-500/30 text-paper-200/85">
                {h.windowLabel}
              </span>
            </div>
            <p className="text-xs font-medium text-paper-100">{h.branchEn}</p>
            <p className="text-[11px] text-gold-400/85">{h.elementZh}</p>
            <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">{h.archetypeZh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
