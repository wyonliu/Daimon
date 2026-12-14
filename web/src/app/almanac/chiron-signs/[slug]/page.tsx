import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CHIRON_SIGN_GUIDES,
  getChironSignGuide,
} from '@/lib/seo-chiron-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return CHIRON_SIGN_GUIDES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getChironSignGuide(slug);
  if (!guide) {
    return { title: '凱龍星星座與靈魂治癒 | Daimon' };
  }
  return {
    title: `${guide.chironZh}（${guide.chironEn}）× 東方八字治癒與2027換座煉金 · Daimon`,
    description: `${guide.titleZh}：${guide.coreWoundZh} ${guide.alchemyGiftZh}`,
    alternates: {
      canonical: `/almanac/chiron-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.chironZh} · ${guide.titleZh} · Daimon`,
      description: guide.alchemyGiftZh,
      url: `/almanac/chiron-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function ChironSignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getChironSignGuide(slug);
  if (!guide) notFound();

  const idx = CHIRON_SIGN_GUIDES.findIndex((c) => c.slug === guide.slug);
  const prevGuide = idx > 0 ? CHIRON_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < CHIRON_SIGN_GUIDES.length - 1
      ? CHIRON_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.chironZh}的核心痛點與天賦煉金是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.coreWoundZh} ${guide.alchemyGiftZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.chironZh}在2027年凱龍進金牛與丁未流年有何轉折？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.transit2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `How does ${guide.chironEn} turn its core wound into strength in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.alchemyGiftEn} ${guide.transit2027En}`,
        },
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-[#f4efe6] px-5 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <article className="max-w-3xl mx-auto">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#c9a96e]">
          <Link href="/almanac" className="hover:underline">
            曆書總覽
          </Link>
          <span className="text-[#52525b]">/</span>
          <Link href="/almanac/chiron-signs" className="hover:underline">
            十二凱龍星星座
          </Link>
          <span className="text-[#52525b]">/</span>
          <span className="text-[#a1a1aa]">{guide.chironZh}</span>
        </div>

        <header className="mb-10 border-b border-[#27272a] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest uppercase text-[#c9a96e] mb-3">
            <span>{guide.chironEn}</span>
            <span className="text-[#52525b]">•</span>
            <span>{guide.archetypeZh}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-2">
            {guide.chironZh}：{guide.titleZh}
          </h1>
          <p className="text-sm text-[#c9a96e] mb-5">{guide.titleEn}</p>
          <div className="rounded-xl border border-[#27272a] bg-[#111114] px-4 py-3 text-xs">
            <div className="text-[#71717a] mb-1">東方八字對應 · Eastern BaZi Mirror</div>
            <div className="font-medium text-[#faf6ef]">{guide.baziMirrorZh}</div>
            <div className="text-[#a1a1aa] mt-0.5">{guide.baziMirrorEn}</div>
          </div>
        </header>

        <section className="space-y-6">
          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              隱秘靈魂裂縫 · Core Chiron Wound
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.coreWoundZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.coreWoundEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              傷痛轉化的稀缺天賦 · Wounded-Healer Alchemy Gift
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.alchemyGiftZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.alchemyGiftEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027年凱龍進金牛與丁未轉折窗 · 2027 Ingress &amp; Turning Point
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.transit2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.transit2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              心願聖殿療癒立願錨點 · Vow Sanctuary Anchor
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.vowAnchorZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.vowAnchorEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.chironZh}對照你的真太陽時八字喜用神，把暗面內耗轉為2027實戰底氣
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤凱龍星點破卡關根因，東盤真太陽時鎖定哪個節氣與時辰最適合破局立願。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/vows"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              心願聖殿免費立願 →
            </Link>
            <Link
              href="/decisions?tab=relationship"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              關係與情感深度抉擇
            </Link>
            <Link
              href="/bond"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              雙人合盤同頻
            </Link>
            <Link
              href="/"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              免費真太陽時排盤
            </Link>
          </div>
        </section>

        <nav className="mt-10 pt-6 border-t border-[#27272a] flex items-center justify-between gap-4 text-sm">
          {prevGuide ? (
            <Link
              href={`/almanac/chiron-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.chironZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/chiron-signs/${nextGuide.slug}`}
              className="text-[#c9a96e] hover:underline text-right"
            >
              {nextGuide.chironZh} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </main>
  );
}
