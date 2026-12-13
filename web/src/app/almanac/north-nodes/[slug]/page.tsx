import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  NORTH_NODE_GUIDES,
  getNorthNodeGuide,
} from '@/lib/seo-north-nodes';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return NORTH_NODE_GUIDES.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getNorthNodeGuide(slug);
  if (!guide) {
    return { title: '北交點星座與今生天命 | Daimon' };
  }
  return {
    title: `${guide.nodeZh}（${guide.nodeEn}）× 東方八字天命與2027交點轉折 · Daimon`,
    description: `${guide.titleZh}：${guide.destinyCallZh} ${guide.comfortTrapZh}`,
    alternates: {
      canonical: `/almanac/north-nodes/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.nodeZh} · ${guide.titleZh} · Daimon`,
      description: guide.destinyCallZh,
      url: `/almanac/north-nodes/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function NorthNodeDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getNorthNodeGuide(slug);
  if (!guide) notFound();

  const idx = NORTH_NODE_GUIDES.findIndex((n) => n.slug === guide.slug);
  const prevGuide = idx > 0 ? NORTH_NODE_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < NORTH_NODE_GUIDES.length - 1
      ? NORTH_NODE_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.nodeZh}的今生天命與南交點舒適圈陷阱是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.comfortTrapZh} ${guide.destinyCallZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.nodeZh}在2027水瓶—獅子交點軸有什麼命運轉折？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.dingWei2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `How does ${guide.nodeEn} anchor intentions and align with destiny in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.dingWei2027En} ${guide.vowAnchorEn}`,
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
          <Link href="/almanac/north-nodes" className="hover:underline">
            十二北交點星座
          </Link>
          <span className="text-[#52525b]">/</span>
          <span className="text-[#a1a1aa]">{guide.nodeZh}</span>
        </div>

        <header className="mb-10 border-b border-[#27272a] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest uppercase text-[#c9a96e] mb-3">
            <span>{guide.nodeEn}</span>
            <span className="text-[#52525b]">•</span>
            <span>{guide.southNodeZh} ({guide.southNodeEn})</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-2">
            {guide.nodeZh}：{guide.titleZh}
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
              南交點舊劇本陷阱 · South Node Comfort Trap
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.comfortTrapZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.comfortTrapEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              今生北交點天命召喚 · North Node Destiny Calling
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.destinyCallZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.destinyCallEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027水瓶—獅子交點軸轉折窗口 · 2027 Nodal Shift Timing
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.dingWei2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.dingWei2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              心願聖殿顯化立願錨點 · Vow Sanctuary Anchor
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.vowAnchorZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.vowAnchorEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.nodeZh}疊加你的真太陽時八字喜用神，用五音天時立下2027核心之願
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤北交點指明你的進化座標，東盤真太陽時鎖定哪個節氣與時辰最容易顯化落地。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/vows"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              心願聖殿免費立願 →
            </Link>
            <Link
              href="/decisions?tab=annual"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              2027流年轉折專刊
            </Link>
            <Link
              href="/almanac/eclipses-2027"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              2027日月食指南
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
              href={`/almanac/north-nodes/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.nodeZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/north-nodes/${nextGuide.slug}`}
              className="text-[#c9a96e] hover:underline text-right"
            >
              {nextGuide.nodeZh} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </main>
  );
}
