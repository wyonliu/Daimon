import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPASS_DIRECTION_GUIDES } from '@/lib/seo-compass';

export const metadata: Metadata = {
  title: 'Period-9 Li-Fire Feng Shui Compass (2024–2043) — 8 Spatial Wealth & Desk Directions',
  description:
    'Decode all 8 spatial directions for Period-9 Li-Fire (九紫離火運八方空間與財位): South visibility, North cash flow, Southeast study, and Northwest executive authority.',
  alternates: { canonical: '/almanac/compass' },
};

export default function CompassHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Almanac Hub
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/85">
          PERIOD-9 SPATIAL COMPASS · 九紫離火運八方羅盤
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          Align Your Desk & Home with the 20-Year Period-9 Li-Fire Cycle
          <span className="block text-paper-100 mt-1 text-xl sm:text-2xl">
            九紫離火運（2024–2043）八方財位、文昌工位與居家羅盤全解
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Time and space move together: once your Eastern Four Pillars lock in WHEN to act, your Period-9 spatial compass shows WHERE to anchor your desk, studio, and cash-flow sector.
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/decisions?tab=compass"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            開啟手機實景九運陀螺儀羅盤 →
          </Link>
          <Link
            href="/almanac/luck-pillars"
            className="px-5 py-3 rounded-xl border border-gold-500/35 bg-gold-500/10 text-gold-200 text-xs font-medium hover:bg-gold-500/15"
          >
            對照個人十年大運換運 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-3.5">
        {COMPASS_DIRECTION_GUIDES.map((d) => (
          <Link
            key={d.slug}
            href={`/almanac/compass/${d.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all block space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-lg font-bold text-gold-300">{d.directionZh}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-gold-500/30 text-paper-200/85">
                {d.roleBadgeZh}
              </span>
            </div>
            <p className="text-xs font-medium text-paper-100">{d.directionEn} · {d.trigramZh}</p>
            <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">{d.period9RoleZh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
