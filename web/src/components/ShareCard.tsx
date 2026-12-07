'use client';

import { useMemo, useState } from 'react';
import { BaziResult } from '@/lib/bazi/calculator';
import { ZodiacResult } from '@/lib/astro/zodiac';
import {
  generateNatalPoster,
  generateQuoteCard,
  shareOrDownloadCanvas,
} from '@/lib/share-image';

interface ShareCardProps {
  bazi: BaziResult;
  zodiac: ZodiacResult;
  name: string;
  locale?: string;
}

export default function ShareCard({ bazi, zodiac, name, locale = 'zh-TW' }: ShareCardProps) {
  const zh = locale === 'zh-TW';
  const [cardMode, setCardMode] = useState<'manifesto' | 'astrolabe'>('manifesto');
  const [copied, setCopied] = useState(false);
  const [rendering, setRendering] = useState(false);

  const nextPeakWindow = useMemo(() => {
    const curYr = new Date().getFullYear();
    const upcoming = (bazi.annualTimeline || []).filter((y) => y.year >= curYr && y.year <= curYr + 4);
    if (upcoming.length === 0) return zh ? '當下三柱定錨期' : 'ACTIVE 3-PILLAR CORE';
    const best = [...upcoming].sort((a, b) => b.score - a.score)[0];
    return zh
      ? `下一道破局高峰：${best.year} ${best.ganZhi}年（${best.score}/100）`
      : `NEXT STRIKE WINDOW · ${best.year} (${best.score}/100)`;
  }, [bazi.annualTimeline, zh]);

  const handleDownloadPoster = async () => {
    setRendering(true);
    try {
      navigator.vibrate?.(10);
      if (cardMode === 'manifesto') {
        const quote = zh
          ? `${bazi.soulPrism.midnightShadowZh}\n\n「${nextPeakWindow}」`
          : `${bazi.soulPrism.midnightShadowEn}\n\n${nextPeakWindow}`;
        const canvas = await generateQuoteCard({
          quote,
          guardianTitle: zh
            ? `${bazi.soulPrism.guardianTitleZh} · 太陽${zodiac.sunSign.name}`
            : `${bazi.soulPrism.guardianTitleEn} · ${zodiac.sunSign.name.toUpperCase()} SUN`,
          userName: name,
          dateLabel: zh ? 'DAIMON · 凌晨兩點暗面籤' : 'DAIMON · 2 AM UNCUT MANIFESTO',
          locale: zh ? 'zh-TW' : 'en',
        });
        await shareOrDownloadCanvas(canvas, `daimon-2am-manifesto-${name}.png`);
      } else {
        const pillars = bazi.hourKnown
          ? [
              { label: zh ? '年' : 'YR', ganZhi: `${bazi.year.stem}${bazi.year.branch}`, elementEn: bazi.year.stemElementEn },
              { label: zh ? '月' : 'MO', ganZhi: `${bazi.month.stem}${bazi.month.branch}`, elementEn: bazi.month.stemElementEn },
              { label: zh ? '日' : 'DAY', ganZhi: `${bazi.day.stem}${bazi.day.branch}`, elementEn: bazi.day.stemElementEn },
              { label: zh ? '時' : 'HR', ganZhi: `${bazi.hour.stem}${bazi.hour.branch}`, elementEn: bazi.hour.stemElementEn },
            ]
          : [
              { label: zh ? '年' : 'YR', ganZhi: `${bazi.year.stem}${bazi.year.branch}`, elementEn: bazi.year.stemElementEn },
              { label: zh ? '月' : 'MO', ganZhi: `${bazi.month.stem}${bazi.month.branch}`, elementEn: bazi.month.stemElementEn },
              { label: zh ? '日' : 'DAY', ganZhi: `${bazi.day.stem}${bazi.day.branch}`, elementEn: bazi.day.stemElementEn },
            ];

        const canvas = await generateNatalPoster({
          userName: name,
          guardianTitle: zh ? bazi.soulPrism.guardianTitleZh : bazi.soulPrism.guardianTitleEn,
          dayMasterStem: bazi.dayMaster.stem,
          dayMasterElementEn: bazi.dayMaster.elementEn,
          sunSign: zodiac.sunSign.name,
          moonSign: zodiac.moonSign?.name,
          ascSign: zodiac.ascendant?.sign,
          pillars,
          daylightLine: zh ? bazi.soulPrism.daylightAuraZh : bazi.soulPrism.daylightAuraEn,
          midnightLine: zh ? bazi.soulPrism.midnightShadowZh : bazi.soulPrism.midnightShadowEn,
          currentDecade: bazi.currentDaYun
            ? `${bazi.currentDaYun.ganZhi} (${bazi.currentDaYun.startYear}–${bazi.currentDaYun.endYear})`
            : undefined,
          locale: zh ? 'zh-TW' : 'en',
        });
        await shareOrDownloadCanvas(canvas, `daimon-soul-card-${name}.png`);
      }
    } finally {
      setRendering(false);
    }
  };

  const handleCopySummary = async () => {
    const text = zh
      ? `「${bazi.soulPrism.midnightShadowZh}」\n${name} · ${bazi.soulPrism.guardianTitleZh}｜${nextPeakWindow}\n校準你的時空座標 → https://daimon.quest`
      : `“${bazi.soulPrism.midnightShadowEn}”\n${name} · ${bazi.soulPrism.guardianTitleEn} | ${nextPeakWindow}\nDecode your clock → https://daimon.quest`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4 py-2">
      {/* Mode Switcher: Viral Minimalist 2AM Manifesto vs Full Astrolabe */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl border border-white/10 bg-void/85">
        <button
          type="button"
          onClick={() => {
            navigator.vibrate?.(6);
            setCardMode('manifesto');
          }}
          className={`min-h-[40px] rounded-xl text-xs font-medium transition-all press-effect ${
            cardMode === 'manifesto'
              ? 'bg-gold-500/20 border border-gold-400/50 text-gold-200'
              : 'text-paper-300/60'
          }`}
        >
          {zh ? '✦ 暗金破圈毒舌籤' : '✦ 2 AM Viral Manifesto'}
        </button>
        <button
          type="button"
          onClick={() => {
            navigator.vibrate?.(6);
            setCardMode('astrolabe');
          }}
          className={`min-h-[40px] rounded-xl text-xs font-medium transition-all press-effect ${
            cardMode === 'astrolabe'
              ? 'bg-gold-500/20 border border-gold-400/50 text-gold-200'
              : 'text-paper-300/60'
          }`}
        >
          {zh ? '四柱星曆典藏卡' : 'Full Astrolabe Card'}
        </button>
      </div>

      {/* Live 3:4 Editorial Preview */}
      {cardMode === 'manifesto' ? (
        <section className="aspect-[3/4] w-full rounded-3xl border border-gold-500/35 bg-[#09090B] p-7 flex flex-col justify-between relative overflow-hidden glow-gold-soft">
          <div className="flex items-center justify-between text-[10px] tracking-[0.24em] uppercase text-gold-400/80">
            <span>DAIMON · 2 AM MIRROR</span>
            <span>{zodiac.sunSign.name.toUpperCase()}</span>
          </div>

          <div className="my-auto py-6 space-y-5">
            <div className="w-9 h-px bg-gold-400/55" />
            <p className="font-serif text-xl sm:text-2xl text-paper-100 leading-[1.45] tracking-tight">
              “{zh ? bazi.soulPrism.midnightShadowZh : bazi.soulPrism.midnightShadowEn}”
            </p>
            <p className="text-xs text-paper-300/60 leading-relaxed">
              {zh ? `白晝偽裝：${bazi.soulPrism.daylightAuraZh}` : `Daylight armor: ${bazi.soulPrism.daylightAuraEn}`}
            </p>
          </div>

          <div className="pt-4 border-t border-white/[0.08] flex items-end justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono tracking-[0.16em] uppercase text-gold-300">
                {nextPeakWindow}
              </div>
              <div className="text-xs text-paper-200/80 mt-1">
                {name} · {zh ? bazi.soulPrism.guardianTitleZh : bazi.soulPrism.guardianTitleEn}
              </div>
            </div>
            <span className="text-[10px] font-mono text-paper-300/45">daimon.quest</span>
          </div>
        </section>
      ) : (
        <section className="pillar-card p-6 space-y-5 glow-gold-soft">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400 block">
                {zh ? bazi.soulPrism.guardianTitleZh : bazi.soulPrism.guardianTitleEn}
              </span>
              <h3 className="font-serif text-xl text-paper-100 mt-0.5">{name}</h3>
            </div>
            <div className="text-right">
              <span className="text-2xl font-serif text-gold-300">{bazi.dayMaster.stem}</span>
              <span className="block text-[10px] text-paper-300/60">
                {bazi.dayMaster.elementEn} × {zodiac.sunSign.name}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { l: zh ? '年' : 'YR', gz: `${bazi.year.stem}${bazi.year.branch}` },
              { l: zh ? '月' : 'MO', gz: `${bazi.month.stem}${bazi.month.branch}` },
              { l: zh ? '日' : 'DAY', gz: `${bazi.day.stem}${bazi.day.branch}` },
              { l: zh ? '時' : 'HR', gz: bazi.hourKnown ? `${bazi.hour.stem}${bazi.hour.branch}` : '—' },
            ].map((p) => (
              <div key={p.l} className="rounded-xl bg-void/80 border border-white/[0.07] py-2.5">
                <span className="text-[10px] text-paper-300/50 block">{p.l}</span>
                <span className="font-serif text-base text-gold-200 mt-0.5 block">{p.gz}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-paper-200/85 leading-relaxed">
            {zh ? bazi.soulPrism.daylightAuraZh : bazi.soulPrism.daylightAuraEn}
          </p>
        </section>
      )}

      {/* Export Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => void handleDownloadPoster()}
          disabled={rendering}
          className="min-h-[48px] rounded-xl bg-gradient-to-r from-[#C9A96E] via-[#DEC18B] to-[#B89456] text-[#09090B] font-semibold text-xs press-effect disabled:opacity-50"
        >
          {rendering
            ? (zh ? '正在鑄造高清海報…' : 'Forging 3:4 Poster…')
            : (zh ? '保存／分享 3:4 海報' : 'Save / Share 3:4 Card')}
        </button>
        <button
          type="button"
          onClick={() => void handleCopySummary()}
          className="min-h-[48px] rounded-xl border border-gold-500/35 text-gold-300 text-xs font-medium hover:bg-gold-500/10 press-effect"
        >
          {copied ? (zh ? '✦ 金句已複製' : '✦ Copied') : (zh ? '複製破圈金句' : 'Copy Quote & Link')}
        </button>
      </div>
    </div>
  );
}
