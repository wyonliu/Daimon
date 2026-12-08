'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAnalyticsConsent, setAnalyticsConsent, track } from '@/lib/analytics';
import { useLocale } from '@/components/LocaleProvider';

const CONVERSION_CRITICAL_PATHS = new Set(['/', '/launch', '/pay', '/pricing', '/reading', '/success']);

export default function PrivacyNotice() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(getAnalyticsConsent() === 'unknown');
  }, []);

  if (!visible || CONVERSION_CRITICAL_PATHS.has(pathname || '')) return null;

  const choose = (granted: boolean) => {
    setAnalyticsConsent(granted ? 'granted' : 'denied');
    if (granted) track('analytics_consent', { enabled: true });
    setVisible(false);
  };

  return (
    <aside className="fixed inset-x-3 bottom-20 z-[60] mx-auto max-w-md rounded-xl border border-white/10 bg-void-lighter/95 px-3.5 py-2.5 shadow-xl backdrop-blur-xl flex items-center justify-between gap-2.5">
      <p className="text-[11px] leading-snug text-paper-300/75">
        {locale === 'zh-TW'
          ? '僅使用無 Cookie 匿名功能統計（不記錄生辰與對話）。'
          : 'Cookie-free anonymous telemetry only (never birth data or chats).'}
        {' '}
        <Link href="/privacy" className="text-gold-400 hover:underline">
          {locale === 'zh-TW' ? '私隱' : 'Privacy'}
        </Link>
      </p>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          type="button"
          onClick={() => choose(false)}
          className="rounded-lg border border-white/10 px-2 py-1 text-[11px] text-paper-300/60 hover:text-paper-100"
        >
          {locale === 'zh-TW' ? '關閉' : 'Opt out'}
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className="rounded-lg bg-gold-500/20 border border-gold-500/45 px-2.5 py-1 text-[11px] font-semibold text-gold-200"
        >
          {locale === 'zh-TW' ? '好' : 'OK'}
        </button>
      </div>
    </aside>
  );
}
