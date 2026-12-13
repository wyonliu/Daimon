import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MARS_SIGN_GUIDES,
  getMarsSignGuide,
} from '@/lib/seo-mars-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return MARS_SIGN_GUIDES.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getMarsSignGuide(slug);
  if (!guide) {
    return { title: '火星星座與八字行動力 | Daimon' };
  }
  return {
    title: `${guide.signZh}（${guide.signEn}）× 八字七殺行動力與2027爆發月 · Daimon`,
    description: `${guide.titleZh}：${guide.actionDriveZh} ${guide.careerEdgeZh}`,
    alternates: {
      canonical: `/almanac/mars-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.signZh} · ${guide.titleZh} · Daimon`,
      description: guide.actionDriveZh,
      url: `/almanac/mars-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function MarsSignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getMarsSignGuide(slug);
  if (!guide) notFound();

  const idx = MARS_SIGN_GUIDES.findIndex((m) => m.slug === guide.slug);
  const prevGuide = idx > 0 ? MARS_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < MARS_SIGN_GUIDES.length - 1
      ? MARS_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.signZh}的核心行動力與事業殺手鐧是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.actionDriveZh} ${guide.careerEdgeZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.signZh}在2027丁未火羊年哪幾個月最適合出擊？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.dingWei2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `How does ${guide.signEn} prevent burnout while peaking in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.dingWei2027En} ${guide.burnoutGuardEn}`,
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
          <Link href="/almanac/mars-signs" className="hover:underline">
            十二火星星座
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
              核心執行驅動力 · Action Drive
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.actionDriveZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.actionDriveEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              事業賽道與競爭壁壘 · Career Edge
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.careerEdgeZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.careerEdgeEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027丁未火羊年出擊窗口 · 2027 Strike Timing
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.dingWei2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.dingWei2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              防過勞與能量續航守則 · Burnout Guard
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.burnoutGuardZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.burnoutGuardEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.signZh}疊加你的真太陽時八字七殺／大運，鎖定2027必勝窗口
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤火星看清你的打法與耐力，東盤八字鎖定哪幾個月出擊事半功倍。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=career"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              事業／創業擇時簡報 →
            </Link>
            <Link
              href="/decisions?tab=annual"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              2027流年轉折專刊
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
              href={`/almanac/mars-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.signZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/mars-signs/${nextGuide.slug}`}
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
