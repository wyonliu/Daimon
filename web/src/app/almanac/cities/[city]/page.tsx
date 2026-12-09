import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CITY_SOLAR_GUIDES, getCitySolarGuideBySlug } from '@/lib/seo-cities';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return CITY_SOLAR_GUIDES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const item = getCitySolarGuideBySlug(city);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/cities/${item.slug}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/cities/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function CitySolarDetailPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const item = getCitySolarGuideBySlug(city);
  if (!item) notFound();

  const others = CITY_SOLAR_GUIDES.filter((x) => x.slug !== item.slug).slice(0, 4);
  const offsetText = `${item.meanOffsetMinutes >= 0 ? '+' : ''}${item.meanOffsetMinutes} min`;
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
        <Link href="/almanac/cities" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 10 Cities
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.regionEn} · {offsetText}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] border bg-gold-500/12 border-gold-500/35 text-gold-300 font-mono">
            <span>{item.regionZh}</span>
            <span>·</span>
            <span>經度平均偏差 {offsetText}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            WHY CLOCK TIME FAILS HERE · 為什麼在{item.cityZh}不能直接用手錶排盤
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.whyWrongZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.whyWrongEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-amber-400/25 bg-amber-500/[0.05] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
            HISTORICAL DST & MERIDIAN ALERT · 歷史夏令時與時區風險
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.dstRiskZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.dstRiskEn}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            REAL HOUR-PILLAR FLIP EXAMPLE · 真實時柱翻轉案例
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.concreteExampleZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.concreteExampleEn}</p>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖真太陽時專屬流年／決策報告 (${item.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/cities/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.cityZh}</div>
              <div className="text-[10px] font-mono text-paper-300/65">
                {o.meanOffsetMinutes >= 0 ? `+${o.meanOffsetMinutes}m` : `${o.meanOffsetMinutes}m`}
              </div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
