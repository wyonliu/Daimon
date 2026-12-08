import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SOLAR_MONTH_CALENDAR, getSolarMonthBySlug } from '@/lib/seo-calendar';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return SOLAR_MONTH_CALENDAR.map((m) => ({ month: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ month: string }>;
}): Promise<Metadata> {
  const { month } = await params;
  const entry = getSolarMonthBySlug(month);
  if (!entry) return { title: 'Solar Month Timing' };
  return {
    title: `${entry.headlineEn} | ${entry.headlineZh}`,
    description: `${entry.summaryEn} ${entry.summaryZh}`,
    alternates: {
      canonical: `/almanac/calendar/${entry.slug}`,
    },
  };
}

export default async function SolarMonthDetailPage({
  params,
}: {
  params: Promise<{ month: string }>;
}) {
  const { month } = await params;
  const entry = getSolarMonthBySlug(month);
  if (!entry) notFound();

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac/calendar" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 12 Solar Months · 全部節氣流月
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/80">
          {entry.slug} · {entry.ganZhiEn}
        </span>
      </header>

      <article className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl chinese-char font-bold text-gradient-gold">{entry.ganZhiZh}</span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100">
              {entry.headlineZh}
            </h1>
          </div>
          <p className="text-xs font-mono text-gold-400/90">
            {entry.solarTermRangeZh} ｜ {entry.solarTermRangeEn}
          </p>
          <p className="text-xs text-paper-300/65">{entry.elementThemeZh} · {entry.elementThemeEn}</p>
        </div>

        <section className="glass-card rounded-2xl p-6 space-y-3 border border-gold-500/25">
          <h2 className="text-xs tracking-[0.2em] uppercase text-gold-400 font-semibold">
            MONTHLY QI OVERVIEW · 本月大勢氣機
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{entry.summaryZh}</p>
          <p className="text-xs text-paper-200/75 leading-relaxed">{entry.summaryEn}</p>
        </section>

        <div className="grid sm:grid-cols-2 gap-4">
          <section className="glass-card rounded-2xl p-5 space-y-2">
            <h3 className="text-xs tracking-[0.18em] uppercase text-gold-400 font-semibold">
              WHO CATCHES THE TAILWIND · 順風受益盤
            </h3>
            <p className="text-xs text-paper-100/90 leading-relaxed">{entry.whoWinsZh}</p>
            <p className="text-[11px] text-paper-300/70 leading-relaxed">{entry.whoWinsEn}</p>
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-2">
            <h3 className="text-xs tracking-[0.18em] uppercase text-gold-400 font-semibold">
              GUARDRAILS · 本月防沖底線
            </h3>
            <p className="text-xs text-paper-100/90 leading-relaxed">{entry.watchOutZh}</p>
            <p className="text-[11px] text-paper-300/70 leading-relaxed">{entry.watchOutEn}</p>
          </section>
        </div>

        <section className="pillar-card p-6 text-center space-y-3 glow-gold-soft">
          <h2 className="font-display text-xl font-bold text-paper-100">
            想知道「{entry.ganZhiZh}」對你個人本命盤是旺財還是沖克？
          </h2>
          <p className="text-xs text-paper-300/75 max-w-lg mx-auto leading-relaxed">
            Generic monthly horoscopes cannot see your Day Master or natal branches. Calibrate your exact True Solar chart to score this month personally.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/decisions?tab=career"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
            >
              排演我的個人 6 個月流月攻守表 →
            </Link>
            <Link
              href="/daily"
              className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs hover:bg-gold-500/10"
            >
              查看今日十二時辰羅盤 →
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={entry.headlineZh}
          ctaHref="/decisions?tab=career&promo=DAIMON20"
          ctaLabel="首發 8 折排演個人 6 個月流月攻守 →"
        />

        <nav className="pt-4 border-t border-white/[0.06]">
          <p className="text-[10px] tracking-[0.2em] uppercase text-paper-300/50 mb-3">
            OTHER SOLAR MONTHS · 其他節氣流月
          </p>
          <div className="flex flex-wrap gap-2">
            {SOLAR_MONTH_CALENDAR.filter((x) => x.slug !== entry.slug).map((other) => (
              <Link
                key={other.slug}
                href={`/almanac/calendar/${other.slug}`}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-xs text-paper-200/80 hover:border-gold-500/40 hover:text-gold-300"
              >
                {other.slug} · {other.ganZhiZh}
              </Link>
            ))}
          </div>
        </nav>
      </article>
    </main>
  );
}
