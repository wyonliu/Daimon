import type { Metadata } from 'next';
import Link from 'next/link';
import { SHENSHA_2027_GUIDES } from '@/lib/seo-shensha-2027';

export const metadata: Metadata = {
  title: '2027 丁未火羊年八大神煞與貴人星東西合參擇時年鑑 | Daimon',
  description:
    '西盤看清你是誰，東盤鎖定何時出擊。詳解 2027 丁未火羊年天乙貴人、紅鸞桃花、驛馬出海、文昌 IP、華蓋閉關、羊刃破局、空亡轉向與魁罡將星的真太陽時啟用與避坑指南。',
  alternates: { canonical: '/almanac/shensha-2027' },
};

export default function ShenSha2027HubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            2027 SHEN SHA &amp; NOBLEMAN STARS · 丁未八大神煞
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2027 丁未年八大神煞與貴人星擇時年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            2027 Classical BaZi Auxiliary Stars × Western Transits Matrix
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          十神看結構，神煞看契機。2027 丁未火羊年直接激活甲戊庚「天乙貴人」、亥卯未「華蓋星」、以及木星獅子→處女與天王雙子共振的桃花、驛馬與文昌紅利。點選你的流年神煞，鎖定最精準的借力視窗。
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒排東西雙盤查 2027 貴人星 →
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
            雙人合盤與桃花正緣同頻 (/bond) →
          </Link>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {SHENSHA_2027_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/shensha-2027/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gold-300">{g.starZh}</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-gold-500/35 bg-gold-500/10 text-gold-200 shrink-0">
                {g.starEn}
              </span>
            </div>
            <div className="text-[11px] font-mono text-paper-300/75">
              {g.archetypeZh} · {g.westMirrorZh}
            </div>
            <p className="text-xs text-paper-200/85 leading-relaxed line-clamp-3">{g.summaryZh}</p>
            <div className="text-[11px] text-amber-300/90 pt-1">
              黃金視窗：{g.peakWindowZh}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
