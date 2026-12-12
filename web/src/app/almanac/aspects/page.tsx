import type { Metadata } from 'next';
import Link from 'next/link';
import { ASPECT_EAST_WEST_GUIDES } from '@/lib/seo-aspects';

export const metadata: Metadata = {
  title: '占星六大相位 × 東方八字刑沖合害與 2027 丁未破局年鑑 | Daimon',
  description:
    '西盤看清你是誰，東盤鎖定何時出擊。詳解合相 0°、三分相 120°、六分相 60°、四分相 90°、對分相 180° 與梅花相 150° 對應八字三合六合、丑未正沖、三刑與子未相害的 2027 實戰攻略。',
  alternates: { canonical: '/almanac/aspects' },
};

export default function AspectsEastWestHubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            PLANETARY ASPECTS × BAZI CLASHES &amp; HARMONIES · 相位與刑沖合害
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          占星六大相位 × 八字刑沖合害破局年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            Western Planetary Aspects Mapped to Eastern BaZi Harmonies, Clashes &amp; 2027 Pivots
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          相位決定星盤裡兩股力量的互動張力，八字刑沖合害（午未六合、亥卯未三合、丑未正沖開庫、丑未戌三刑、子未相害）則精準標定 2027 丁未火羊年哪股力量會把你推上台階、哪股力量需要提前止損。
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒排東西雙盤查本命相位與刑沖 →
          </Link>
          <Link
            href="/bond"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            雙人合盤相位與十年大運同頻 (/bond) →
          </Link>
          <Link
            href="/decisions?tab=annual"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            2027 流年重大抉擇推演 →
          </Link>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {ASPECT_EAST_WEST_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/aspects/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gold-300">{g.aspectZh}</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-gold-500/35 bg-gold-500/10 text-gold-200 shrink-0">
                {g.angle}
              </span>
            </div>
            <div className="text-[11px] font-mono text-paper-300/75">
              東盤對應：{g.baziMirrorZh}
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
