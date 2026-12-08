import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TEN_GOD_GUIDES, getTenGodBySlug } from '@/lib/seo-ten-gods';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return TEN_GOD_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const g = getTenGodBySlug(slug);
  if (!g) return {};
  return {
    title: g.titleEn,
    description: g.seoDescription,
    alternates: { canonical: `/almanac/ten-gods/${g.slug}` },
    openGraph: {
      title: `${g.titleZh} | Daimon`,
      description: g.seoDescription,
      type: 'article',
      url: `/almanac/ten-gods/${g.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function TenGodDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = getTenGodBySlug(slug);
  if (!g) notFound();

  const others = TEN_GOD_GUIDES.filter((x) => x.slug !== g.slug).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.titleEn,
    alternativeHeadline: g.titleZh,
    description: g.seoDescription,
    author: { '@type': 'Organization', name: 'Daimon Astrolabe' },
  };

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac/ten-gods" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 10 Ten-Gods Guides
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {g.pinyin} · {g.english}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-[11px] text-gold-300">
            <span className="chinese-char font-bold">{g.hanzi}</span>
            <span>·</span>
            <span>{g.archetypeZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {g.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{g.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-white/[0.08] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-400">
            CORE ARCHETYPE · 十神本質
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{g.meaningZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{g.meaningEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            2026–2027 DOUBLE-FIRE INTERACTION · 丙午丁未流年實戰表現
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{g.cycle2027Zh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{g.cycle2027En}</p>
        </section>

        <section className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
            <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
              WINNING LEVERAGE · 順勢槓桿
            </h2>
            <p className="text-sm text-paper-100 leading-relaxed">✦ {g.leverageZh}</p>
            <p className="text-xs text-paper-300/75 leading-relaxed">{g.leverageEn}</p>
          </div>
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-5 space-y-2">
            <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
              HIGH-COST TRAP · 必避紅線
            </h2>
            <p className="text-sm text-paper-100 leading-relaxed">▲ {g.trapZh}</p>
            <p className="text-xs text-paper-300/75 leading-relaxed">{g.trapEn}</p>
          </div>
        </section>

        <AlmanacShareBar
          title={`${g.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${g.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖專屬流年專卷 (${g.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/ten-gods/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-base chinese-char font-bold text-gold-300">{o.hanzi}</div>
              <div className="text-[10px] text-paper-300/65">{o.pinyin}</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
