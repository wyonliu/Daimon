'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAnalyticsConsent, setAnalyticsConsent, track } from '@/lib/analytics';
import { useLocale } from '@/components/LocaleProvider';

export default function PrivacyNotice() {
  const { locale } = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(getAnalyticsConsent() === 'unknown');
  }, []);

  if (!visible) return null;

  const choose = (granted: boolean) => {
    setAnalyticsConsent(granted ? 'granted' : 'denied');
    if (granted) track('analytics_consent', { enabled: true });
    setVisible(false);
  };

  return (
    <aside className="fixed inset-x-3 bottom-20 z-[70] mx-auto max-w-lg rounded-2xl border border-gold-500/25 bg-void-lighter/95 p-4 shadow-2xl backdrop-blur-xl">
      <p className="text-sm font-medium text-gray-200">
        {locale === 'zh-TW' ? '由你決定是否提供匿名使用資料' : 'You control anonymous product analytics'}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
        {locale === 'zh-TW'
          ? '同意後只記錄頁面與功能事件，不收集姓名、生日、命盤、日記或對話。你可隨時在設定中更改或刪除。'
          : 'If enabled, we record page and feature events only—never names, birth data, charts, journals, or conversations. Change or delete this anytime in Settings.'}
        {' '}<Link href="/privacy" className="text-gold-500 hover:underline">{locale === 'zh-TW' ? '詳情' : 'Details'}</Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => choose(false)} className="rounded-lg border border-gray-700 py-2 text-xs text-gray-400 hover:border-gray-600">
          {locale === 'zh-TW' ? '不要記錄' : 'No thanks'}
        </button>
        <button onClick={() => choose(true)} className="rounded-lg bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 py-2 text-xs font-semibold text-void">
          {locale === 'zh-TW' ? '同意匿名分析' : 'Allow analytics'}
        </button>
      </div>
    </aside>
  );
}
