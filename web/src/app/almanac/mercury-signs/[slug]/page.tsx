import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MERCURY_SIGN_GUIDES,
  getMercurySignGuide,
} from '@/lib/seo-mercury-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return MERCURY_SIGN_GUIDES.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getMercurySignGuide(slug);
  if (!guide) {
    return { title: '水星星座與八字思維決策 | Daimon' };
  }
  return {
    title: `${guide.signZh}（${guide.signEn}）× 八字印星食傷與2027水逆避坑 · Daimon`,
    description: `${guide.titleZh}：${guide.thinkStyleZh} ${guide.commEdgeZh}`,
    alternates: {
      canonical: `/almanac/mercury-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.signZh} · ${guide.titleZh} · Daimon`,
      description: guide.thinkStyleZh,
      url: `/almanac/mercury-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function MercurySignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getMercurySignGuide(slug);
  if (!guide) notFound();

  const idx = MERCURY_SIGN_GUIDES.findIndex((m) => m.slug === guide.slug);
  const prevGuide = idx > 0 ? MERCURY_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < MERCURY_SIGN_GUIDES.length - 1
      ? MERCURY_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.signZh}的思維天賦與溝通變現壁壘是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.thinkStyleZh} ${guide.commEdgeZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.signZh}在2027丁未年三次水逆期間該注意什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.dingWei2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `How does ${guide.signEn} keep contracts and decisions crisp in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.dingWei2027En} ${guide.clarityGuardEn}`,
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
          <Link href="/almanac/mercury-signs" className="hover:underline">
            十二水星星座
          </Link>
          <span className="text-[#52525b]">/</span>
          <span className="text-[#a1a1aa]">{guide.signZh}</span>
        </div>

        <header className="mb-10 border-b border-[#27272a] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest uppercase text-[#c9a96e] mb-3">
            <span>{guide.signEn}</span>
            <span className="text-[#52525b]">•</span>
            <span>{guide.dignityZh} ({guide.dignityEn})</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-2">
            {guide.signZh}：{guide.titleZh}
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
              思維決策風格 · Cognitive Architecture
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.thinkStyleZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.thinkStyleEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              溝通說服與品牌表達壁壘 · Communication &amp; Naming Edge
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.commEdgeZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.commEdgeEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027丁未年與三次水逆避坑策略 · 2027 Triple Mercury Rx Shield
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.dingWei2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.dingWei2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              清晰決策與合約防線 · Clarity &amp; Contract Guard
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.clarityGuardZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.clarityGuardEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.signZh}疊加你的真太陽時八字印星／食傷，鎖定2027簽約與變現窗口
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤水星看清你的思維武器，東盤八字鎖定2027三次水逆前後的進退節奏。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=career"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              事業／簽約擇時簡報 →
            </Link>
            <Link
              href="/naming"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              雙語品牌／個人起名
            </Link>
            <Link
              href="/almanac/eclipses-2027"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              2027水逆日曆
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
              href={`/almanac/mercury-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.signZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/mercury-signs/${nextGuide.slug}`}
              className="text-[#c9a96e] hover:underline text-right"
            >
              {nextGuide.signZh} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </main>
  );
}
