'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useLocale } from '@/components/LocaleProvider';
import { track } from '@/lib/analytics';

interface InvitePreview {
  valid: boolean;
  displayName: string;
  expiresAt: string;
}

export default function MatchInvitePage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const code = typeof params.code === 'string' ? params.code : '';
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/match/invite/${encodeURIComponent(code)}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('not-found');
        const data = (await response.json()) as InvitePreview;
        if (data.valid) {
          setPreview(data);
          track('relationship_view', { surface: 'match_invite_landing', valid: true });
        } else {
          setPreview(null);
        }
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setPreview(null);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [code]);

  return (
    <main className="min-h-[100dvh] flex items-center justify-center px-5 bg-pattern">
      <section className="max-w-sm w-full pillar-card p-7 text-center glow-gold-soft">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full border border-gold-500/40 bg-gold-500/10 flex items-center justify-center font-serif text-xl text-gold-300">
          契
        </div>
        {loading ? (
          <p className="text-paper-300/70 text-sm">
            {zh ? '正在核驗雙人合盤邀請…' : 'Verifying dual-chart invitation…'}
          </p>
        ) : preview ? (
          <>
            <p className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80 mb-2">
              {zh ? '雙盤時機同頻邀請' : 'DUAL-CHART TIMING INVITE'}
            </p>
            <h1 className="text-2xl font-serif text-paper-100 mb-3">
              {zh
                ? `${preview.displayName} 邀你共啟命盤羈絆`
                : `${preview.displayName} Invited You to Compare Clocks`}
            </h1>
            <p className="text-xs text-paper-300/70 leading-relaxed mb-4">
              {zh
                ? '連結中不包含對方的出生年月日時明文；輸入你的生日後，由真太陽時引擎即時合參雙方引力與十年大運同步率。'
                : 'Their raw birth details remain encrypted server-side. Enter your birthday to reveal your elemental chemistry and 10-year timing sync.'}
            </p>
            <div className="mb-5 px-3 py-2 rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] text-[11px] text-emerald-200 leading-relaxed">
              {zh
                ? '✦ 免費 10 秒真太陽時合參 · 新客免郵件再贈 +30 ✦ 靈犀積分'
                : '✦ Free 10s True Solar Bond Preview · +30 ✦ Free Credits on Sign-Up'}
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.vibrate?.(10);
                track('relationship_view', { surface: 'match_invite_cta' });
                router.push(`/bond?invite=${encodeURIComponent(code)}`);
              }}
              className="w-full min-h-[50px] rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-sm press-effect"
            >
              {zh ? '輸入我的生日 · 即刻免費揭曉 →' : 'Enter My Birthday · Reveal Free →'}
            </button>
            <p className="text-[11px] text-paper-300/45 mt-4">
              {zh ? '邀請 7 天內有效 · ' : 'Valid for 7 days · '}
              <Link href="/privacy" className="underline hover:text-gold-400">
                {zh ? '隱私說明' : 'Privacy'}
              </Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-serif text-paper-100 mb-2">
              {zh ? '邀請已過期或不存在' : 'Invitation Expired or Not Found'}
            </h1>
            <p className="text-xs text-paper-300/65 mb-6 leading-relaxed">
              {zh
                ? '你可以請對方重新生成邀請連結，或直接免費開啟你自己的雙人羈絆與真太陽時本命盤。'
                : 'Ask them for a fresh invite link, or start your own free Dual-Chart Bond & True Solar Chart.'}
            </p>
            <div className="space-y-2.5">
              <Link
                href="/bond"
                className="inline-flex items-center justify-center w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-sm press-effect"
              >
                {zh ? '免費開啟雙人羈絆星圖 →' : 'Open Dual-Chart Bond Free →'}
              </Link>
              <Link
                href="/launch?promo=DAIMON20"
                className="inline-flex items-center justify-center w-full min-h-[44px] rounded-xl border border-gold-500/35 text-gold-300 text-xs hover:bg-gold-500/10"
              >
                {zh ? '先免費排演本命盤並領 +30 ✦ 積分' : 'Claim Free Chart & +30 ✦ Credits'}
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
