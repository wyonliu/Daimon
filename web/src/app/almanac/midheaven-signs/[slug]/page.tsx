import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MIDHEAVEN_SIGN_GUIDES,
  getMidheavenSignGuide,
} from '@/lib/seo-midheaven-signs';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return MIDHEAVEN_SIGN_GUIDES.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getMidheavenSignGuide(slug);
  if (!guide) {
    return { title: '中天星座（MC）與事業天頂 | Daimon' };
  }
  return {
    title: `${guide.mcZh}（${guide.mcEn}）× 東方八字事業天頂與2027躍遷 · Daimon`,
    description: `${guide.titleZh}：${guide.careerArchetypeZh} ${guide.monetizationEdgeZh}`,
    alternates: {
      canonical: `/almanac/midheaven-signs/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.mcZh} · ${guide.titleZh} · Daimon`,
      description: guide.monetizationEdgeZh,
      url: `/almanac/midheaven-signs/${guide.slug}`,
      type: 'article',
    },
  };
}

export default async function MidheavenSignDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getMidheavenSignGuide(slug);
  if (!guide) notFound();

  const idx = MIDHEAVEN_SIGN_GUIDES.findIndex((m) => m.slug === guide.slug);
  const prevGuide = idx > 0 ? MIDHEAVEN_SIGN_GUIDES[idx - 1] : null;
  const nextGuide =
    idx >= 0 && idx < MIDHEAVEN_SIGN_GUIDES.length - 1
      ? MIDHEAVEN_SIGN_GUIDES[idx + 1]
      : null;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.mcZh}最適合什麼事業定位與高槓桿變現模式？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.careerArchetypeZh} ${guide.monetizationEdgeZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.mcZh}在2027丁未年有什麼事業躍遷機會？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: guide.pivot2027Zh,
        },
      },
      {
        '@type': 'Question',
        name: `What is the highest-leverage career path for ${guide.mcEn} in 2027?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.monetizationEdgeEn} ${guide.pivot2027En}`,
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
          <Link href="/almanac/midheaven-signs" className="hover:underline">
            十二中天星座（MC）
          </Link>
          <span className="text-[#52525b]">/</span>
          <span className="text-[#a1a1aa]">{guide.mcZh}</span>
        </div>

        <header className="mb-10 border-b border-[#27272a] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest uppercase text-[#c9a96e] mb-3">
            <span>{guide.mcEn}</span>
            <span className="text-[#52525b]">•</span>
            <span>{guide.callingBadgeZh}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-2">
            {guide.mcZh}：{guide.titleZh}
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
              天生社會角色與聲望原點 · Career Archetype
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.careerArchetypeZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.careerArchetypeEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              最高槓桿變現護城河 · High-Leverage Monetization
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.monetizationEdgeZh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.monetizationEdgeEn}</p>
          </div>

          <div className="rounded-2xl border border-[#27272a] bg-[#111114] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              2027丁未年事業躍遷窗口 · 2027 Career Pivot Timing
            </h2>
            <p className="text-[#e4e4e7] leading-relaxed mb-3">{guide.pivot2027Zh}</p>
            <p className="text-sm text-[#a1a1aa] leading-relaxed">{guide.pivot2027En}</p>
          </div>

          <div className="rounded-2xl border border-[#c9a96e]/40 bg-[#15130f] p-6">
            <h2 className="text-lg font-medium text-[#e6c98e] mb-3">
              真太陽時精準校準提醒 · True Solar Time Action Hook
            </h2>
            <p className="text-[#faf6ef] leading-relaxed mb-3">{guide.actionHookZh}</p>
            <p className="text-sm text-[#c9b99b] leading-relaxed">{guide.actionHookEn}</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#27272a] bg-[#111114] p-6">
          <h3 className="text-base font-medium text-[#faf6ef] mb-2">
            把{guide.mcZh}疊加你的真太陽時八字官殺與十年大運，鎖定2027最值錢的一步
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-5">
            西盤中天決定你的事業天花板，東盤真太陽時鎖定哪個季度跳槽、創業或提價勝率最高。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=career"
              className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖事業抉擇專刊 →
            </Link>
            <Link
              href="/naming"
              className="rounded-full border border-[#c9a96e]/60 px-4 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              品牌/個人雙語起名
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
              href={`/almanac/midheaven-signs/${prevGuide.slug}`}
              className="text-[#c9a96e] hover:underline"
            >
              ← {prevGuide.mcZh}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide ? (
            <Link
              href={`/almanac/midheaven-signs/${nextGuide.slug}`}
              className="text-[#c9a96e] hover:underline text-right"
            >
              {nextGuide.mcZh} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </main>
  );
}
