import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  SATURN_SIGN_GUIDES,
  getSaturnSignGuide,
} from '@/lib/seo-saturn-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return SATURN_SIGN_GUIDES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getSaturnSignGuide(slug);
  if (!guide) {
    return { title: '土星星座與土星回歸全解 | Daimon' };
  }
  return {
    title: `${guide.signZh}（${guide.signEn}）× 八字官殺與2027土星回歸 · Daimon`,
    description: `${guide.titleZh}：${guide.karmaLessonZh} ${guide.returnPivotZh}`,
    alternates: {
      canonical: `/almanac/saturn-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.signZh} · ${guide.titleZh} · Daimon`,
      description: guide.karmaLessonZh,
      url: `/almanac/saturn-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function SaturnSignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getSaturnSignGuide(slug);
  if (!guide) notFound();

  const idx = SATURN_SIGN_GUIDES.findIndex((s) => s.slug === guide.slug);
  const prevGuide = idx > 0 ? SATURN_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < SATURN_SIGN_GUIDES.length - 1
      ? SATURN_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.signZh}的核心人生功課與土星回歸轉折是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.karmaLessonZh} ${guide.returnPivotZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.signZh}在2027丁未年土星白羊週期如何破局？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.dingWei2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `How does ${guide.signEn} turn Saturn pressure into lasting authority in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.dingWei2027En} ${guide.masteryRuleEn}`,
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
          <Link href="/almanac/saturn-signs" className="hover:underline">
            十二土星星座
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
              核心業力功課與潛在護城河 · Karma Lesson &amp; Moat
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.karmaLessonZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.karmaLessonEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              29–30歲土星回歸關鍵轉折 · Saturn Return Pivot
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.returnPivotZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.returnPivotEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027丁未年土星白羊破局窗口 · 2027 Saturn-in-Aries Timing
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.dingWei2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.dingWei2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              把壓力煉成主權的修煉守則 · Mastery Rule
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.masteryRuleZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.masteryRuleEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.signZh}疊加你的真太陽時八字十年大運，看清未來十年起飛座標
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤土星標記你的人生大考，東盤八字大運精準告訴你哪一年熬出頭、哪一年該換賽道。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=annual"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              2027流年關鍵轉折專刊 →
            </Link>
            <Link
              href="/decisions?tab=career"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              事業／創業擇時簡報
            </Link>
            <Link
              href="/almanac/luck-pillars"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              十年大運交脫全解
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
              href={`/almanac/saturn-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.signZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/saturn-signs/${nextGuide.slug}`}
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
