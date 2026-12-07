'use client';

import { useState } from 'react';
import Link from 'next/link';
import { getProfile } from '@/lib/user-profile';
import { getAnonymousId, track } from '@/lib/analytics';
import { grantReferralBonusTurns } from '@/lib/subscription';

interface ChatPaywallProps {
  pendingQuestion?: string;
  turnsSpent?: number;
  locale?: string;
  onBonusUnlocked?: () => void;
}

export default function ChatPaywall({
  pendingQuestion,
  turnsSpent = 3,
  locale = 'zh-TW',
  onBonusUnlocked,
}: ChatPaywallProps) {
  const zh = locale === 'zh-TW';
  const returnUrl = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/reading',
  );
  const [inviting, setInviting] = useState(false);
  const [inviteNote, setInviteNote] = useState('');

  const handleViralInvite = async () => {
    if (inviting) return;
    setInviting(true);
    setInviteNote('');
    try {
      const profile = getProfile();
      const anonId = getAnonymousId();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      let sharePath = `/bond?ref=${encodeURIComponent(anonId.slice(0, 16))}`;

      if (profile) {
        const res = await fetch('/api/match/invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            anonymousId: anonId,
            person: {
              name: profile.name || (zh ? '摯友' : 'Friend'),
              year: profile.year,
              month: profile.month,
              day: profile.day,
              hour: profile.hour,
              gender: profile.gender,
            },
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { code?: string };
          if (data.code) {
            sharePath = `/match/invite/${data.code}`;
          }
        }
      }

      const fullUrl = `${origin}${sharePath}`;
      const shareText = zh
        ? `西方星盤看清你是誰，東方四柱鎖定何時出擊——點開看看我們當下的十年大運是否同頻：${fullUrl}`
        : `Western astrology reveals who you are; Eastern Four Pillars reveal when to move. Check if our 10-year clocks are in sync: ${fullUrl}`;

      let shared = false;
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({ title: 'Daimon · Dual-Chart Timing Sync', text: shareText, url: fullUrl });
          shared = true;
        } catch {
          // user dismissed share sheet
        }
      }

      if (shared || typeof window !== 'undefined') {
        track('share_created', { share_type: 'referral_invite', surface: 'chat_paywall' });
        const todayKey = `invite-share-${new Date().toISOString().slice(0, 10)}`;
        const granted = grantReferralBonusTurns(todayKey, 2);
        if (granted) {
          setInviteNote(
            zh
              ? '邀請函已就緒（' + sharePath + '），已為你即刻解鎖 +2 輪深度追問'
              : 'Invite ready (' + sharePath + ') — +2 complimentary deep turns unlocked now',
          );
          setTimeout(() => onBonusUnlocked?.(), 600);
        } else {
          setInviteNote(
            zh
              ? '專屬合盤路徑：' + sharePath
              : 'Your Dual-Chart invite path: ' + sharePath,
          );
        }
      }
    } catch {
      setInviteNote(zh ? '請稍後再試或前往羈絆星圖分享' : 'Please try again in a moment.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <section className="mt-4 rounded-2xl border border-gold-500/30 bg-gradient-to-b from-void-lighter to-void p-5 space-y-4">
      {pendingQuestion && (
        <div className="px-3.5 py-2.5 rounded-xl bg-gold-500/[0.06] border border-gold-500/20">
          <p className="text-[10px] text-paper-300/55 mb-0.5">
            {zh ? '已為你保留剛才的追問：' : 'Your pending question is saved:'}
          </p>
          <p className="text-xs text-gold-300 italic leading-relaxed">
            “{pendingQuestion.length > 72 ? `${pendingQuestion.slice(0, 72)}…` : pendingQuestion}”
          </p>
        </div>
      )}

      <div className="text-center space-y-1">
        <p className="text-[11px] font-mono text-gold-400/80">
          {zh ? `今日 ${turnsSpent} 輪免費守護靈推演已圓滿` : `${turnsSpent} Daily Complimentary Turns Completed`}
        </p>
        <h3 className="font-display text-base font-bold text-paper-100">
          {zh ? '繼續深挖這張命盤的時機細節' : 'Continue Your Synthesis Session'}
        </h3>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        <Link
          href={`/pay?sku=chat-pack&returnUrl=${returnUrl}`}
          className="block w-full py-3 rounded-xl border border-gold-500/35 text-gold-300 font-medium text-xs text-center hover:bg-gold-500/10 press-effect"
        >
          {zh ? '單次 30 輪對話包 ($4.99)' : '30-Turn Session Pack ($4.99)'}
        </Link>
        <Link
          href={`/pay?sku=sanctuary-month&returnUrl=${returnUrl}`}
          className="block w-full py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-xs text-center press-effect"
        >
          {zh ? '無限推演聖殿月卡 ($7.99/月)' : 'Unlimited Sanctuary ($7.99/mo)'}
        </Link>
      </div>

      <div className="pt-1 border-t border-white/[0.06]">
        <button
          type="button"
          onClick={handleViralInvite}
          disabled={inviting}
          className="w-full py-2.5 px-3 rounded-xl bg-white/[0.03] hover:bg-gold-500/[0.08] border border-white/10 hover:border-gold-500/30 text-xs text-paper-200/85 transition-all press-effect"
        >
          {inviting
            ? (zh ? '正在鑄造專屬合盤邀請函…' : 'Forging Dual-Chart Invite…')
            : (zh ? '✦ 或邀請 1 位好友合盤 · 即刻獲贈 +2 輪深度追問' : '✦ Or Invite 1 Friend to Bond · Unlock +2 Deep Turns Free')}
        </button>
        {inviteNote && (
          <p className="text-[11px] text-gold-300 text-center mt-2">{inviteNote}</p>
        )}
      </div>

      <p className="text-[10px] text-paper-300/50 text-center">
        {zh
          ? '支援優惠碼與 Apple Pay／信用卡安全結帳；訂閱隨時可一鍵取消。'
          : 'Promo codes, Apple Pay & cards supported via Stripe. Cancel anytime in one tap.'}
      </p>
    </section>
  );
}
