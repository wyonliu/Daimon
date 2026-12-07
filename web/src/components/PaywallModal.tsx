'use client';

import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';

interface PaywallModalProps {
  onDismiss: () => void;
  readingsUsed?: number;
  maxReadings?: number;
  chartPattern?: string;
  branchClashes?: number;
}

export default function PaywallModal({
  onDismiss,
  readingsUsed = 2,
  maxReadings = 2,
  chartPattern,
}: PaywallModalProps) {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const returnUrl = encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname : '/reading');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 fade-in">
      <button className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onDismiss} aria-label="Close" />
      <section className="relative max-w-md w-full rounded-2xl border border-gold-500/35 bg-gradient-to-b from-void-lighter to-void p-6 sm:p-8 slide-up space-y-5">
        <button onClick={onDismiss} className="absolute top-4 right-4 text-paper-300/50 hover:text-paper-100" aria-label="Close">×</button>
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-gold-500/12 border border-gold-500/30 flex items-center justify-center">
            <span className="text-xl chinese-char text-gold-400">聖</span>
          </div>
          <p className="text-[11px] font-mono text-gold-400/80">
            {zh ? `今日免費深度額度已用 ${readingsUsed}/${maxReadings}` : `${readingsUsed}/${maxReadings} Complimentary Readings Used`}
          </p>
          <h2 className="font-display text-xl font-bold text-paper-100">
            {zh ? '開啟無限守護靈推演與全週期大運' : 'Enter Daimon Sanctuary'}
          </h2>
          <p className="text-xs text-paper-300/65 leading-relaxed">
            {zh
              ? '排盤真值永久免費開放；升級聖殿會員即可解鎖無限輪次守護靈問答、80 年大運流年時間軸與全部合盤暗礁報告。'
              : 'Deterministic charts remain free forever. Join Sanctuary for unlimited Guardian synthesis, full 80-year timing scrubbers, and all Bond dossiers.'}
          </p>
        </div>

        {chartPattern && (
          <p className="rounded-xl border border-gold-500/20 bg-gold-500/[0.06] p-3 text-xs text-gold-300 text-center">
            {zh ? `本命格局：${chartPattern}` : `Natal Pattern: ${chartPattern}`}
          </p>
        )}

        <div className="space-y-2.5">
          <Link
            href={`/pay?sku=sanctuary-year&returnUrl=${returnUrl}`}
            className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-xs text-center press-effect"
          >
            {zh ? '聖殿年卡 $59.99／年（折合 $4.99/月）' : 'Sanctuary Annual · $59.99/yr ($4.99/mo)'}
          </Link>
          <Link
            href={`/pay?sku=sanctuary-month&returnUrl=${returnUrl}`}
            className="block w-full py-3 rounded-xl border border-gold-500/35 text-gold-300 font-medium text-xs text-center hover:bg-gold-500/10"
          >
            {zh ? '靈活月卡 $7.99／月（隨時一鍵取消）' : 'Flexible Monthly · $7.99/mo (Cancel Anytime)'}
          </Link>
          <button onClick={onDismiss} className="w-full py-2 text-xs text-paper-300/50 hover:text-paper-200">
            {zh ? '明日再使用免費額度' : 'Continue Tomorrow on Free Tier'}
          </button>
        </div>
      </section>
    </div>
  );
}
