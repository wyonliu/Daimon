import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TIMING_GUIDES, getTimingGuideBySlug } from '@/lib/seo-guides';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return TIMING_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getTimingGuideBySlug(slug);
  if (!guide) return { title: 'Guide' };
  return {
    title: `${guide.titleEn} | ${guide.titleZh}`,
    description: `${guide.summaryEn} ${guide.summaryZh}`,
    alternates: {
      canonical: `/almanac/guides/${guide.slug}`,
    },
  };
}

export default async function TimingGuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getTimingGuideBySlug(slug);
  if (!guide) notFound();

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((f) => ({
      '@type': 'Question',
      name: f.qEn,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.aEn,
      },
    })),
  };

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac/guides" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All Timing Guides · 全部深度指南
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/80">
          {guide.categoryEn}
        </span>
      </header>

      <article className="space-y-7">
        <div className="space-y-3">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-snug">
            {guide.titleZh}
          </h1>
          <p className="font-display text-base text-paper-100/90">{guide.titleEn}</p>
          <p className="text-sm text-paper-200/80 leading-relaxed">{guide.summaryZh}</p>
          <p className="text-xs text-paper-300/65 leading-relaxed">{guide.summaryEn}</p>
        </div>

        <div className="space-y-5">
          {guide.sections.map((sec) => (
            <section
              key={sec.headingEn}
              className="glass-card rounded-2xl p-6 space-y-3 border border-white/[0.07]"
            >
              <h2 className="font-display text-lg font-bold text-gold-300">{sec.headingZh}</h2>
              <p className="text-xs font-mono text-paper-300/60">{sec.headingEn}</p>
              <p className="text-sm text-paper-100/90 leading-relaxed">{sec.bodyZh}</p>
              <p className="text-xs text-paper-200/75 leading-relaxed">{sec.bodyEn}</p>
            </section>
          ))}
        </div>

        <section className="rounded-2xl bg-white/[0.02] border border-white/[0.07] p-6 space-y-4">
          <h2 className="text-xs tracking-[0.2em] uppercase text-gold-400 font-semibold">
            FREQUENTLY ASKED · 常見深度問題
          </h2>
          {guide.faqs.map((faq) => (
            <div key={faq.qEn} className="space-y-1.5">
              <p className="text-sm font-semibold text-paper-100">{faq.qZh}</p>
              <p className="text-xs text-paper-200/85 leading-relaxed">{faq.aZh}</p>
              <p className="text-[11px] text-paper-300/60 leading-relaxed">
                {faq.qEn} — {faq.aEn}
              </p>
            </div>
          ))}
        </section>

        <section className="pillar-card p-6 text-center space-y-3 glow-gold-soft">
          <h2 className="font-display text-xl font-bold text-paper-100">
            把方法論套進你自己的真太陽時本命盤
          </h2>
          <p className="text-xs text-paper-300/75 max-w-lg mx-auto leading-relaxed">
            Deterministic astronomical True Solar Time BaZi + 11-body Western ephemeris. Free to calibrate in 10 seconds.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href={guide.ctaHref}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
            >
              {guide.ctaLabelZh}
            </Link>
            <Link
              href="/almanac/bonds"
              className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs hover:bg-gold-500/10"
            >
              五行雙人合盤大全 →
            </Link>
          </div>
        </section>
        <AlmanacShareBar title={guide.titleZh} ctaHref={guide.ctaHref} ctaLabel={guide.ctaLabelZh} />
      </article>
    </main>
  );
}
