import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  LILITH_SIGN_GUIDES,
  getLilithSignGuide,
} from '@/lib/seo-lilith-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return LILITH_SIGN_GUIDES.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getLilithSignGuide(slug);
  if (!guide) {
    return { title: '暗月莉莉絲星座與野性吸引力 | Daimon' };
  }
  return {
    title: `${guide.lilithZh}（${guide.lilithEn}）× 東方八字桃花與2027吸引力全解 · Daimon`,
    description: `${guide.titleZh}：${guide.tabooShadowZh} ${guide.wildPowerZh}`,
    alternates: {
      canonical: `/almanac/lilith-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.lilithZh} · ${guide.titleZh} · Daimon`,
      description: guide.wildPowerZh,
      url: `/almanac/lilith-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function LilithSignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getLilithSignGuide(slug);
  if (!guide) notFound();

  const idx = LILITH_SIGN_GUIDES.findIndex((l) => l.slug === guide.slug);
  const prevGuide = idx > 0 ? LILITH_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < LILITH_SIGN_GUIDES.length - 1
      ? LILITH_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.lilithZh}的禁忌暗面與野性吸引力是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.tabooShadowZh} ${guide.wildPowerZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.lilithZh}在2027丁未年有什麼情感與魅力突破？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.spark2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `How does ${guide.lilithEn} unlock its magnetic power in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.wildPowerEn} ${guide.spark2027En}`,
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
          <Link href="/almanac/lilith-signs" className="hover:underline">
            十二暗月莉莉絲
          </Link>
          <span className="text-[#52525b]">/</span>
          <span className="text-[#a1a1aa]">{guide.lilithZh}</span>
        </div>

        <header className="mb-10 border-b border-[#27272a] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest uppercase text-[#c9a96e] mb-3">
            <span>{guide.lilithEn}</span>
            <span className="text-[#52525b]">•</span>
            <span>{guide.magnetismBadgeZh}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-2">
            {guide.lilithZh}：{guide.titleZh}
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
              被規訓壓抑的禁忌暗面 · Taboo Shadow
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.tabooShadowZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.tabooShadowEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              覺醒後的致命野性張力 · Untamed Magnetic Power
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.wildPowerZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.wildPowerEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027丁未年魅力與關係引爆窗 · 2027 Magnetism Turning Point
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.spark2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.spark2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              雙人合盤與立願行動錨點 · Synastry &amp; Vow Anchor
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.bondHookZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.bondHookEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.lilithZh}疊加你的真太陽時八字桃花與偏財，篩出真正配得上你的同頻關係
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤莉莉絲看清致命吸引力的開關，東盤真太陽時合盤看清這段緣分能否走過十年大運。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/bond"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              開啟雙人合盤同頻 →
            </Link>
            <Link
              href="/decisions?tab=relationship"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              感情抉擇深度專刊
            </Link>
            <Link
              href="/vows"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              心願聖殿立願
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
              href={`/almanac/lilith-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.lilithZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/lilith-signs/${nextGuide.slug}`}
              className="text-[#c9a96e] hover:underline text-right"
            >
              {nextGuide.lilithZh} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </main>
  );
}
