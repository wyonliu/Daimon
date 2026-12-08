import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DAY_MASTER_ALMANAC, getDayMasterBySlug } from '@/lib/seo-almanac';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return DAY_MASTER_ALMANAC.map((dm) => ({ stem: dm.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ stem: string }>;
}): Promise<Metadata> {
  const { stem } = await params;
  const dm = getDayMasterBySlug(stem);
  if (!dm) return { title: 'Almanac' };
  return {
    title: `${dm.pinyin} (${dm.hanzi}) — 2026–2027 BaZi Timing & East × West Guide`,
    description: `${dm.fireCycle2026En} ${dm.fireCycle2026Zh}`,
    alternates: {
      canonical: `/almanac/${dm.slug}`,
    },
  };
}

export default async function DayMasterAlmanacPage({
  params,
}: {
  params: Promise<{ stem: string }>;
}) {
  const { stem } = await params;
  const dm = getDayMasterBySlug(stem);
  if (!dm) notFound();

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 10 Day Masters · 十天干總覽
        </Link>
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
          {dm.polarityEn} {dm.elementEn} · 2026–2027 DOSSIER
        </span>
      </header>

      <article className="space-y-7">
        <div className="space-y-2">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl chinese-char font-bold text-gradient-gold">{dm.hanzi}</span>
            <span className="font-display text-2xl sm:text-3xl font-bold text-paper-100">
              {dm.pinyin} · {dm.archetypeEn}
            </span>
          </div>
          <p className="text-sm text-gold-400/90">
            {dm.archetypeZh} ｜ {dm.westernParallelZh} · {dm.westernParallelEn}
          </p>
        </div>

        <section className="glass-card rounded-2xl p-6 space-y-3 border border-gold-500/25">
          <h2 className="text-xs tracking-[0.2em] uppercase text-gold-400 font-semibold">
            2026–2027 FIRE-HORSE & FIRE-GOAT TIMING · 丙午丁未雙火流年攻守
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{dm.fireCycle2026Zh}</p>
          <p className="text-xs text-paper-200/75 leading-relaxed">{dm.fireCycle2026En}</p>
        </section>

        <div className="grid sm:grid-cols-2 gap-4">
          <section className="glass-card rounded-2xl p-5 space-y-2">
            <h3 className="text-xs tracking-[0.18em] uppercase text-gold-400 font-semibold">
              DAYLIGHT SPINE · 白晝脊樑
            </h3>
            <p className="text-xs text-paper-100/90 leading-relaxed">{dm.daylightSpineZh}</p>
            <p className="text-[11px] text-paper-300/70 leading-relaxed">{dm.daylightSpineEn}</p>
          </section>

          <section className="glass-card rounded-2xl p-5 space-y-2">
            <h3 className="text-xs tracking-[0.18em] uppercase text-gold-400 font-semibold">
              2 AM SHADOW · 凌晨兩點暗礁
            </h3>
            <p className="text-xs text-paper-100/90 leading-relaxed">{dm.twoAmShadowZh}</p>
            <p className="text-[11px] text-paper-300/70 leading-relaxed">{dm.twoAmShadowEn}</p>
          </section>
        </div>

        <section className="rounded-2xl bg-gold-500/[0.06] border border-gold-500/30 p-6 space-y-3">
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400 font-semibold block mb-1">
              PRIME STRIKE MOVE · 核心破局動作
            </span>
            <p className="text-sm text-paper-100 font-medium">{dm.strikeMoveZh}</p>
            <p className="text-xs text-paper-200/75 mt-0.5">{dm.strikeMoveEn}</p>
          </div>
          <div className="pt-2 border-t border-white/[0.08]">
            <span className="text-[10px] tracking-[0.2em] uppercase text-paper-300/60 font-semibold block mb-1">
              RELATIONAL FAULTLINE · 親密關係盲區
            </span>
            <p className="text-xs text-paper-200/90">{dm.relationalTrapZh}</p>
            <p className="text-[11px] text-paper-300/65 mt-0.5">{dm.relationalTrapEn}</p>
          </div>
        </section>

        <section className="pillar-card p-6 text-center space-y-3 glow-gold-soft">
          <p className="text-[10px] tracking-[0.22em] uppercase text-gold-400">
            BEYOND GENERIC SUN-SIGN HOROSCOPES
          </p>
          <h2 className="font-display text-xl font-bold text-paper-100">
            單看日主只佔 25% —— 你的月令格局、十年大運與西盤行運才是勝負手
          </h2>
          <p className="text-xs text-paper-300/75 max-w-lg mx-auto leading-relaxed">
            Your Day Master is only one of four pillars. Calibrate your exact birth longitude in True Solar Time to unlock your 80-Year Timeline and live East × West synthesis.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
            >
              免費校準我的真太陽時全盤 · Calibrate My Chart →
            </Link>
            <Link
              href="/bond"
              className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs hover:bg-gold-500/10"
            >
              測試與伴侶／合夥人大運同頻率 →
            </Link>
          </div>
        </section>

        <AlmanacShareBar title={dm.titleZh} ctaHref="/launch?promo=DAIMON20" />

        <nav className="pt-4 border-t border-white/[0.06]">
          <p className="text-[10px] tracking-[0.2em] uppercase text-paper-300/50 mb-3">
            EXPLORE OTHER DAY MASTERS · 其他天干日主
          </p>
          <div className="flex flex-wrap gap-2">
            {DAY_MASTER_ALMANAC.filter((x) => x.slug !== dm.slug).map((other) => (
              <Link
                key={other.slug}
                href={`/almanac/${other.slug}`}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-xs text-paper-200/80 hover:border-gold-500/40 hover:text-gold-300"
              >
                {other.hanzi} · {other.pinyin}
              </Link>
            ))}
          </div>
        </nav>
      </article>
    </main>
  );
}
