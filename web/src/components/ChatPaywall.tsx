'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getProfile } from '@/lib/user-profile';
import { getAnonymousId, track } from '@/lib/analytics';
import { grantReferralBonusTurns } from '@/lib/subscription';
import { fetchCreditsState } from '@/lib/credits-client';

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
  const rawPath =
    typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/reading';
  const returnUrl = encodeURIComponent(rawPath);
  const [inviting, setInviting] = useState(false);
  const [inviteNote, setInviteNote] = useState('');
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  useEffect(() => {
    track('paywall_viewed', { surface: 'chat_paywall', turns_spent: turnsSpent });
    void fetchCreditsState().then((s) => {
      setSignedIn(Boolean(s?.signedIn));
      setRefCode(s?.wallet?.referralCode ?? null);
    });
  }, [turnsSpent]);

  const handleViralInvite = async () => {
    if (inviting) return;
    setInviting(true);
    setInviteNote('');
    try {
      const profile = getProfile();
      const anonId = getAnonymousId();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      let sharePath = refCode
        ? `/launch?ref=${encodeURIComponent(refCode)}&promo=DAIMON20`
        : `/bond?ref=${encodeURIComponent(anonId.slice(0, 16))}`;

      if (!refCode && profile) {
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
        ? `送你 +55 ✦ Daimon 靈犀積分（真太陽時八字 × 西方星盤），10 秒免費盲測你的 2026-2027 破局時機：${fullUrl}`
        : `Claim +55 ✦ free Daimon Credits (True Solar Time BaZi × Western Natal Astrolabe): ${fullUrl}`;

      let shared = false;
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({ title: 'Daimon · 靈犀邀請禮', text: shareText, url: fullUrl });
          shared = true;
        } catch {
          // user dismissed share sheet
        }
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText).catch(() => {});
        shared = true;
      }

      if (shared || typeof window !== 'undefined') {
        track('share_created', { share_type: 'referral_invite', surface: 'chat_paywall' });
        const todayKey = `invite-share-${new Date().toISOString().slice(0, 10)}`;
        const granted = grantReferralBonusTurns(todayKey, 2);
        if (granted) {
          setInviteNote(
            zh
              ? '邀請連結已複製，已即刻為你解鎖 +2 輪免費深度追問（好友註冊雙方再各得 +25✦）'
              : 'Invite copied — +2 complimentary deep turns unlocked now (+25✦ when friend joins)',
          );
          setTimeout(() => onBonusUnlocked?.(), 600);
        } else {
          setInviteNote(
            zh
              ? `邀請連結已複製：好友註冊雙方各得 +25 ✦ 靈犀積分`
              : `Invite copied: both of you earn +25 ✦ Credits upon signup`,
          );
        }
      }
    } catch {
      setInviteNote(zh ? '請稍後再試或前往帳戶金庫分享' : 'Please try again in a moment.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <section className="mt-4 rounded-2xl border border-gold-500/35 bg-gradient-to-b from-void-lighter to-void p-5 space-y-3.5">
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
          {zh ? `今日 ${turnsSpent} 輪免費基礎額度已用完` : `${turnsSpent} Daily Complimentary Turns Completed`}
        </p>
        <h3 className="font-display text-base font-bold text-paper-100">
          {zh ? '0 元領積分解鎖續聊，或用首發八折暢享' : 'Claim Free Credits or Unlock Unlimited'}
        </h3>
      </div>

      {signedIn === false && (
        <Link
          href={`/account?next=${returnUrl}`}
          className="block w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-400 via-gold-300 to-gold-400 text-[#09090B] font-bold text-xs text-center shadow-md press-effect"
        >
          {zh
            ? '✦ 免費註冊帳號立領 +30 ✦ 積分（即刻免費再聊 6 輪深度追問）→'
            : '✦ Free Sign-Up: Claim +30 ✦ Credits (6 More Deep Turns Now) →'}
        </Link>
      )}

      <div className="grid sm:grid-cols-2 gap-2.5">
        <Link
          href={`/pay?sku=chat-pack&promo=DAIMON20&returnUrl=${returnUrl}`}
          onClick={() => track('checkout_intent', { surface: 'chat_paywall', sku: 'chat-pack' })}
          className="block w-full py-3 rounded-xl border border-gold-500/35 text-gold-300 font-medium text-xs text-center hover:bg-gold-500/10 press-effect"
        >
          {zh ? '30 輪暢聊包 ($3.99 · 首發8折)' : '30-Turn Pack ($3.99 · 20% Off)'}
        </Link>
        <Link
          href={`/pay?sku=sanctuary-year&promo=DAIMON20&returnUrl=${returnUrl}`}
          onClick={() => track('checkout_intent', { surface: 'chat_paywall', sku: 'sanctuary-year' })}
          className="block w-full py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-xs text-center press-effect"
        >
          {zh ? '聖殿年卡無限聊 ($47.99/年 · 送300✦)' : 'Sanctuary Annual ($47.99/yr +300✦)'}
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
            ? (zh ? '正在生成專屬裂變邀請鏈…' : 'Forging Invite Link…')
            : (zh
                ? '✦ 分享邀請好友排盤：即刻贈 +2 輪，好友註冊雙方再各得 +25 ✦'
                : '✦ Share Invite: Unlock +2 Turns Now & Earn +25 ✦ Per Friend')}
        </button>
        {inviteNote && (
          <p className="text-[11px] text-gold-300 text-center mt-2">{inviteNote}</p>
        )}
      </div>
    </section>
  );
}
