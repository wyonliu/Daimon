import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  VENUS_SIGN_GUIDES,
  getVenusSignGuide,
} from '@/lib/seo-venus-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return VENUS_SIGN_GUIDES.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getVenusSignGuide(slug);
  if (!guide) {
    return { title: '金星星座與八字財運 | Daimon' };
  }
  return {
    title: `${guide.signZh}（${guide.signEn}）× 八字桃花財運與2027運勢 · Daimon`,
    description: `${guide.titleZh}：${guide.loveMagnetZh} ${guide.wealthStyleZh}`,
    alternates: {
      canonical: `/almanac/venus-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.signZh} · ${guide.titleZh} · Daimon`,
      description: guide.loveMagnetZh,
      url: `/almanac/venus-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function VenusSignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getVenusSignGuide(slug);
  if (!guide) notFound();

  const idx = VENUS_SIGN_GUIDES.findIndex((v) => v.slug === guide.slug);
  const prevGuide = idx > 0 ? VENUS_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < VENUS_SIGN_GUIDES.length - 1
      ? VENUS_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.signZh}的愛情磁場與最合拍伴侶特質是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.loveMagnetZh} ${guide.synastryKeyZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.signZh}天生適合什麼樣的賺錢與變現路徑？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.wealthStyleZh,
        },
      },
      {
        '@type': 'Question',
        name: `What are the 2027 love and wealth opportunities for ${guide.signEn}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.dingWei2027En} ${guide.wealthStyleEn}`,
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
          <Link href="/almanac/venus-signs" className="hover:underline">
            十二金星星座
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
              愛情吸引力與桃花特質 · Love Magnetism
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.loveMagnetZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.loveMagnetEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              財富磁場與變現優勢 · Wealth Style
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.wealthStyleZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.wealthStyleEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027丁未火羊年愛情與吸金窗口 · 2027 Forecast
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.dingWei2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.dingWei2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              雙人合盤同頻密鑰 · Synastry Key
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.synastryKeyZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.synastryKeyEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.signZh}疊加你的真太陽時八字財星，鎖定2027精準窗口
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤金星看清你天生吸引什麼樣的愛與財，東盤八字鎖定哪個月該主動出擊。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/bond"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              雙人合盤同頻測算 →
            </Link>
            <Link
              href="/decisions?tab=career"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              事業與財富決策簡報
            </Link>
            <Link
              href="/decisions?tab=relationship"
              className="rounded-full border border-[#3f3f46] px-4 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              感情十字路口報告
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
              href={`/almanac/venus-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.signZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/venus-signs/${nextGuide.slug}`}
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
