import type { Metadata } from 'next';
import Link from 'next/link';
import { HOROSCOPE_2027_GUIDES } from '@/lib/seo-horoscope-2027';

export const metadata: Metadata = {
  title: '2027 十二星座東西合參運勢年鑑：木星獅子→處女 × 丁未火羊年擇時 | Daimon',
  description:
    '西盤看清你是誰，東盤鎖定何時出擊。詳解 2027 年木星由獅子轉處女、土海白羊、天王雙子與東方丁未火羊年對 12 星座事業財運、感情合盤與年度主升浪的精準影響。',
  alternates: { canonical: '/almanac/horoscope-2027' },
};

export default function Horoscope2027HubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            2027 EAST-WEST HOROSCOPE · 十二星座 × 丁未火羊
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2027 十二星座東西合參運勢與擇時年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            2027 12 Zodiac Signs × Ding-Wei Fire-Goat Timing Matrix
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          只看太陽星座容易失準，因為 2027 年同時發生「木星 7 月 26 日由獅子換座處女、土星與海王星並鎮白羊、天王星入雙子」以及東方「丁未火羊年」燥土煉金的雙重共振。點選你的太陽或上升星座，再結合真太陽時八字鎖定個人精準發力視窗。
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒排東西雙盤與 2027 流年座標 →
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
            雙人合盤十年大運同頻 (/bond) →
          </Link>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {HOROSCOPE_2027_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/horoscope-2027/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gold-300">
                {g.signZh} · {g.signEn}
              </span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-gold-500/35 bg-gold-500/10 text-gold-200">
                {g.elementZh}
              </span>
            </div>
            <div className="text-[11px] font-mono text-paper-300/75">{g.themeBadgeZh}</div>
            <p className="text-xs text-paper-200/85 leading-relaxed line-clamp-3">{g.summaryZh}</p>
            <div className="text-[11px] text-gold-300/85 pt-1">
              主升視窗：{g.peakWindowZh}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
