import type { Metadata } from 'next';
import Link from 'next/link';
import { VENUS_SIGN_GUIDES } from '@/lib/seo-venus-signs';

export const metadata: Metadata = {
  title: '十二金星星座×八字桃花財運與2027丁未吸引密碼全書 · Daimon',
  description:
    '西盤金星看你的愛情磁場、審美偏好與吸金方式，東盤八字財星與桃花看2027丁未火羊年的變現與正緣窗口。完整拆解白羊至雙魚十二金星星座。',
  alternates: {
    canonical: '/almanac/venus-signs',
  },
  openGraph: {
    title: '十二金星星座×八字桃花財運與2027吸引密碼 · Daimon',
    description:
      '東西合參看懂十二金星星座的戀愛磁場、專屬賺錢路徑與2027丁未年合盤指南。',
    url: '/almanac/venus-signs',
    type: 'website',
  },
};

export default function VenusSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二金星星座×八字桃花財運全書 | 12 Venus Signs × BaZi Love & Wealth 2027 Guide',
    description:
      'Bilingual East-West love attraction, wealth magnetism, and 2027 Ding-Wei timing guide for all 12 Venus Signs.',
    url: '/almanac/venus-signs',
    hasPart: VENUS_SIGN_GUIDES.map((v) => ({
      '@type': 'Article',
      name: `${v.signZh} · ${v.titleZh}`,
      url: `/almanac/venus-signs/${v.slug}`,
    })),
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-[#f4efe6] px-5 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex flex-wrap items-center gap-3 text-xs tracking-wider uppercase text-[#c9a96e]">
          <Link href="/almanac" className="hover:underline">
            ← 返回曆書總覽 / Almanac
          </Link>
          <span className="text-[#52525b]">•</span>
          <span>12 Venus Signs × Eastern BaZi Love &amp; Wealth</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            VENUS MAGNETISM × BAZI WEALTH &amp; PEACH BLOSSOM · 金星桃花與財運
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二金星星座 × 八字財星桃花全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            在西方占星裡，金星同時掌管「愛情吸引力」與「金錢磁場」；對照東方八字的正偏財與桃花合局，就能精準看懂你天生靠什麼變現、容易吸引哪類伴侶，以及2027丁未火羊年的高光收割月。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/bond"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              測一測我們的金星×八字合盤同頻度 →
            </Link>
            <Link
              href="/decisions?tab=career"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              事業與財富抉擇簡報
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              免費查我的金星星座與真太陽時八字
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {VENUS_SIGN_GUIDES.map((v) => (
            <Link
              key={v.slug}
              href={`/almanac/venus-signs/${v.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{v.signEn}</span>
                  <span className="text-[#a1a1aa]">{v.dignityZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {v.signZh}：{v.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{v.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {v.loveMagnetZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>2027愛情與吸金詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想看金星與你的八字財星在2027年哪個月共振？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒校準真太陽時東西雙盤，免費查看你的金星落座、日主喜忌與十年大運。
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition shrink-0"
          >
            立即免費排盤 →
          </Link>
        </footer>
      </div>
    </main>
  );
}
