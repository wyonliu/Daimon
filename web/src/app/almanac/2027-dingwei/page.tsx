import type { Metadata } from 'next';
import Link from 'next/link';
import { DAY_MASTER_2027_GUIDES } from '@/lib/seo-2027-daymasters';

export const metadata: Metadata = {
  title: '2027 Fire Goat (Ding-Wei · 丁未年) — All 10 BaZi Day Masters Forecast',
  description:
    'How does the 2027 Fire Goat (Ding-Wei · 丁未) year reshape wealth, career, and love for all 10 BaZi Day Masters (Jia Wood to Gui Water)? Explore strike months & guardrails.',
  alternates: { canonical: '/almanac/2027-dingwei' },
};

export default function DingWei2027HubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
          2027 DING-WEI · 丁未火羊年十日主運勢
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2027 Ding-Wei Fire Goat (丁未年) · All 10 Day Masters
          <span className="block text-paper-100 mt-1 text-2xl sm:text-3xl">
            比生肖準 8 倍：十天干日主 2027 財運、事業與感情破局窗口
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Zodiac animal forecasts only look at your birth year (12.5% of your chart). Your BaZi Day Master (日主) governs how 2027’s Ding-Fire and Wei-Earth actually hit your wealth, career authority, and relationships.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒免費查我的日主與真太陽時本命盤 →
          </Link>
          <Link
            href="/vows"
            className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs font-medium hover:bg-gold-500/10"
          >
            心願聖殿 · 為 2027 鑄下第一道天時心願 →
          </Link>
          <Link
            href="/almanac/zodiac-2027"
            className="px-5 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs font-medium hover:border-gold-500/40"
          >
            同步核對 2027 十二生肖犯太歲 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        {DAY_MASTER_2027_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/2027-dingwei/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all space-y-2.5 block"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl chinese-char font-bold text-gold-300">{g.hanzi}</span>
                <span className="font-display text-base font-semibold text-paper-100">{g.pinyin}</span>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-amber-400/35 bg-amber-500/12 text-amber-200">
                {g.tenGodThemeZh}
              </span>
            </div>
            <p className="text-xs text-paper-200/85 leading-relaxed line-clamp-2">{g.headlineZh}</p>
            <div className="text-[11px] text-emerald-300/90 font-mono">{g.strikeWindowZh}</div>
          </Link>
        ))}
      </section>
    </main>
  );
}
