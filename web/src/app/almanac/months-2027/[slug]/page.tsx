import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MONTHS_2027_GUIDES,
  getMonth2027Guide,
} from '@/lib/seo-months-2027';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return MONTHS_2027_GUIDES.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getMonth2027Guide(slug);
  if (!guide) {
    return { title: '2027流月曆 | Daimon' };
  }
  return {
    title: `${guide.pillarZh} ${guide.titleZh} | 2027丁未年流月擇時 · Daimon`,
    description: `${guide.solarTermWindowZh}（${guide.westTransitZh}）：${guide.summaryZh}`,
    alternates: {
      canonical: `/almanac/months-2027/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.pillarZh} · ${guide.titleZh} · Daimon`,
      description: guide.summaryZh,
      url: `/almanac/months-2027/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function Month2027DetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getMonth2027Guide(slug);
  if (!guide) notFound();

  const currentIdx = MONTHS_2027_GUIDES.findIndex((m) => m.slug === guide.slug);
  const prevGuide = currentIdx > 0 ? MONTHS_2027_GUIDES[currentIdx - 1] : null;
  const nextGuide =
    currentIdx >= 0 && currentIdx < MONTHS_2027_GUIDES.length - 1
      ? MONTHS_2027_GUIDES[currentIdx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `2027年${guide.pillarZh}（${guide.solarTermWindowZh}）的整體運勢與節奏是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.summaryZh,
        },
      },
      {
        '@type': 'Question',
        name: `2027年${guide.pillarZh}適合做哪些事業與財富決策？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.careerWealthZh,
        },
      },
      {
        '@type': 'Question',
        name: `What is the key action and pitfall to watch in ${guide.pillarEn} (${guide.solarTermWindowEn})?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.keyActionEn} Watch out: ${guide.pitfallGuardEn}`,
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
          <Link href="/almanac/months-2027" className="hover:underline">
            2027十二流月
          </Link>
          <span className="text-[#52525b]">/</span>
          <span className="text-[#a1a1aa]">{guide.pillarZh}</span>
        </div>

        <header className="mb-10 border-b border-[#27272a] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest uppercase text-[#c9a96e] mb-3">
            <span>MONTH {String(guide.monthIndex).padStart(2, '0')} / 12</span>
            <span className="text-[#52525b]">•</span>
            <span>{guide.pillarEn}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-2">
            {guide.pillarZh}：{guide.titleZh}
          </h1>
          <p className="text-sm text-[#c9a96e] mb-4">{guide.titleEn}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#d4d4d8]">
            <div className="rounded-xl border border-[#27272a] bg-[#111114] px-4 py-3">
              <div className="text-[#71717a] mb-1">節氣窗口 · Solar Window</div>
              <div className="font-medium text-[#faf6ef]">{guide.solarTermWindowZh}</div>
              <div className="text-[#a1a1aa] mt-0.5">{guide.solarTermWindowEn}</div>
            </div>
            <div className="rounded-xl border border-[#27272a] bg-[#111114] px-4 py-3">
              <div className="text-[#71717a] mb-1">西方行運 · Western Transit</div>
              <div className="font-medium text-[#faf6ef]">{guide.westTransitZh}</div>
              <div className="text-[#a1a1aa] mt-0.5">{guide.westTransitEn}</div>
            </div>
          </div>
        </header>

        <section className="space-y-6">
          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              本月氣場總論 · Monthly Overview
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.summaryZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.summaryEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              事業與財富窗口 · Career & Wealth
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.careerWealthZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.careerWealthEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              感情與合盤節奏 · Love & Bonds
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.loveBondZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.loveBondEn}</p>
          </div>

          <div className="rounded-2xl border border-[#3f2a2a] bg-[#161012] p-6">
            <h2 className="text-lg font-medium text-[#f59e8b] mb-3">
              避坑提醒 · Pitfall Guard
            </h2>
            <p className="text-[#f4e8e6] leading-relaxed mb-3">{guide.pitfallGuardZh}</p>
            <p className="text-sm text-[#c7a9a5] leading-relaxed">{guide.pitfallGuardEn}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              本月關鍵一動 · Key Action
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.keyActionZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.keyActionEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            結合你的真太陽時命盤，精準定位{guide.pillarZh}的個人落宮
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            流月天時相同，但落在每個人的日主喜忌與星盤宮位截然不同。立即排盤或解鎖2027流年轉折點決策簡報。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=annual"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖2027流年轉折點報告 →
            </Link>
            <Link
              href="/"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              免費真太陽時排盤
            </Link>
            <Link
              href="/bond"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              雙人合盤
            </Link>
            <Link
              href="/vows"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              心願聖殿
            </Link>
          </div>
        </section>

        <nav className="mt-10 pt-6 border-t border-[#27272a] flex items-center justify-between gap-4 text-sm">
          {prevGuide ? (
            <Link
              href={`/almanac/months-2027/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.pillarZh} · {prevGuide.titleZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/months-2027/${nextGuide.slug}`}
              className="text-[#c9a96e] hover:underline text-right"
            >
              {nextGuide.pillarZh} · {nextGuide.titleZh} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </main>
  );
}
