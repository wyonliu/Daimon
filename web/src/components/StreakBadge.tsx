'use client';

import { useLocale } from '@/components/LocaleProvider';

/**
 * Compact streak pill — the daily-return habit signal.
 * Shows a flame + consecutive-day count. Dims to gray when the streak is 0.
 */
export default function StreakBadge({ streak, className = '' }: { streak: number; className?: string }) {
  const { t, locale } = useLocale();
  const alive = streak > 0;
  const title = locale === 'zh-TW'
    ? `連續打卡 ${streak} 天`
    : `${streak}-day streak`;

  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border transition-colors ${
        alive
          ? 'bg-gold-500/10 border-gold-500/25 text-gold-500'
          : 'bg-white/[0.03] border-gray-700/50 text-gray-500'
      } ${className}`}
    >
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill={alive ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={alive ? 0 : 1.5}>
        <path d="M12 2.5c.6 2.6 2.2 3.9 3.5 5.4 1.3 1.5 2.5 3.1 2.5 5.6a6 6 0 11-12 0c0-1.2.4-2.2 1-3 .2 1 .9 1.8 1.8 2.1-.3-1.8.3-3.7 1.4-5C12 11 11.4 8 12 2.5z" />
      </svg>
      <span className="font-display tabular-nums">{streak}</span>
      <span className="opacity-70">{t('ritual.streak.unit')}</span>
    </span>
  );
}
