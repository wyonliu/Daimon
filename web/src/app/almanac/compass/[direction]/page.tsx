import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COMPASS_DIRECTION_GUIDES, getCompassDirectionGuideBySlug } from '@/lib/seo-compass';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return COMPASS_DIRECTION_GUIDES.map((d) => ({ direction: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ direction: string }>;
}): Promise<Metadata> {
  const { direction } = await params;
  const item = getCompassDirectionGuideBySlug(direction);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/compass/${item.slug}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/compass/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function CompassDirectionDetailPage({
  params,
}: {
  params: Promise<{ direction: string }>;
}) {
  const { direction } = await params;
  const item = getCompassDirectionGuideBySlug(direction);
  if (!item) notFound();

  const others = COMPASS_DIRECTION_GUIDES.filter((x) => x.slug !== item.slug).slice(0, 4);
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
        <Link href="/almanac/compass" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 8 Period-9 Directions
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.directionEn} · {item.roleBadgeEn}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] border bg-gold-500/12 border-gold-500/35 text-gold-300 font-mono">
            <span>{item.directionZh}</span>
            <span>·</span>
            <span>{item.trigramZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            PERIOD-9 SPATIAL ROLE · 九運空間主場與核心能量
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.period9RoleZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.period9RoleEn}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            RECOMMENDED DESK & ROOM SETUP · 現代極簡佈置建議
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.setupZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.setupEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-amber-400/25 bg-amber-500/[0.05] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
            WHAT TO AVOID · 本方位最需避開的氣場干擾
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.avoidZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.avoidEn}</p>
          <div className="pt-1 flex flex-wrap gap-4">
            <Link href="/decisions?tab=compass" className="text-xs text-gold-300 hover:underline">
              → 立即開啟手機實景九運羅盤實測方位
            </Link>
            <Link href="/almanac/rising" className="text-xs text-emerald-300 hover:underline">
              → 核對十二上升星座×東盤
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖個人本命喜用神與九運擇時專卷 (${item.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/compass/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.directionZh}</div>
              <div className="text-[10px] font-mono text-paper-300/65">{o.roleBadgeZh}</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
