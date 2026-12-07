'use client';

import { useState } from 'react';
import { BaziResult } from '@/lib/bazi/calculator';
import { ZodiacResult } from '@/lib/astro/zodiac';
import { generateNatalPoster, shareOrDownloadCanvas } from '@/lib/share-image';

interface ShareCardProps {
  bazi: BaziResult;
  zodiac: ZodiacResult;
  name: string;
  locale?: string;
}

export default function ShareCard({ bazi, zodiac, name, locale = 'zh-TW' }: ShareCardProps) {
  const zh = locale === 'zh-TW';
  const [copied, setCopied] = useState(false);
  const [rendering, setRendering] = useState(false);

  const elementColors: Record<string, string> = {
    Wood: '#6E9E75', Fire: '#C96A5B', Earth: '#B9935A', Metal: '#D4C5A9', Water: '#5B84B1',
  };
  const dayMasterColor = elementColors[bazi.dayMaster.elementEn] || '#C9A96E';

  const handleDownloadPoster = async () => {
    setRendering(true);
    try {
      const pillars = (bazi.hourKnown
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
          ]);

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
        currentDecade: bazi.currentDaYun ? `${bazi.currentDaYun.ganZhi} (${bazi.currentDaYun.startYear}–${bazi.currentDaYun.endYear})` : undefined,
        locale: zh ? 'zh-TW' : 'en',
      });
      await shareOrDownloadCanvas(canvas, `daimon-soul-card-${name}.png`);
    } finally {
      setRendering(false);
    }
  };

  const handleCopySummary = async () => {
    const pillars = `${bazi.year.stem}${bazi.year.branch} ${bazi.month.stem}${bazi.month.branch} ${bazi.day.stem}${bazi.day.branch}${bazi.hourKnown ? ` ${bazi.hour.stem}${bazi.hour.branch}` : ''}`;
    const text = zh
      ? `${name} · ${bazi.soulPrism.guardianTitleZh}\n${pillars} × ${zodiac.sunSign.name}\n白晝：${bazi.soulPrism.daylightAuraZh}\n暗夜：${bazi.soulPrism.midnightShadowZh}\n解讀你的時空座標 → https://daimon.quest`
      : `${name} · ${bazi.soulPrism.guardianTitleEn}\n${pillars} × ${zodiac.sunSign.name} Sun\nDaylight: ${bazi.soulPrism.daylightAuraEn}\n2 AM: ${bazi.soulPrism.midnightShadowEn}\nDecode yours → https://daimon.quest`;

    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="space-y-4 fade-in">
      <div
        className="relative overflow-hidden rounded-2xl p-6 sm:p-7 space-y-5"
        style={{
          background: 'linear-gradient(160deg, #09090B 0%, #121217 55%, #09090B 100%)',
          border: '1px solid rgba(201, 169, 110, 0.35)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.65), inset 0 1px 0 rgba(244,239,230,0.06)',
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[10px] tracking-[0.24em] uppercase text-gold-500/80 mb-1">
              DAIMON · NATAL SOUL PRISM
            </div>
            <div className="font-display text-xl font-bold text-paper-100">{name}</div>
            <div className="text-xs text-gold-400 mt-0.5">
              {zh ? bazi.soulPrism.guardianTitleZh : bazi.soulPrism.guardianTitleEn}
            </div>
          </div>
          <div
            className="w-12 h-12 rounded-xl border border-gold-500/30 bg-gold-500/10 flex items-center justify-center text-2xl chinese-char font-bold"
            style={{ color: dayMasterColor }}
          >
            {bazi.dayMaster.stem}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 py-2 border-y border-white/[0.07]">
          {(['year', 'month', 'day', 'hour'] as const).map((p) => {
            const pillar = bazi[p];
            const unknown = p === 'hour' && !bazi.hourKnown;
            return (
              <div key={p} className="text-center">
                <div className="text-[9px] uppercase tracking-widest text-paper-300/45 mb-1">
                  {p === 'year' ? (zh ? '年' : 'YR') : p === 'month' ? (zh ? '月' : 'MO') : p === 'day' ? (zh ? '日' : 'DAY') : (zh ? '時' : 'HR')}
                </div>
                <div className="text-lg chinese-char font-semibold text-paper-100">
                  {unknown ? '○' : `${pillar.stem}${pillar.branch}`}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <span className="text-[9px] tracking-[0.2em] uppercase text-gold-500/75 block mb-0.5">
              {zh ? '白晝氣場' : 'DAYLIGHT AURA'}
            </span>
            <p className="text-paper-100/90 leading-relaxed">
              {zh ? bazi.soulPrism.daylightAuraZh : bazi.soulPrism.daylightAuraEn}
            </p>
          </div>
          <div>
            <span className="text-[9px] tracking-[0.2em] uppercase text-gold-400 block mb-0.5">
              {zh ? '凌晨兩點暗面' : '2 AM SHADOW'}
            </span>
            <p className="text-paper-200/80 leading-relaxed">
              {zh ? bazi.soulPrism.midnightShadowZh : bazi.soulPrism.midnightShadowEn}
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-paper-300/50">
          <span>
            {zodiac.sunSign.name}{zodiac.moonSign ? ` · ${zodiac.moonSign.name} Moon` : ''}{zodiac.ascendant ? ` · ${zodiac.ascendant.sign} Asc` : ''}
          </span>
          <span className="font-mono tracking-[0.18em] text-gold-400">DAIMON.QUEST</span>
        </div>
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPoster}
          disabled={rendering}
          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold text-xs press-effect"
        >
          {rendering
            ? (zh ? '正在渲染高清 3:4 海報…' : 'Rendering 3:4 Poster…')
            : (zh ? '下載 3:4 靜奢靈魂海報（含掃碼印章）' : 'Download 3:4 Soul Card (IG / Story Ready)')}
        </button>
        <button
          type="button"
          onClick={handleCopySummary}
          className="px-4 py-3 rounded-xl border border-white/15 text-xs text-paper-200 hover:border-gold-500/40"
        >
          {copied ? (zh ? '已複製' : 'Copied') : (zh ? '複製文案' : 'Copy Text')}
        </button>
      </div>
    </div>
  );
}
