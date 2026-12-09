import type { Metadata } from 'next';
import Link from 'next/link';
import { CITY_SOLAR_GUIDES } from '@/lib/seo-cities';

export const metadata: Metadata = {
  title: 'Global City True Solar Time BaZi Guide — 10 Cities Where Clock Time Flips Your Hour Pillar',
  description:
    'Discover exact True Solar Time longitude and historical DST offsets for Chengdu (-64m), Singapore (-65m), Urumqi (-130m), Hong Kong, Taipei, Shanghai, Beijing, San Francisco, New York, and London.',
  alternates: { canonical: '/almanac/cities' },
};

export default function CitiesSolarHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Almanac Hub
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/85">
          TRUE SOLAR TIME ATLAS · 全球 10 城真太陽時精算指南
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          Why Raw Clock Time Corrupts 25% of Your BaZi Chart
          <span className="block text-paper-100 mt-1 text-xl sm:text-2xl">
            全球 10 大城市真太陽時偏差與歷史夏令時校正圖鑑
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Standard time zones are political conveniences, not astronomical solar noon. From Chengdu (-64 min) and Singapore (-65 min) to San Francisco PDT (-70 min) and Urumqi (-130 min), ignoring longitude, Equation of Time, and historical DST routinely flips your BaZi Hour Pillar and Western Ascendant.
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費 10 秒自動校準真太陽時排盤 →
          </Link>
          <Link
            href="/account?next=%2F"
            className="px-5 py-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 text-emerald-200 text-xs font-medium hover:bg-emerald-500/15"
          >
            免郵件註冊領 +30✦ 免費靈犀積分 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-3.5">
        {CITY_SOLAR_GUIDES.map((c) => {
          const offsetText = `${c.meanOffsetMinutes >= 0 ? '+' : ''}${c.meanOffsetMinutes} min`;
          const badgeCls =
            c.flipRiskLevel === 'extreme'
              ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
              : c.flipRiskLevel === 'high'
                ? 'bg-gold-500/15 border-gold-500/40 text-gold-300'
                : 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200';
          return (
            <Link
              key={c.slug}
              href={`/almanac/cities/${c.slug}`}
              className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all block space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-display text-lg font-bold text-paper-100">{c.cityZh}</span>
                  <span className="text-xs text-paper-300/65 ml-2">{c.cityEn}</span>
                </div>
                <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${badgeCls}`}>
                  {offsetText}
                </span>
              </div>
              <p className="text-[11px] text-gold-400/85">{c.regionZh}</p>
              <p className="text-xs text-paper-200/80 line-clamp-2 leading-relaxed">{c.dstRiskZh}</p>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
