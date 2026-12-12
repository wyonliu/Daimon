import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MOON_SIGN_GUIDES,
  getMoonSignGuide,
} from '@/lib/seo-moon-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return MOON_SIGN_GUIDES.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getMoonSignGuide(slug);
  if (!guide) {
    return { title: '月亮星座與八字日支 | Daimon' };
  }
  return {
    title: `${guide.signZh}（${guide.signEn}）× 八字日支情緒與2027運勢 · Daimon`,
    description: `${guide.titleZh}：${guide.emotionalCoreZh} ${guide.dingWei2027Zh}`,
    alternates: {
      canonical: `/almanac/moon-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.signZh} · ${guide.titleZh} · Daimon`,
      description: guide.emotionalCoreZh,
      url: `/almanac/moon-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function MoonSignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getMoonSignGuide(slug);
  if (!guide) notFound();

  const idx = MOON_SIGN_GUIDES.findIndex((m) => m.slug === guide.slug);
  const prevGuide = idx > 0 ? MOON_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < MOON_SIGN_GUIDES.length - 1
      ? MOON_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.signZh}的安全感來源與親密依戀模式是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.emotionalCoreZh} ${guide.loveAttachmentZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.signZh}在2027丁未火羊年有哪些情緒與關係轉折點？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.dingWei2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `How does ${guide.signEn} restore emotional balance in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.dingWei2027En} ${guide.soothingRitualEn}`,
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
          <Link href="/almanac/moon-signs" className="hover:underline">
            十二月亮星座
          </Link>
          <span className="text-[#52525b]">/</span>
          <span className="text-[#a1a1aa]">{guide.signZh}</span>
        </div>

        <header className="mb-10 border-b border-[#27272a] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest uppercase text-[#c9a96e] mb-3">
            <span>{guide.signEn}</span>
            <span className="text-[#52525b]">•</span>
            <span>{guide.elementZh} ({guide.elementEn})</span>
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
              潛意識安全感密碼 · Emotional Core
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.emotionalCoreZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.emotionalCoreEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              親密依戀與合盤張力 · Love & Attachment
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.loveAttachmentZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.loveAttachmentEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027丁未火羊年情緒與關係轉折 · 2027 Timing
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.dingWei2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.dingWei2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              專屬五音調候儀式 · Soothing Ritual
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.soothingRitualZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.soothingRitualEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.signZh}與你的真太陽時八字日支合起來看，準確度倍增
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤月亮看懂內心需求，東盤八字鎖定正緣與破局年份。立即免費排盤，或邀約伴侶生成雙人十年同頻合盤。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/bond"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              雙人合盤同頻測算 →
            </Link>
            <Link
              href="/vows"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              心願聖殿 · 五音調候
            </Link>
            <Link
              href="/decisions?tab=relationship"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              感情抉擇簡報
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
              href={`/almanac/moon-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.signZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/moon-signs/${nextGuide.slug}`}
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
