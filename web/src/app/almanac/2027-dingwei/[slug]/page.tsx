import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DAY_MASTER_2027_GUIDES, getDayMaster2027BySlug } from '@/lib/seo-2027-daymasters';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return DAY_MASTER_2027_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getDayMaster2027BySlug(slug);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/2027-dingwei/${item.slug}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/2027-dingwei/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function DingWei2027DetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getDayMaster2027BySlug(slug);
  if (!item) notFound();

  const others = DAY_MASTER_2027_GUIDES.filter((x) => x.slug !== item.slug).slice(0, 4);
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
        <Link href="/almanac/2027-dingwei" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 10 Day Masters (2027)
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.pinyin} · 2027 DING-WEI
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] border bg-amber-500/12 border-amber-400/35 text-amber-200 font-mono">
            <span>{item.hanzi}</span>
            <span>·</span>
            <span>{item.tenGodThemeZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
          <p className="text-sm text-paper-100 leading-relaxed pt-1">{item.headlineZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.headlineEn}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            PEAK STRIKE MONTHS · 2027 黃金出擊流月
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.strikeWindowZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.strikeWindowEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            CAREER & WEALTH PIVOT · 事業與現金流策略
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.careerWealthZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.careerWealthEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-white/[0.08] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            RELATIONSHIP & BOND TIMING · 感情與合盤節律
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.loveTimingZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.loveTimingEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-amber-400/25 bg-amber-500/[0.05] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
            2027 GUARDRAIL · 年度最需避開的雷區
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.guardrailZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.guardrailEn}</p>
          <div className="pt-2 flex flex-wrap gap-4">
            <Link href="/vows" className="text-xs text-gold-300 hover:underline">
              → 前往心願聖殿，為 {item.hanzi} 2027 鑄下第一道免費天時心願
            </Link>
            <Link href="/almanac/zodiac-2027" className="text-xs text-emerald-300 hover:underline">
              → 同步核對 2027 十二生肖犯太歲
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖 ${item.hanzi} 2027 十二流月攻守專卷 (${item.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/2027-dingwei/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.hanzi} · {o.pinyin}</div>
              <div className="text-[10px] font-mono text-paper-300/65">{o.tenGodThemeZh}</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
