import type { Metadata } from 'next';
import Link from 'next/link';
import { SOLAR_MONTH_CALENDAR } from '@/lib/seo-calendar';

export const metadata: Metadata = {
  title: '2026–2027 Solar-Month BaZi Timing Calendar (12 Monthly Pillars)',
  description:
    'Month-by-month Eastern Solar-Term timing calendar from December 2026 (Geng-Zi) through November 2027 (Xin-Hai) — strike windows, clashes, and who wins each month.',
  alternates: {
    canonical: '/almanac/calendar',
  },
};

export default function SolarCalendarHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← 2026–2027 Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
          12 SOLAR MONTHS · 節氣流月擇時日曆
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2026–2027 Monthly Solar-Term Timing Calendar
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          東方擇時以「二十四節氣」換月（而非農曆初一或公曆一號）。瀏覽從 2026 年 12 月（庚子月）跨越立春進入 2027 丁未年的完整 12 流月攻守日曆，提前避開沖克、鎖定順風拍板月。
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/daily"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            查看我的今日十二時辰與未來七日氣機 →
          </Link>
          <Link
            href="/decisions?tab=career"
            className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs hover:bg-gold-500/10"
          >
            排演個人未來 6 個月流月分數 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {SOLAR_MONTH_CALENDAR.map((m) => (
          <Link
            key={m.slug}
            href={`/almanac/calendar/${m.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.07] hover:border-gold-500/45 transition-all block space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-gold-400">{m.slug}</span>
              <span className="text-lg chinese-char font-bold text-paper-100">{m.ganZhiZh}</span>
            </div>
            <p className="text-[11px] text-gold-300/85">{m.solarTermRangeZh}</p>
            <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">{m.summaryZh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
