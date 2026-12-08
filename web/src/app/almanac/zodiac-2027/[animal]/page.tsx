import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ANIMALS_2027, getAnimal2027BySlug } from '@/lib/seo-animals';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return ANIMALS_2027.map((a) => ({ animal: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ animal: string }>;
}): Promise<Metadata> {
  const { animal } = await params;
  const item = getAnimal2027BySlug(animal);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/zodiac-2027/${item.slug}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/zodiac-2027/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function Animal2027DetailPage({
  params,
}: {
  params: Promise<{ animal: string }>;
}) {
  const { animal } = await params;
  const item = getAnimal2027BySlug(animal);
  if (!item) notFound();

  const others = ANIMALS_2027.filter((x) => x.slug !== item.slug).slice(0, 4);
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
        <Link href="/almanac/zodiac-2027" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 12 Animals (2027)
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.taiSuiStatusEn}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] border ${
              item.isClash
                ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                : 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
            }`}
          >
            <span>{item.taiSuiStatusZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            2027 CORE VERDICT · 丁未火羊年核心判詞
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.headlineZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.headlineEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-white/[0.08] space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-400">
            WHY ANIMAL ALONE IS ONLY 12.5% · 為什麼不能只看生肖斷吉凶
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.truthNoteZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.truthNoteEn}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            CONCRETE 2027 PLAYBOOK · 實戰破局動作
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.actionZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.actionEn}</p>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`八折解鎖 2027 專屬年運 (${item.promoPrice}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/zodiac-2027/${o.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.animalZh}</div>
              <div className="text-[10px] text-paper-300/65">{o.animalEn}</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
