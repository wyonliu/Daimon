'use client';

import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';

export default function PrivacyPage() {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const sections = zh
    ? [
        ['一、最小化資料原則', '你在 Daimon 輸入的出生時間與城市預設保存在本機設備，僅用於天文曆法排盤與自我覺察解讀計算。'],
        ['二、加密緩存與合盤邀請保護', '服務端解讀緩存採用 AES-256-GCM 加密；雙人合盤邀請連結僅保存 7 天過期的雜湊令牌，絕不在網址中暴露生日明文。'],
        ['三、零廣告追蹤與一鍵清除', '我們絕不出售個人資料或接入第三方廣告追蹤。你可隨時在「設置」中一鍵徹底清除本機與帳戶記錄。'],
      ]
    : [
        ['1. Data Minimization', 'Birth coordinates entered on Daimon are stored locally on your device by default and used strictly to compute astronomical calendars and self-reflection readings.'],
        ['2. Encrypted Caching & Invites', 'Server reading caches use AES-256-GCM encryption. Dual-Bond invite links store a hashed token expiring in 7 days and never expose raw birth timestamps in URLs.'],
        ['3. Zero Ad Tracking & Full Deletion', 'We never sell personal data or run third-party ad trackers. You can wipe local and account records in one tap from Settings.'],
      ];

  return (
    <main className="min-h-[100dvh] bg-pattern px-4 pt-6 pb-20 max-w-lg mx-auto">
      <div className="mb-6">
        <Link href="/" className="min-h-[44px] inline-flex items-center gap-1.5 text-xs tracking-wider uppercase text-paper-300/70 hover:text-gold-400">
          ← Daimon
        </Link>
      </div>
      <section className="pillar-card p-6 space-y-5">
        <h1 className="font-serif text-2xl text-paper-100">{zh ? '隱私保護政策' : 'Privacy Policy'}</h1>
        {sections.map(([h, b]) => (
          <div key={h} className="space-y-1.5">
            <h2 className="text-xs tracking-[0.16em] uppercase text-gold-300 font-medium">{h}</h2>
            <p className="text-xs text-paper-200/80 leading-relaxed">{b}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
