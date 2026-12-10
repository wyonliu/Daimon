import type { Metadata } from 'next';
import Link from 'next/link';
import { ELEMENT_VOW_GUIDES } from '@/lib/seo-vows';

export const metadata: Metadata = {
  title: '心願聖殿五行天時顯化年鑑 · Five-Element True Solar Vow Timing | Daimon',
  description: '結合心理對比（WOOP）、本我言靈聲學（ESV）與真太陽時四柱喜用五行，詳解木火土金水五音環境聲場與兩小時天時破局吉時。',
  alternates: { canonical: 'https://daimon.quest/almanac/vows' },
};

export default function AlmanacVowsHubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3">
        <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
          ← 返回擇時年鑑 · Almanac Hub
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-paper-100">
          心願聖殿 · 五行五音與真太陽時立願指南
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          為什麼盲目重複「今天一切順遂」會在低谷日引發心理反噬？Daimon 將西方 WOOP 暗面心理對比、本我原聲神經連續性與東方真太陽時喜用神合參，區分「涵養蓄力日」與「兩小時天時破局窗」。
        </p>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {ELEMENT_VOW_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/vows/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2"
          >
            <div className="text-[11px] font-mono text-gold-400">
              {g.elementZh} · {g.elementEn.toUpperCase()} · {g.hz} HZ
            </div>
            <h2 className="font-display text-lg font-semibold text-paper-100">{g.titleZh}</h2>
            <p className="text-xs text-paper-300/70">{g.titleEn}</p>
            <p className="text-xs text-paper-200/80 leading-relaxed pt-1">{g.summaryZh}</p>
          </Link>
        ))}
      </div>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            即刻免費鑄刻你的第一道真太陽時心願靈符
          </h3>
          <p className="text-xs text-paper-300/75">
            60 秒三問立願 · 自動匹配本命五音環境聲場、守護靈夜聽與 15 秒本我言靈私密混音。
          </p>
        </div>
        <Link
          href="/vows"
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold text-xs sm:text-sm shrink-0"
        >
          進入心願聖殿 (/vows) →
        </Link>
      </section>
    </main>
  );
}
