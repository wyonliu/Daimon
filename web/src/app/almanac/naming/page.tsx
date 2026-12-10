import type { Metadata } from 'next';
import Link from 'next/link';
import { ELEMENT_NAMING_GUIDES } from '@/lib/seo-naming';

export const metadata: Metadata = {
  title: '五行喜用神雙語起名與品牌命名年鑑 · Five-Element Useful-God Naming | Daimon',
  description:
    '告別「缺什麼補什麼」的粗放起名誤區。以真太陽時四柱喜用神與九紫離火運調候為本，詳解木、火、土、金、水個人、新生兒與品牌中英文雙語命名法則。',
  alternates: { canonical: '/almanac/naming' },
};

export default function AlmanacNamingHubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            NAMING ATELIER · 喜用神雙語命名
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          五行喜用神雙語起名年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            Five-Element Useful-God Personal &amp; Brand Naming Matrix
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          真正的高階命理命名，從來不是「五行缺什麼就硬補什麼」，而是先以真太陽時校準出生時柱，鎖定命局最關鍵的「喜用神」與 2024–2043 九紫離火運調候需求，再兼顧字義、五音聲律與英文識別氣場。
        </p>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {ELEMENT_NAMING_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/naming/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-gold-400">
                {g.elementZh} · {g.elementEn.toUpperCase()}
              </span>
              <span className="text-2xl chinese-char font-bold text-gold-300">{g.hanzi}</span>
            </div>
            <h2 className="font-display text-base font-semibold text-paper-100 leading-snug">
              {g.toneZh}
            </h2>
            <p className="text-xs text-paper-200/80 leading-relaxed">{g.summaryZh}</p>
            <div className="pt-1 flex flex-wrap gap-1.5">
              {g.sampleCharsZh.slice(0, 6).map((ch) => (
                <span
                  key={ch}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-gold-200"
                >
                  {ch}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-gold-400">
            NAMING ATELIER · 優惠碼 DAIMON20 限時八折 ($7.19 / 120 ✦)
          </div>
          <h3 className="font-display text-lg font-semibold text-paper-100">
            依你的真太陽時命盤，定製專屬中英文喜用神好名
          </h3>
          <p className="text-xs text-paper-300/75 leading-relaxed">
            適用新生兒起名、成人改名/藝名與九運新創品牌命名，一次性輸出字義、五音聲律、英文對應與避諱檢核。
          </p>
        </div>
        <Link
          href="/naming"
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs sm:text-sm shrink-0"
        >
          進入起名工作室 (/naming) →
        </Link>
      </section>
    </main>
  );
}
