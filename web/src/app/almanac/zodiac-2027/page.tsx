import type { Metadata } from 'next';
import Link from 'next/link';
import { ANIMALS_2027 } from '@/lib/seo-animals';

export const metadata: Metadata = {
  title: '2027 Year of the Fire Goat (Ding-Wei · 丁未年) — All 12 Zodiac Animals & Tai Sui Guide',
  description:
    'Which zodiac signs clash with Tai Sui in 2027 (Goat, Ox, Rat, Dog) and which thrive (Horse, Rabbit, Pig)? Read all 12 bilingual 2027 Fire-Goat forecasts anchored in True Solar Time BaZi.',
  alternates: { canonical: '/almanac/zodiac-2027' },
};

export default function Zodiac2027HubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
          2027 DING-WEI FIRE GOAT · 2027 十二生肖與犯太歲全解
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2027 Fire-Goat Year (丁未年) · 12 Zodiac Animals
          <span className="block text-paper-100 mt-1 text-2xl sm:text-3xl">
            2027 犯太歲（羊、牛、鼠、狗）與合太歲（馬、兔、豬）實戰真相
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Your birth-year animal represents only 1 of 8 characters (12.5%) in your Four Pillars. Read your 2027 Ding-Wei overview below, then verify your real outcome with a free 10-second True Solar Time natal chart.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒排演完整八字（不只看生肖 12.5%）→
          </Link>
          <Link
            href="/account"
            className="px-5 py-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-200 text-xs font-semibold"
          >
            免費領取 +30 ✦ 靈犀積分 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ANIMALS_2027.map((a) => (
          <Link
            key={a.slug}
            href={`/almanac/zodiac-2027/${a.slug}`}
            className={`glass-card rounded-2xl p-5 border transition-all space-y-2 block ${
              a.isClash
                ? 'border-amber-400/35 hover:border-amber-300/60'
                : 'border-white/[0.08] hover:border-gold-500/45'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-lg font-bold text-gold-300">
                {a.animalZh} · {a.animalEn}
              </span>
              <span className="text-base chinese-char text-paper-300/70">{a.branchZh}</span>
            </div>
            <div
              className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-full ${
                a.isClash
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-400/35'
                  : 'bg-emerald-500/12 text-emerald-300 border border-emerald-400/30'
              }`}
            >
              {a.taiSuiStatusZh}
            </div>
            <p className="text-xs text-paper-300/80 line-clamp-2 leading-relaxed">{a.headlineZh}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
