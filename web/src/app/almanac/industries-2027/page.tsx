import type { Metadata } from 'next';
import Link from 'next/link';
import { INDUSTRY_2027_GUIDES } from '@/lib/seo-industries-2027';

export const metadata: Metadata = {
  title: '2027 丁未火羊年九運八大行業與財富賽道擇時年鑑 | Daimon',
  description:
    '西盤看清你是誰，東盤鎖定何時出擊。深度解析 2027 丁未年九紫離火雙峰與木星獅子→處女換座下，AI 算力、內容 IP、大健康、金融量化、晶片硬體、房產空間、情緒消費與跨境出海八大賽道的五行喜用與發力視窗。',
  alternates: { canonical: '/almanac/industries-2027' },
};

export default function Industries2027HubPage() {
  return (
    <main className="min-h-screen px-4 py-12 max-w-4xl mx-auto space-y-8 pb-24">
      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between">
          <Link href="/almanac" className="text-xs font-mono text-gold-400 hover:underline">
            ← 返回擇時年鑑 · Almanac Hub
          </Link>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            2027 PERIOD-9 INDUSTRIES · 九運丁未八大賽道
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          2027 九運丁未年八大行業與財富擇時年鑑
          <span className="block text-paper-100 text-xl sm:text-2xl mt-1">
            2027 Period-9 &amp; Ding-Wei Industry &amp; Wealth Timing Matrix
          </span>
        </h1>
        <p className="text-sm text-paper-300/80 leading-relaxed max-w-2xl">
          選錯行業再努力都是逆水行舟，選對賽道但踩錯流年月份仍會白燒資源。2027 丁未年是九紫離火由「講概念」轉向「驗收真實現金流」的分水嶺，點選你的目標賽道，結合真太陽時八字喜用神精準卡位。
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            10 秒排東西雙盤測五行喜用 →
          </Link>
          <Link
            href="/decisions?tab=career"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            事業轉折與財富窗口推演 →
          </Link>
          <Link
            href="/naming"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            品牌與公司喜用神起名 (/naming) →
          </Link>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        {INDUSTRY_2027_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/almanac/industries-2027/${g.slug}`}
            className="glass-card rounded-2xl p-5 border border-white/10 hover:border-gold-400/50 transition-all block space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gold-300">{g.nameZh}</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-gold-500/35 bg-gold-500/10 text-gold-200 shrink-0">
                {g.elementZh}
              </span>
            </div>
            <div className="text-[11px] font-mono text-paper-300/75">{g.nameEn}</div>
            <p className="text-xs text-paper-200/85 leading-relaxed line-clamp-3">{g.summaryZh}</p>
            <div className="text-[11px] text-gold-300/85 pt-1">
              發力視窗：{g.peakWindowZh}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
