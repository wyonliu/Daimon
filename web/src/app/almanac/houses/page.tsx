import type { Metadata } from 'next';
import Link from 'next/link';
import { HOUSE_EAST_WEST_GUIDES } from '@/lib/seo-houses';

export const metadata: Metadata = {
  title: '西方十二宮位 × 東方八字四柱與 2027 丁未擇時對照年鑑 | Daimon',
  description:
    '西盤看清你是誰，東盤鎖定何時出擊。完整對照占星第一宮至第十二宮與八字日主、十神、夫妻宮、財庫、驛馬及華蓋星在 2027 丁未火羊年的黃金啟用視窗。',
  alternates: { canonical: '/almanac/houses' },
};

export default function HousesEastWestHubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            12 WESTERN HOUSES × EASTERN BAZI · 十二宮位東西合參
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          西方十二宮位 × 東方八字四柱擇時年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            All 12 Astrological Houses Mapped to BaZi Four Pillars &amp; 2027 Timing
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          西盤十二宮位精準畫出你的人生十二大戰場（自我、財富、表達、根基、熱愛、系統、伴侶、資本、遠行、事業、盟友、潛意識），東盤真太陽時四柱與 2027 丁未流年則鎖定每個戰場何時進攻、何時收網。
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒排東西雙盤校準十二宮位 →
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
            第七宮夫妻宮雙人合盤 (/bond) →
          </Link>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {HOUSE_EAST_WEST_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/houses/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gold-300">{g.houseZh}</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-gold-500/35 bg-gold-500/10 text-gold-200 shrink-0">
                House {g.houseNum}
              </span>
            </div>
            <div className="text-[11px] font-mono text-paper-300/75">
              東盤鏡像：{g.baziMirrorZh}
            </div>
            <p className="text-xs text-paper-200/85 leading-relaxed line-clamp-3">{g.summaryZh}</p>
            <div className="text-[11px] text-amber-300/90 pt-1">
              2027 黃金視窗：{g.peakWindowZh}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
