import type { Metadata } from 'next';
import Link from 'next/link';
import { MARS_SIGN_GUIDES } from '@/lib/seo-mars-signs';

export const metadata: Metadata = {
  title: '十二火星星座×八字七殺行動力與2027丁未出擊窗口全書 · Daimon',
  description:
    '西盤火星看你的爆發力、競爭風格與職業殺手鐧，東盤八字七殺羊刃與2027丁未火羊年鎖定最佳出擊月。完整拆解白羊至雙魚十二火星星座。',
  alternates: {
    canonical: '/almanac/mars-signs',
  },
  openGraph: {
    title: '十二火星星座×八字七殺行動力與2027出擊窗口 · Daimon',
    description:
      '東西合參看懂十二火星星座的執行天賦、事業優勢與2027丁未年防過勞策略。',
    url: '/almanac/mars-signs',
    type: 'website',
  },
};

export default function MarsSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二火星星座×八字行動力全書 | 12 Mars Signs × BaZi Drive & 2027 Strike Guide',
    description:
      'Bilingual East-West execution drive, career edge, and 2027 Ding-Wei strike timing guide for all 12 Mars Signs.',
    url: '/almanac/mars-signs',
    hasPart: MARS_SIGN_GUIDES.map((m) => ({
      '@type': 'Article',
      name: `${m.signZh} · ${m.titleZh}`,
      url: `/almanac/mars-signs/${m.slug}`,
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
          <span>12 Mars Signs × Eastern BaZi Action Drive</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            MARS DRIVE × BAZI SEVEN KILLINGS · 火星行動力與七殺破局
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二火星星座 × 八字七殺行動力全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            火星決定你「怎麼搶佔機會、扛壓能扛多久、靠什麼贏過對手」；對照東方八字的七殺、羊刃與傷官，就能精準校準你的事業殺手鐧，並在2027丁未雙火年把爆發力用在最值錢的窗口。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=career"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖我的事業／創業擇時簡報 →
            </Link>
            <Link
              href="/decisions?tab=annual"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              2027流年關鍵轉折專刊
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              免費查我的火星星座與真太陽時八字
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MARS_SIGN_GUIDES.map((m) => (
            <Link
              key={m.slug}
              href={`/almanac/mars-signs/${m.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{m.signEn}</span>
                  <span className="text-[#a1a1aa]">{m.dignityZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {m.signZh}：{m.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{m.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {m.actionDriveZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>2027出擊與防過勞詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想看你的火星落宮與八字十年大運在2027年如何疊加？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒免費校準真太陽時東西雙盤，鎖定2027最強出擊月與防守線。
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
