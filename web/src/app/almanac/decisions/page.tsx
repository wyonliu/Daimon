import type { Metadata } from 'next';
import Link from 'next/link';
import { DECISION_CROSSROADS } from '@/lib/seo-decisions';

export const metadata: Metadata = {
  title: '2026–2027 High-Stakes Decision Playbooks — Career, Love, Venture & Relocation Timing',
  description:
    'At a real-life crossroads in 2026–2027? Explore 8 bilingual East × West timing playbooks covering job pivots, relationship stay-or-go, startup launches, co-founder sync, marriage, and Period-9 relocation.',
  alternates: {
    canonical: '/almanac/decisions',
  },
};

export default function DecisionsAlmanacHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Timing Almanac
        </Link>
        <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
          DECISION CROSSROADS · 重大抉擇擇時全案
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          High-Stakes Life Crossroads (2026–2027)
          <span className="block text-paper-100 mt-1 text-2xl sm:text-3xl">
            人生重大抉擇：西盤看清你是誰，東盤鎖定何時出擊
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          Every major decision fails for one of two reasons: choosing the wrong path for your nature (Western natal blind spot), or moving six months out of sync with your cycle (Eastern Four-Pillar timing error). Choose your crossroads below.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/launch?promo=DAIMON20"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs tracking-wide"
          >
            Claim 20% Launch Privilege (DAIMON20) · 領取首發八折 →
          </Link>
          <Link
            href="/decisions"
            className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs font-medium hover:bg-gold-500/10"
          >
            Open Live Decision Engine · 進入互動決斷引擎 →
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        {DECISION_CROSSROADS.map((item) => (
          <Link
            key={item.slug}
            href={`/almanac/decisions/${item.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/[0.08] hover:border-gold-500/45 transition-all flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-gold-400">
                  {item.categoryEn}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-gold-500/15 text-gold-300 border border-gold-500/30">
                  {item.promoPriceUsd} · DAIMON20
                </span>
              </div>
              <h2 className="font-display text-base font-semibold text-paper-100 leading-snug">
                {item.titleZh}
              </h2>
              <p className="text-xs text-paper-300/75 leading-relaxed">
                {item.hookZh}
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-[11px] text-gold-300/90">
              <span>{item.categoryZh}</span>
              <span>Read Playbook →</span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
