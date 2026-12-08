import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BOND_ELEMENT_PAIRS, getBondPairBySlug } from '@/lib/seo-bonds';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return BOND_ELEMENT_PAIRS.map((p) => ({ pair: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const item = getBondPairBySlug(pair);
  if (!item) return { title: 'Bond Almanac' };
  return {
    title: `${item.elAEn} × ${item.elBEn} (${item.elAZh}${item.elBZh}合盤) — BaZi Compatibility & Decade Sync`,
    description: `${item.chemistryEn} ${item.decadeSyncRuleZh}`,
    alternates: {
      canonical: `/almanac/bonds/${item.slug}`,
    },
  };
}

export default async function BondPairDetailPage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const item = getBondPairBySlug(pair);
  if (!item) notFound();

  const badgeLabel =
    item.dynamicType === 'nourishing'
      ? 'NOURISHING FLOW · 相生滋養'
      : item.dynamicType === 'tension-chemistry'
        ? 'HIGH-VOLTAGE POLARITY · 相克高壓吸引'
        : 'MIRROR RESONANCE · 同氣共振';

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac/bonds" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 15 Element Pairings · 全部五行合盤
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/80">
          {badgeLabel}
        </span>
      </header>

      <article className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl chinese-char font-bold text-gradient-gold">
              {item.elAZh} × {item.elBZh}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100">
              {item.elAEn} & {item.elBEn} Compatibility
            </h1>
          </div>
          <p className="text-sm text-gold-400/90">{item.titleZh}</p>
        </div>

        <section className="glass-card rounded-2xl p-6 space-y-3 border border-gold-500/25">
          <h2 className="text-xs tracking-[0.2em] uppercase text-gold-400 font-semibold">
            MAGNETIC ARCHITECTURE · 致命吸引與互補拼圖
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.chemistryZh}</p>
          <p className="text-xs text-paper-200/75 leading-relaxed">{item.chemistryEn}</p>
        </section>

        <div className="grid sm:grid-cols-2 gap-4">
          <section className="glass-card rounded-2xl p-5 space-y-2">
            <h3 className="text-xs tracking-[0.18em] uppercase text-gold-400 font-semibold">
              2 AM FAULTLINE · 暗夜雷區
            </h3>
            <p className="text-xs text-paper-100/90 leading-relaxed">{item.twoAmFaultlineZh}</p>
            <p className="text-[11px] text-paper-300/70 leading-relaxed">{item.twoAmFaultlineEn}</p>
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-2">
            <h3 className="text-xs tracking-[0.18em] uppercase text-gold-400 font-semibold">
              10-YEAR DECADE SYNC · 2026–2027 大運同頻
            </h3>
            <p className="text-xs text-paper-100/90 leading-relaxed">{item.decadeSyncRuleZh}</p>
            <p className="text-[11px] text-paper-300/70 leading-relaxed">{item.decadeSyncRuleEn}</p>
          </section>
        </div>

        <section className="rounded-2xl bg-gold-500/[0.06] border border-gold-500/30 p-6 space-y-2">
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400 font-semibold block">
            REPAIR PROTOCOL · 冷戰破冰動作
          </span>
          <p className="text-sm text-paper-100 font-medium">{item.repairMoveZh}</p>
          <p className="text-xs text-paper-200/75">{item.repairMoveEn}</p>
        </section>

        <section className="pillar-card p-6 text-center space-y-3 glow-gold-soft">
          <p className="text-[10px] tracking-[0.22em] uppercase text-gold-400">
            LIVE DUAL-CHART TIMING SYNC
          </p>
          <h2 className="font-display text-xl font-bold text-paper-100">
            輸入雙方生辰，一鍵測算「十年大運同頻率」與今日關係溫度
          </h2>
          <p className="text-xs text-paper-300/75 max-w-lg mx-auto leading-relaxed">
            Run both True Solar Time charts side by side across Romantic, Co-Founder, Soulmate, or Family modes—even if you don’t know their exact birth hour.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/bond"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
            >
              立即測算我們的雙人合盤 · Run Dual-Chart Bond →
            </Link>
            <Link
              href="/decisions?tab=relationship"
              className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs hover:bg-gold-500/10"
            >
              關係進退決斷專案台 →
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={item.titleZh}
          ctaHref="/bond?promo=DAIMON20"
          ctaLabel="領取首發 8 折 + 測算雙人大運同頻 →"
        />

        <nav className="pt-4 border-t border-white/[0.06]">
          <p className="text-[10px] tracking-[0.2em] uppercase text-paper-300/50 mb-3">
            OTHER ELEMENT BONDS · 其他五行合盤組合
          </p>
          <div className="flex flex-wrap gap-2">
            {BOND_ELEMENT_PAIRS.filter((x) => x.slug !== item.slug).map((other) => (
              <Link
                key={other.slug}
                href={`/almanac/bonds/${other.slug}`}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-xs text-paper-200/80 hover:border-gold-500/40 hover:text-gold-300"
              >
                {other.elAZh}×{other.elBZh} · {other.elAEn}×{other.elBEn}
              </Link>
            ))}
          </div>
        </nav>
      </article>
    </main>
  );
}
