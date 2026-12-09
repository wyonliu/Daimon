import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BIRTH_HOUR_GUIDES, getBirthHourGuideBySlug } from '@/lib/seo-hours';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return BIRTH_HOUR_GUIDES.map((h) => ({ hour: h.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ hour: string }>;
}): Promise<Metadata> {
  const { hour } = await params;
  const item = getBirthHourGuideBySlug(hour);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/hours/${item.slug}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/hours/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function BirthHourDetailPage({
  params,
}: {
  params: Promise<{ hour: string }>;
}) {
  const { hour } = await params;
  const item = getBirthHourGuideBySlug(hour);
  if (!item) notFound();

  const others = BIRTH_HOUR_GUIDES.filter((x) => x.slug !== item.slug).slice(0, 4);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: item.titleEn,
    alternativeHeadline: item.titleZh,
    description: item.seoDescription,
    author: { '@type': 'Organization', name: 'Daimon Astrolabe' },
  };

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac/hours" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 12 Birth Hours
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.branchEn} · {item.windowLabel}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] border bg-gold-500/12 border-gold-500/35 text-gold-300 font-mono">
            <span>{item.hanzi}</span>
            <span>·</span>
            <span>{item.windowLabel}</span>
            <span>·</span>
            <span>{item.elementZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            CORE HOUR-PILLAR ARCHETYPE · 時柱底色與內在驅動力
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.archetypeZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.archetypeEn}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            CAREER PEAK & LEGACY AFTER 38 · 中晚年事業成果與流年共振
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.lateLifeCareerZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.lateLifeCareerEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-amber-400/25 bg-amber-500/[0.05] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
            BLIND SPOT & TRUE SOLAR TIME CHECK · 盲區提醒與真太陽時核對
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.blindSpotZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.blindSpotEn}</p>
          <div className="pt-1">
            <Link href="/almanac/cities" className="text-xs text-gold-300 hover:underline">
              → 查看你出生城市的真太陽時偏差（成都 -64m / 新加坡 -65m / 矽谷 -70m）
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖四柱真太陽時深度專卷 (${item.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/hours/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.hanzi}</div>
              <div className="text-[10px] font-mono text-paper-300/65">{o.windowLabel}</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
