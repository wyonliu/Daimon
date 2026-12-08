'use client';

import { useState } from 'react';
import Link from 'next/link';
import { track } from '@/lib/analytics';

interface AlmanacShareBarProps {
  title: string;
  ctaHref?: string;
  ctaLabel?: string;
}

export default function AlmanacShareBar({
  title,
  ctaHref = '/launch?promo=DAIMON20',
  ctaLabel = '領取首發 8 折 + 免費排真太陽時盤 →',
}: AlmanacShareBarProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    const text = `${title} ｜ Daimon 東西合參本命時鐘 ${url}`;
    track('share_created', { share_type: 'almanac_share' });

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // user closed share sheet
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="rounded-2xl border border-gold-500/35 bg-gradient-to-r from-gold-500/12 via-white/[0.02] to-gold-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-0.5">
        <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 font-semibold block">
          ✦ LAUNCH WEEK PRIVILEGE · 首發週限時禮遇
        </span>
        <p className="text-xs text-paper-200/85">
          真太陽時排盤永久免費 · 全站深度專卷結帳自動享 8 折（碼 <span className="font-mono text-gold-300">DAIMON20</span>）
        </p>
      </div>
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => void handleShare()}
          className="px-3.5 py-2.5 rounded-xl border border-white/15 text-xs text-paper-200 hover:border-gold-500/45 hover:text-gold-300 transition-colors press-effect"
        >
          {copied ? '已複製連結' : '分享此卷 · Share'}
        </button>
        <Link
          href={ctaHref}
          className="flex-1 sm:flex-initial text-center px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] text-xs font-semibold press-effect"
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}
