import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RISING_SIGN_GUIDES, getRisingSignGuideBySlug } from '@/lib/seo-rising';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return RISING_SIGN_GUIDES.map((r) => ({ sign: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sign: string }>;
}): Promise<Metadata> {
  const { sign } = await params;
  const item = getRisingSignGuideBySlug(sign);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/rising/${item.slug}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/rising/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function RisingSignDetailPage({
  params,
}: {
  params: Promise<{ sign: string }>;
}) {
  const { sign } = await params;
  const item = getRisingSignGuideBySlug(sign);
  if (!item) notFound();

  const others = RISING_SIGN_GUIDES.filter((x) => x.slug !== item.slug).slice(0, 4);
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
        <Link href="/almanac/rising" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 12 Rising Signs
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.signEn} · {item.rulerEn}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] border bg-gold-500/12 border-gold-500/35 text-gold-300 font-mono">
            <span>{item.signZh}</span>
            <span>·</span>
            <span>{item.rulerZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            WESTERN ASCENDANT PERSONA · 西盤上升氣場與第一印象
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.personaZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.personaEn}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            TRUE SOLAR TIME × EASTERN HOUR PILLAR · 真太陽時與東盤互證
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.eastWestLinkZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.eastWestLinkEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-amber-400/25 bg-amber-500/[0.05] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
            2026–2027 FIRE-PEAK TIMING · 丙午丁未雙火年行動節律
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.timing2026Zh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.timing2026En}</p>
          <div className="pt-1 flex flex-wrap gap-4">
            <Link href="/almanac/luck-pillars" className="text-xs text-gold-300 hover:underline">
              → 查看十年大運換運全解
            </Link>
            <Link href="/almanac/cities" className="text-xs text-emerald-300 hover:underline">
              → 核對全球 10 城真太陽時偏差
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖東西雙盤 2026–2027 深度專卷 (${item.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/rising/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.signZh}</div>
              <div className="text-[10px] font-mono text-paper-300/65">{o.rulerZh}</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
