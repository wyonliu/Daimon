import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LUCK_PILLAR_GUIDES, getLuckPillarGuideBySlug } from '@/lib/seo-luck-pillars';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return LUCK_PILLAR_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getLuckPillarGuideBySlug(slug);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/luck-pillars/${item.slug}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/luck-pillars/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function LuckPillarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getLuckPillarGuideBySlug(slug);
  if (!item) notFound();

  const others = LUCK_PILLAR_GUIDES.filter((x) => x.slug !== item.slug).slice(0, 4);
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
        <Link href="/almanac/luck-pillars" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 10-Year Luck Pillars
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.pinyin} · {item.phaseBadgeEn}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] border bg-gold-500/12 border-gold-500/35 text-gold-300 font-mono">
            <span>{item.hanzi}</span>
            <span>·</span>
            <span>{item.phaseBadgeZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            REAL-WORLD SIGNALS · 真實徵兆與能量體感
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.signalZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.signalEn}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            HOW TO MOVE · 順勢破局策略與時間錨點
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.moveZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.moveEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-amber-400/25 bg-amber-500/[0.05] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
            COSTLY TRAP TO AVOID · 本輪大運最該避開的盲區
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.trapZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.trapEn}</p>
          <div className="pt-1 flex flex-wrap gap-4">
            <Link href="/almanac/decisions" className="text-xs text-gold-300 hover:underline">
              → 查看 8 大人生抉擇實戰手冊
            </Link>
            <Link href="/almanac/cities" className="text-xs text-emerald-300 hover:underline">
              → 校準出生城市真太陽時
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖個人 2026–2027 大運轉折專卷 (${item.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/luck-pillars/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.hanzi}</div>
              <div className="text-[10px] font-mono text-paper-300/65">{o.phaseBadgeZh}</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
