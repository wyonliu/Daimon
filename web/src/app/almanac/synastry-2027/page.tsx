import type { Metadata } from 'next';
import Link from 'next/link';
import { SPOUSE_PALACE_2027_GUIDES } from '@/lib/seo-spouse-2027';

export const metadata: Metadata = {
  title: '2027 丁未火羊年十二日支（夫妻宮）感情正緣與雙人合盤年鑑 | Daimon',
  description:
    '比生肖更精準的感情流年座標是「出生日地支（夫妻宮）」。詳解 2027 丁未年午未六合正緣、丑未相沖去留決斷、卯未亥三合升溫與子未相害避坑，結合雙人十年大運同頻推演。',
  alternates: { canonical: '/almanac/synastry-2027' },
};

export default function Synastry2027HubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            2027 SPOUSE PALACE · 丁未夫妻宮十二日支
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2027 丁未年十二日支（夫妻宮）正緣與合盤年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            2027 Fire-Goat Spouse Palace &amp; 10-Year Decade Synastry Matrix
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          看感情成婚、冷戰修復或去留抉擇，只看生肖遠遠不夠——四柱八字中真正掌管親密關係與伴侶狀態的是你的「出生日地支（夫妻宮）」。點選你的日支（不確定可先 10 秒免費排真太陽時命盤），查看 2027 丁未火羊年的合沖刑害與十年同頻法則。
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/bond"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費測雙人合盤與十年大運同頻 (/bond) →
          </Link>
          <Link
            href="/decisions?tab=relationship"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            關係進退決斷專案台 →
          </Link>
          <Link
            href="/"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            10 秒查我的日支夫妻宮 →
          </Link>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {SPOUSE_PALACE_2027_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/synastry-2027/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-gold-300">{g.branchZh}</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-gold-500/35 bg-gold-500/10 text-gold-200">
                {g.verdictBadgeZh}
              </span>
            </div>
            <div className="text-[11px] font-mono text-paper-300/70">{g.relation2027Zh}</div>
            <p className="text-xs text-paper-200/85 leading-relaxed line-clamp-3">{g.summaryZh}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
