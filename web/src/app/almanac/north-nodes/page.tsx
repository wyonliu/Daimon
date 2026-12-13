import type { Metadata } from 'next';
import Link from 'next/link';
import { NORTH_NODE_GUIDES } from '@/lib/seo-north-nodes';

export const metadata: Metadata = {
  title: '十二北交點星座×東方八字天命與2027水瓶獅子交點軸全書 · Daimon',
  description:
    '西盤北交點與南交點揭示你的今生天命與前世舒適圈陷阱，東盤八字喜用神與2027水瓶—獅子交點軸日月食鎖定命運轉折窗。完整拆解白羊至雙魚十二北交點。',
  alternates: {
    canonical: '/almanac/north-nodes',
  },
  openGraph: {
    title: '十二北交點星座×八字天命與2027交點軸全書 · Daimon',
    description:
      '東西合參看懂十二北交點的人生召喚、南交點舒適圈陷阱與2027水瓶—獅子日月食天命轉折。',
    url: '/almanac/north-nodes',
    type: 'website',
  },
};

export default function NorthNodesHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二北交點星座×東方八字天命全書 | 12 North Node Signs × BaZi Destiny & 2027 Nodal Axis',
    description:
      'Bilingual East-West North Node calling, South Node comfort trap, and 2027 Aquarius-Leo nodal shift guide for all 12 North Node signs.',
    url: '/almanac/north-nodes',
    hasPart: NORTH_NODE_GUIDES.map((n) => ({
      '@type': 'Article',
      name: `${n.nodeZh} · ${n.titleZh}`,
      url: `/almanac/north-nodes/${n.slug}`,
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
          <span>12 North Node Signs × Eastern BaZi Destiny Axis</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            NORTH NODE DESTINY × BAZI USEFUL GOD · 北交點天命與南交舒適圈
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二北交點星座 × 東方八字天命與2027交點軸全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            南交點是你太熟悉卻越待越消耗的舊劇本，北交點是你跨出去就豁然開朗的今生天命；對照東方八字喜用神與2027水瓶—獅子交點軸日月食，看清這輩子真正讓你開掛的進化方向。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/vows"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              進入心願聖殿 · 鎖定天命立願 →
            </Link>
            <Link
              href="/decisions?tab=annual"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              2027流年關鍵轉折專刊
            </Link>
            <Link
              href="/almanac/eclipses-2027"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              2027水瓶獅子日月食時間表
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {NORTH_NODE_GUIDES.map((n) => (
            <Link
              key={n.slug}
              href={`/almanac/north-nodes/${n.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{n.nodeEn}</span>
                  <span className="text-[#a1a1aa]">{n.southNodeZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {n.nodeZh}：{n.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{n.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {n.destinyCallZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>2027交點轉折與立願詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想精準查出你的北交點星座、八字喜用神與2027天命顯化窗口？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒免費校準真太陽時東西雙盤，告別舊舒適圈內耗。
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
