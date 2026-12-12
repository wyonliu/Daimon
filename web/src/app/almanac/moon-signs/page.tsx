import type { Metadata } from 'next';
import Link from 'next/link';
import { MOON_SIGN_GUIDES } from '@/lib/seo-moon-signs';

export const metadata: Metadata = {
  title: '十二月亮星座×八字日支情緒共鳴與2027丁未調候全書 · Daimon',
  description:
    '西盤月亮看潛意識安全感與依戀模式，東盤八字日支看夫妻宮與2027丁未火羊年情緒節奏。完整拆解白羊至雙魚十二月亮星座的愛情依戀、2027轉折點與五音調候儀式。',
  alternates: {
    canonical: '/almanac/moon-signs',
  },
  openGraph: {
    title: '十二月亮星座×八字日支情緒共鳴與2027調候全書 · Daimon',
    description:
      '東西合參看懂十二月亮星座的安全感密碼、親密合盤張力與2027丁未年情緒破局窗口。',
    url: '/almanac/moon-signs',
    type: 'website',
  },
};

export default function MoonSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二月亮星座×八字日支情緒共鳴全書 | 12 Moon Signs × BaZi Emotional & 2027 Guide',
    description:
      'Bilingual East-West emotional intelligence, attachment synastry, and 2027 Ding-Wei timing guide for all 12 Moon Signs.',
    url: '/almanac/moon-signs',
    hasPart: MOON_SIGN_GUIDES.map((m) => ({
      '@type': 'Article',
      name: `${m.signZh} · ${m.titleZh}`,
      url: `/almanac/moon-signs/${m.slug}`,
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
          <span>12 Moon Signs × Eastern BaZi Day Branch</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            EMOTIONAL ASTROLOGY × BAZI DAY BRANCH · 月亮星座與八字日支
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二月亮星座 × 八字日支情緒共鳴全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            太陽星座是你展示給世界的名片，月亮星座與東方八字日支（夫妻宮／內心根基）才決定你在親密關係裡如何尋求安全感、壓力之下怎麼自救。點擊你的月亮星座，查看2027丁未火羊年的情緒轉折與五音調候指南。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/bond"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              測一測我們月亮×八字合盤同頻度 →
            </Link>
            <Link
              href="/vows"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              進入心願聖殿 · 五音調候
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              免費查我的月亮星座與真太陽時八字
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MOON_SIGN_GUIDES.map((m) => (
            <Link
              key={m.slug}
              href={`/almanac/moon-signs/${m.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{m.signEn}</span>
                  <span className="text-[#a1a1aa]">{m.elementZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {m.signZh}：{m.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{m.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {m.emotionalCoreZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>2027調候與合盤詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              不知道自己的精確月亮星座與八字日支？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              月亮每兩天半換座一次，差一小時就可能換星座。輸入出生時間與地點，10秒校準真太陽時東西雙盤。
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
