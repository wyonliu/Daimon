import type { Metadata } from 'next';
import Link from 'next/link';
import { ECLIPSE_2027_GUIDES } from '@/lib/seo-eclipses-2027';

export const metadata: Metadata = {
  title: '2027 日月食、三次水逆與木星換座東西合參擇時年鑑 | Daimon',
  description:
    '西盤看清星象轉折點，東盤真太陽時鎖定流月避坑與出擊。完整收錄 2027 年水瓶日環食、獅子座 6 分鐘世紀日全食、三次水逆與 7 月 26 日木星進處女座的東西合參行動指南。',
  alternates: { canonical: '/almanac/eclipses-2027' },
};

export default function Eclipses2027HubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            2027 ECLIPSES &amp; MERCURY RX · 星象劇震與節氣擇時
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2027 日月食、水逆與木星換座擇時年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            2027 Eclipses, Mercury Retrogrades &amp; Ding-Wei Solar Term Windows
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          2027 年包含 8 個不可忽視的東西合參關鍵節點：立春 48 小時後的水瓶座日環食、丙午盛火月疊加巨蟹水逆、7 月 26 日木星由獅子換座處女，以及 8 月 2 日長達 6 分鐘的獅子座世紀日全食。提前看清哪些日期該衝、哪些週期該鎖倉。
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒排東西雙盤查個人受衝擊度 →
          </Link>
          <Link
            href="/decisions?tab=annual"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            2027 流年重大抉擇專項推演 →
          </Link>
          <Link
            href="/bond"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            雙人合盤十年同頻 (/bond) →
          </Link>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {ECLIPSE_2027_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/eclipses-2027/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gold-300">{g.eventZh}</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-gold-500/35 bg-gold-500/10 text-gold-200 shrink-0">
                {g.dateIso}
              </span>
            </div>
            <div className="text-[11px] font-mono text-paper-300/75">
              {g.eventEn} · {g.solarTermZh}
            </div>
            <p className="text-xs text-paper-200/85 leading-relaxed line-clamp-3">{g.summaryZh}</p>
            <div className="text-[11px] text-amber-300/90 pt-1">
              重點影響：{g.impactedSignsZh}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
