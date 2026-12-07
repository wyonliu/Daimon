import type { Metadata } from 'next';
import Link from 'next/link';
import { BOND_ELEMENT_PAIRS } from '@/lib/seo-bonds';

export const metadata: Metadata = {
  title: 'East × West Dual-Element Compatibility & 10-Year Timing Sync Almanac',
  description:
    'Explore all 15 Eastern Five-Element relationship pairings (Wood, Fire, Earth, Metal, Water) — 2 AM faultlines, 2026–2027 Fire-cycle timing sync, and repair protocols.',
  alternates: {
    canonical: '/almanac/bonds',
  },
};

export default function BondAlmanacHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← 2026–2027 Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
          DUAL-CHART SYNASTRY · 五行合盤與大運同頻年鑑
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          Most People Don’t Drift Apart From Lack of Chemistry.
          <span className="block text-paper-100 mt-1">
            Their 10-Year Clocks Fall Out of Sync.
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          許多人走散，根本不是性格不合，而是你的十年大運正踩下油門破局，他的時鐘卻剛好走進關門休養的冬天。瀏覽 15 組五行本命合盤結構，或直接進入 Daimon 測算你們的真實「十年大運同頻率」與今日薄冰預警。
        </p>
        <div className="pt-2">
          <Link
            href="/bond"
            className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs tracking-wide"
          >
            Test Your Live Dual-Chart Bond & Decade Sync Free · 免費測算雙人大運同頻 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {BOND_ELEMENT_PAIRS.map((p) => (
          <Link
            key={p.slug}
            href={`/almanac/bonds/${p.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.07] hover:border-gold-500/45 transition-all block space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg chinese-char font-bold text-gold-300">
                {p.elAZh} × {p.elBZh}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-gold-500/30 text-gold-300">
                {p.elAEn} × {p.elBEn}
              </span>
            </div>
            <p className="text-xs font-medium text-paper-100">{p.titleZh}</p>
            <p className="text-[11px] text-paper-300/75 line-clamp-2 leading-relaxed">
              {p.chemistryZh}
            </p>
          </Link>
        ))}
      </section>
    </main>
  );
}
