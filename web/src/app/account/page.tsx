'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { getAnonymousId, track } from '@/lib/analytics';
import { getStoredAttribution } from '@/lib/attribution';
import { OFFERS } from '@/lib/pay-offers';
import {
  hasSkuAccess,
  isSanctuaryMember,
  recordVerifiedPurchase,
  syncServerEntitlements,
} from '@/lib/entitlements-client';
import {
  ClientWalletSummary,
  fetchCreditsState,
  notifyWalletUpdated,
} from '@/lib/credits-client';
import { getProfile, saveProfile, UserProfile } from '@/lib/user-profile';
import { getSoulMemories, SoulMemoryItem } from '@/lib/soul-memory';
import { loadBondRoster, BondRosterPerson } from '@/lib/bond-roster';

type AuthTab = 'register' | 'login' | 'recover';

const REDEEMABLE_SKUS: Array<{ sku: string; cost: number; href: string }> = [
  { sku: 'bond-deep', cost: 100, href: '/bond' },
  { sku: 'relationship-crossroads', cost: 120, href: '/decisions?tab=relationship' },
  { sku: 'chat-pack', cost: 150, href: '/reading' },
  { sku: 'annual-pivot', cost: 150, href: '/reading' },
  { sku: 'career-pivot', cost: 180, href: '/decisions?tab=career' },
  { sku: 'naming-atelier', cost: 220, href: '/decisions?tab=naming' },
];

async function syncCloudProfileAfterAuth(): Promise<void> {
  try {
    const res = await fetch('/api/account/profile', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as {
      profile?: {
        profile?: UserProfile | null;
        soulMemories?: SoulMemoryItem[];
        bondRoster?: BondRosterPerson[];
      } | null;
    };
    const localProfile = getProfile();
    if (!localProfile && data.profile?.profile) {
      saveProfile(data.profile.profile);
    }
    const mergedPayload = {
      profile: localProfile || data.profile?.profile || null,
      soulMemories: getSoulMemories().length > 0 ? getSoulMemories() : (data.profile?.soulMemories || []),
      bondRoster: loadBondRoster().length > 0 ? loadBondRoster() : (data.profile?.bondRoster || []),
      syncedAt: new Date().toISOString(),
    };
    await fetch('/api/account/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mergedPayload),
    });
  } catch {
    // non-blocking cloud sync
  }
}

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const nextUrl = searchParams.get('next') || '';
  const safeNext = nextUrl.startsWith('/') && !nextUrl.startsWith('//') ? nextUrl : '';

  const [loadingInit, setLoadingInit] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [wallet, setWallet] = useState<ClientWalletSummary | null>(null);

  const [authTab, setAuthTab] = useState<AuthTab>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [referralInput, setReferralInput] = useState('');
  const [recoveryInput, setRecoveryInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [freshRecoveryKey, setFreshRecoveryKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [redeemingSku, setRedeemingSku] = useState<string | null>(null);

  const refreshState = async () => {
    const state = await fetchCreditsState();
    if (state?.signedIn && state.user && state.wallet) {
      setSignedIn(true);
      setUserEmail(state.user.email);
      setWallet(state.wallet);
    } else {
      setSignedIn(false);
      setUserEmail(null);
      setWallet(null);
    }
    setLoadingInit(false);
  };

  useEffect(() => {
    const refFromUrl = searchParams.get('ref') || getStoredAttribution()?.ref || '';
    if (refFromUrl && /^DM[A-Z0-9]{5,10}$/i.test(refFromUrl.trim())) {
      setReferralInput(refFromUrl.trim().toUpperCase());
    }
    void refreshState();
  }, [searchParams]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setToast('');
    setSubmitting(true);
    try {
      navigator.vibrate?.(10);
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: authTab === 'login' ? 'login' : 'register',
          email: email.trim().toLowerCase(),
          password,
          anonymousId: getAnonymousId(),
          referralCode: referralInput.trim().toUpperCase() || undefined,
          locale,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        action?: 'registered' | 'signed_in';
        error?: string;
        user?: { email: string };
        recoveryKey?: string | null;
        referralBonusApplied?: boolean;
        wallet?: ClientWalletSummary;
        entitlements?: Array<{ sku: string; orderId?: string }>;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || (zh ? '認證失敗，請檢查郵箱與密碼' : 'Authentication failed'));
        setSubmitting(false);
        return;
      }

      for (const ent of data.entitlements || []) {
        if (ent?.sku) recordVerifiedPurchase(ent.sku, ent.orderId);
      }
      if (data.recoveryKey) {
        setFreshRecoveryKey(data.recoveryKey);
      }
      setSignedIn(true);
      setUserEmail(data.user?.email ?? email);
      if (data.wallet) setWallet(data.wallet);
      notifyWalletUpdated();
      void syncServerEntitlements();
      void syncCloudProfileAfterAuth();

      track(data.action === 'registered' ? 'account_registered' : 'account_signed_in', {
        referral_applied: Boolean(data.referralBonusApplied),
      });

      if (data.action === 'registered') {
        setToast(
          data.referralBonusApplied
            ? (zh ? '✦ 註冊成功！迎新 +30 ✦ 與好友邀請 +25 ✦（共 55 ✦）已入帳' : '✦ Welcome! +55 ✦ credited to your wallet.')
            : (zh ? '✦ 註冊成功！迎新禮 +30 ✦ 靈犀積分已入帳' : '✦ Welcome! +30 ✦ Credits added to your wallet.'),
        );
      } else {
        setToast(zh ? '✦ 歡迎回來，跨設備金庫與積分已同步' : '✦ Welcome back! Cloud vault & credits synced.');
        if (safeNext) {
          router.push(safeNext);
        }
      }
    } catch {
      setError(zh ? '網絡連接異常，請重試' : 'Network error, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          recoveryKey: recoveryInput.trim(),
          newPassword: password,
          anonymousId: getAnonymousId(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { email: string };
        recoveryKey?: string;
        wallet?: ClientWalletSummary;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || (zh ? '金鑰核驗失敗' : 'Recovery key verification failed'));
        setSubmitting(false);
        return;
      }
      setFreshRecoveryKey(data.recoveryKey || null);
      setSignedIn(true);
      setUserEmail(data.user?.email ?? email);
      if (data.wallet) setWallet(data.wallet);
      notifyWalletUpdated();
      setToast(zh ? '✦ 密碼已重設並簽發全新主權救援金鑰，請妥善保存' : '✦ Password reset complete. Save your new Recovery Key.');
    } catch {
      setError(zh ? '網絡連接異常，請重試' : 'Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDailyCheckin = async () => {
    setCheckingIn(true);
    setError('');
    try {
      navigator.vibrate?.(12);
      const res = await fetch('/api/credits/checkin', { method: 'POST' });
      const data = (await res.json()) as {
        ok?: boolean;
        claimed?: boolean;
        reward?: number;
        wallet?: ClientWalletSummary;
      };
      if (res.ok && data.wallet) {
        setWallet(data.wallet);
        notifyWalletUpdated();
        setToast(
          data.claimed
            ? (zh ? `✦ 簽到成功！+${data.reward || 5} ✦ 靈犀積分已入帳` : `✦ Checked in! +${data.reward || 5} ✦ added.`)
            : (zh ? '今日氣機簽到已領取，明日再來領 +5 ✦' : 'Already checked in today.'),
        );
      }
    } finally {
      setCheckingIn(false);
    }
  };

  const handleRedeem = async (sku: string, destHref: string) => {
    setRedeemingSku(sku);
    setError('');
    setToast('');
    try {
      navigator.vibrate?.([10, 20, 10]);
      const res = await fetch('/api/credits/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku, anonymousId: getAnonymousId() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        orderId?: string;
        cost?: number;
        error?: string;
        wallet?: ClientWalletSummary;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || (zh ? '兌換失敗' : 'Redemption failed'));
        return;
      }
      recordVerifiedPurchase(sku, data.orderId);
      if (data.wallet) setWallet(data.wallet);
      notifyWalletUpdated();
      track('credits_redeemed_sku', { sku, cost: data.cost || 0 });
      setToast(zh ? `✦ 已用 ${data.cost} ✦ 成功解鎖！正在開啟專卷…` : `✦ Unlocked with ${data.cost} ✦! Opening…`);
      setTimeout(() => router.push(destHref), 900);
    } finally {
      setRedeemingSku(null);
    }
  };

  const handleShareReferral = async () => {
    if (!wallet?.referralCode || typeof window === 'undefined') return;
    const inviteUrl = `${window.location.origin}/launch?ref=${wallet.referralCode}&promo=DAIMON20`;
    const shareText = zh
      ? `送你 +55 ✦ Daimon 靈犀積分（真太陽時八字 × 西方本命星盤），10 秒免費盲測你的 2026-2027 破局時機：${inviteUrl}`
      : `Claim +55 ✦ free Daimon Credits (Astronomical True Solar BaZi × Western Natal Astrolabe): ${inviteUrl}`;
    track('share_created', { share_type: 'credit_referral' });

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Daimon 靈犀邀請禮', text: shareText, url: inviteUrl });
        return;
      } catch {
        // user dismissed share sheet
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText).catch(() => {});
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2400);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setSignedIn(false);
    setUserEmail(null);
    setWallet(null);
    setFreshRecoveryKey(null);
    notifyWalletUpdated();
  };

  if (loadingInit) {
    return (
      <main className="min-h-[85dvh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border border-gold-500/35 bg-gold-500/10 flex items-center justify-center text-gold-300 glow-pulse">
          ✦
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 pt-6 pb-28 max-w-xl mx-auto space-y-5">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => (safeNext ? router.push(safeNext) : router.back())}
          className="text-xs text-paper-300/75 hover:text-gold-300 py-1"
        >
          ← {safeNext ? (zh ? '返回繼續操作' : 'Return') : (zh ? '返回' : 'Back')}
        </button>
        <span className="text-[10px] font-mono tracking-[0.24em] uppercase text-gold-400/85">
          SOVEREIGN VAULT · 靈犀帳戶與積分金庫
        </span>
        <Link href="/settings" className="text-xs text-paper-300/65 hover:text-gold-300 py-1">
          {zh ? '設置' : 'Settings'}
        </Link>
      </header>

      {toast && (
        <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3 text-xs text-emerald-200 flex items-center justify-between gap-2">
          <span>{toast}</span>
          {safeNext && signedIn && (
            <button
              type="button"
              onClick={() => router.push(safeNext)}
              className="px-3 py-1 rounded-lg bg-gold-500 text-void font-semibold whitespace-nowrap"
            >
              {zh ? '繼續結帳 →' : 'Continue →'}
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {!signedIn ? (
        <section className="pillar-card p-6 glow-gold-soft space-y-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold-500/15 border border-gold-500/35 text-[10px] font-mono text-gold-300">
              ✦ ZERO-WAIT SOVEREIGN AUTH · 免等郵件秒速通行
            </span>
            <h1 className="font-display text-2xl font-bold text-gradient-gold">
              {zh ? '創建或登入你的聖殿主權帳戶' : 'Your Daimon Sovereign Account'}
            </h1>
            <p className="text-xs text-paper-200/80 leading-relaxed">
              {zh
                ? '新註冊即贈 +30 ✦ 靈犀積分（可免費追問守護靈 6 輪，或在收銀台直抵 $0.60 現金），並將本機命盤、羈絆與已購權益永久加密同步至雲端。'
                : 'Claim +30 ✦ free Credits upon signup (good for 6 deep Daimon chat turns or $0.60 instant cash discount at checkout) with cross-device vault sync.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs">
            <button
              type="button"
              onClick={() => { setAuthTab('register'); setError(''); }}
              className={`py-2 rounded-lg font-medium transition-all ${
                authTab === 'register'
                  ? 'bg-gold-500/20 text-gold-200 border border-gold-500/40'
                  : 'text-paper-300/65'
              }`}
            >
              {zh ? '註冊領 +30✦' : 'Sign Up +30✦'}
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('login'); setError(''); }}
              className={`py-2 rounded-lg font-medium transition-all ${
                authTab === 'login'
                  ? 'bg-gold-500/20 text-gold-200 border border-gold-500/40'
                  : 'text-paper-300/65'
              }`}
            >
              {zh ? '密碼登入' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('recover'); setError(''); }}
              className={`py-2 rounded-lg font-medium transition-all ${
                authTab === 'recover'
                  ? 'bg-gold-500/20 text-gold-200 border border-gold-500/40'
                  : 'text-paper-300/65'
              }`}
            >
              {zh ? '金鑰找回' : 'Recover'}
            </button>
          </div>

          {authTab !== 'recover' ? (
            <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] text-paper-300/70 mb-1">
                  {zh ? '電子郵箱（作為跨設備唯一帳號）' : 'Email Address'}
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded-xl bg-void/80 border border-white/15 px-3.5 py-3 text-sm text-paper-100 placeholder-paper-300/35 focus:border-gold-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-paper-300/70 mb-1">
                  {zh ? '通行密碼（至少 6 位，WebCrypto PBKDF2 加密）' : 'Password (min 6 characters)'}
                </label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={zh ? '輸入至少 6 位密碼' : 'At least 6 characters'}
                    className="w-full rounded-xl bg-void/80 border border-white/15 px-3.5 py-3 pr-14 text-sm text-paper-100 placeholder-paper-300/35 focus:border-gold-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-paper-300/60 hover:text-gold-300"
                  >
                    {showPw ? (zh ? '隱藏' : 'Hide') : (zh ? '顯示' : 'Show')}
                  </button>
                </div>
              </div>

              {authTab === 'register' && (
                <div>
                  <label className="block text-[11px] text-paper-300/70 mb-1">
                    {zh ? '好友邀請碼（選填，填寫額外加贈 +25 ✦，共得 55 ✦）' : 'Referral Code (Optional · Extra +25 ✦)'}
                  </label>
                  <input
                    type="text"
                    value={referralInput}
                    onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                    placeholder="DMXXXXXX"
                    className="w-full rounded-xl bg-void/80 border border-white/12 px-3.5 py-2.5 text-xs font-mono text-gold-200 placeholder-paper-300/30 focus:border-gold-400 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#C9A96E] via-[#DEC18B] to-[#B89456] text-[#09090B] font-semibold text-sm tracking-wide shadow-lg glow-gold press-effect disabled:opacity-60"
              >
                {submitting
                  ? (zh ? '正在加密同步…' : 'Authenticating…')
                  : authTab === 'register'
                    ? (zh
                        ? `一鍵創建帳戶並領取 +${referralInput ? '55' : '30'} ✦ 積分 →`
                        : `Create Account & Claim +${referralInput ? '55' : '30'} ✦ →`)
                    : (zh ? '立即登入並恢復雲端金庫 →' : 'Sign In & Sync Vault →')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRecoverSubmit} className="space-y-3.5">
              <p className="text-xs text-paper-300/75 leading-relaxed">
                {zh
                  ? '輸入註冊郵箱與你在註冊時保存的「主權救援金鑰（DM-XXXX-XXXX-XXXX）」，即可免郵件秒速重設密碼。'
                  : 'Enter your email and Sovereign Recovery Key (DM-XXXX-XXXX-XXXX) to reset your password instantly.'}
              </p>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl bg-void/80 border border-white/15 px-3.5 py-3 text-sm text-paper-100"
              />
              <input
                type="text"
                required
                value={recoveryInput}
                onChange={(e) => setRecoveryInput(e.target.value.toUpperCase())}
                placeholder="DM-XXXX-XXXX-XXXX"
                className="w-full rounded-xl bg-void/80 border border-gold-500/35 px-3.5 py-3 text-sm font-mono text-gold-200"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={zh ? '設置新密碼（至少 6 位）' : 'New password (min 6 chars)'}
                className="w-full rounded-xl bg-void/80 border border-white/15 px-3.5 py-3 text-sm text-paper-100"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-sm"
              >
                {submitting ? '…' : (zh ? '驗證金鑰並重設密碼 →' : 'Reset Password →')}
              </button>
            </form>
          )}
        </section>
      ) : (
        <>
          {freshRecoveryKey && (
            <section className="rounded-2xl border-2 border-amber-400/60 bg-amber-500/10 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-semibold">
                  ▲ 請立即保存你的主權救援金鑰（僅顯示這一次）
                </span>
              </div>
              <p className="text-xs text-paper-200/85 leading-relaxed">
                {zh
                  ? '忘記密碼時憑此金鑰即可 0 延遲重設密碼，無需依賴外部郵件驗證碼：'
                  : 'Save this one-time Sovereign Recovery Key to reset your password anytime:'}
              </p>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-void/90 border border-amber-400/40 px-3.5 py-2.5">
                <code className="text-sm font-mono text-gold-300 font-bold tracking-wider">
                  {freshRecoveryKey}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(freshRecoveryKey);
                    setCopiedKey(true);
                    setTimeout(() => setCopiedKey(false), 2400);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-gold-500/25 border border-gold-400/50 text-xs text-gold-200 font-medium"
                >
                  {copiedKey ? (zh ? '已複製 ✓' : 'Copied ✓') : (zh ? '一鍵複製' : 'Copy Key')}
                </button>
              </div>
            </section>
          )}

          {/* Wallet Hero Card */}
          <section className="pillar-card p-6 glow-gold-soft space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-gold-400 block">
                  {isSanctuaryMember()
                    ? (zh ? '✦ 聖殿尊享會員 · 無限暢享中' : '✦ SANCTUARY VIP MEMBER')
                    : (zh ? '✦ 聖殿主權帳戶 · 已雲端加密' : '✦ SOVEREIGN CLOUD ACCOUNT')}
                </span>
                <p className="text-sm font-mono text-paper-100 mt-0.5">{userEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="px-2.5 py-1 rounded-lg border border-white/15 text-[11px] text-paper-300/70 hover:text-paper-100"
              >
                {zh ? '登出' : 'Sign Out'}
              </button>
            </div>

            <div className="rounded-2xl border border-gold-500/35 bg-gradient-to-br from-gold-500/15 via-void/80 to-void p-5 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-paper-300/70">
                  {zh ? '當前可用靈犀積分' : 'Available Daimon Credits'}
                </div>
                <div className="font-serif text-4xl text-gold-300 font-bold mt-1">
                  ✦ {wallet?.balance ?? 0}
                </div>
                <div className="text-[11px] text-paper-300/60 mt-1">
                  {zh
                    ? `累計獲得 ${wallet?.lifetimeEarned ?? 0} ✦ · 可抵扣 $${(((wallet?.balance ?? 0) * 2) / 100).toFixed(2)} 或兌換專卷`
                    : `Earned ${wallet?.lifetimeEarned ?? 0} ✦ · Worth $${(((wallet?.balance ?? 0) * 2) / 100).toFixed(2)} at checkout`}
                </div>
              </div>

              <button
                type="button"
                disabled={checkingIn || Boolean(wallet?.checkedInToday)}
                onClick={() => void handleDailyCheckin()}
                className={`px-4 py-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-all press-effect ${
                  wallet?.checkedInToday
                    ? 'border border-emerald-400/30 bg-emerald-500/10 text-emerald-200 opacity-85'
                    : 'bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] shadow-md glow-gold'
                }`}
              >
                {wallet?.checkedInToday
                  ? (zh ? '✓ 今日已簽到 (+5✦)' : '✓ Checked In (+5✦)')
                  : checkingIn
                    ? '…'
                    : (zh ? '每日簽到 +5 ✦' : 'Daily Check-In +5 ✦')}
              </button>
            </div>

            {safeNext && (
              <button
                type="button"
                onClick={() => router.push(safeNext)}
                className="w-full py-3 rounded-xl bg-gold-500/20 border border-gold-400/50 text-gold-200 text-xs font-semibold"
              >
                {zh ? '✦ 返回剛才的頁面並使用積分權益 →' : '✦ Return & Apply Credits Now →'}
              </button>
            )}
          </section>

          {/* Zero-Cost Viral Referral Card */}
          <section className="glass-card rounded-2xl p-5 border border-gold-500/30 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-300 font-semibold">
                ✦ 0 元裂變賺積分 · 雙方各得 +25 ✦
              </span>
              <span className="text-[11px] font-mono text-gold-300">
                {zh ? `已邀 ${wallet?.referralCount ?? 0} 人` : `${wallet?.referralCount ?? 0} Invited`}
              </span>
            </div>
            <p className="text-xs text-paper-200/85 leading-relaxed">
              {zh
                ? '分享你的專屬真太陽時盲測邀請鏈：每有 1 位好友註冊排盤，你與好友雙方立即各得 +25 ✦（邀滿 3 人即湊齊 105 ✦，可 0 元免費解鎖雙人合盤深度破局報告！）。'
                : 'Share your invite link: every friend who signs up gives BOTH of you +25 ✦ (3 friends = 105 ✦, unlocking Dual-Bond Deep Dossier for $0!).'}
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-xl bg-void/80 border border-white/12 px-3 py-2.5 text-xs font-mono text-gold-200 truncate">
                {`daimon.quest/launch?ref=${wallet?.referralCode || '...'}`}
              </div>
              <button
                type="button"
                onClick={() => void handleShareReferral()}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] text-xs font-semibold whitespace-nowrap press-effect"
              >
                {copiedRef ? (zh ? '已複製邀請文案 ✓' : 'Copied ✓') : (zh ? '一鍵分享賺 +25✦' : 'Share +25✦')}
              </button>
            </div>
          </section>

          {/* 1-Tap Credit Dossier Redemption Store */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-400 font-semibold">
                {zh ? '靈犀積分 0 元直兌商城' : 'REDEEM DOSSIERS WITH CREDITS'}
              </h2>
              <span className="text-[11px] text-paper-300/60">
                {zh ? '也可在收銀台抵扣現金 (50✦=$1)' : '50 ✦ = $1.00 offset'}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {REDEEMABLE_SKUS.map((item) => {
                const offer = OFFERS[item.sku];
                const owned = item.sku !== 'chat-pack' && hasSkuAccess(item.sku);
                const enough = (wallet?.balance ?? 0) >= item.cost;
                return (
                  <div
                    key={item.sku}
                    className="glass-card rounded-2xl p-4 border border-white/[0.08] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono text-gold-400">
                          {zh ? offer?.badgeZh : offer?.badgeEn}
                        </span>
                        <span className="text-xs font-mono font-semibold text-gold-300">
                          ✦ {item.cost}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-paper-100 mt-1 leading-snug">
                        {zh ? offer?.titleZh : offer?.titleEn}
                      </h3>
                    </div>

                    {owned ? (
                      <Link
                        href={item.href}
                        className="w-full py-2 rounded-xl border border-gold-500/40 bg-gold-500/15 text-center text-xs text-gold-200 font-medium"
                      >
                        {zh ? '✦ 已解鎖 · 直接開啟 →' : '✦ Unlocked · Open →'}
                      </Link>
                    ) : enough ? (
                      <button
                        type="button"
                        disabled={redeemingSku === item.sku}
                        onClick={() => void handleRedeem(item.sku, item.href)}
                        className="w-full py-2 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] text-xs font-semibold press-effect"
                      >
                        {redeemingSku === item.sku
                          ? '…'
                          : (zh ? `立即用 ${item.cost} ✦ 免費兌換` : `Redeem for ${item.cost} ✦`)}
                      </button>
                    ) : (
                      <Link
                        href={`/pay?sku=${item.sku}&promo=DAIMON20&returnUrl=${encodeURIComponent(item.href)}`}
                        className="w-full py-2 rounded-xl border border-gold-500/30 text-center text-xs text-gold-300 hover:bg-gold-500/10"
                      >
                        {zh
                          ? `用現有 ${wallet?.balance ?? 0}✦ 抵扣購買 (8折) →`
                          : `Offset with ${wallet?.balance ?? 0}✦ & Buy →`}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Credit Top-Up & Sanctuary Pass Cards */}
          <section className="space-y-3">
            <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-400 font-semibold">
              {zh ? '儲值靈犀積分或升級聖殿年卡（首發 8 折 DAIMON20）' : 'TOP UP CREDITS OR UPGRADE (20% OFF)'}
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <Link
                href="/pay?sku=credits-300&promo=DAIMON20&returnUrl=%2Faccount"
                className="rounded-2xl border border-white/10 bg-white/[0.03] hover:border-gold-500/45 p-4 space-y-1 block"
              >
                <div className="text-xs font-mono text-gold-300">✦ 300 積分包</div>
                <div className="text-lg font-serif text-paper-100">
                  $6.39 <span className="text-xs line-through text-paper-300/45">$7.99</span>
                </div>
                <div className="text-[11px] text-paper-300/65">{zh ? '支持 60 輪深度追問' : '60 deep turns'}</div>
              </Link>
              <Link
                href="/pay?sku=credits-800&promo=DAIMON20&returnUrl=%2Faccount"
                className="rounded-2xl border border-gold-500/40 bg-gold-500/[0.07] hover:border-gold-400 p-4 space-y-1 block"
              >
                <div className="text-xs font-mono text-gold-300">✦ 800 宗師金庫</div>
                <div className="text-lg font-serif text-gold-200">
                  $13.59 <span className="text-xs line-through text-paper-300/45">$16.99</span>
                </div>
                <div className="text-[11px] text-paper-300/75">{zh ? '加贈 25% · 永久有效' : '+25% bonus · Never expires'}</div>
              </Link>
              <Link
                href="/pay?sku=sanctuary-year&promo=DAIMON20&returnUrl=%2Freading"
                className="rounded-2xl border border-white/10 bg-white/[0.03] hover:border-gold-500/45 p-4 space-y-1 block"
              >
                <div className="text-xs font-mono text-gold-300">✦ 聖殿年卡 +300✦</div>
                <div className="text-lg font-serif text-paper-100">
                  $47.99<span className="text-xs text-paper-300/60">/yr</span>
                </div>
                <div className="text-[11px] text-paper-300/65">{zh ? '全站專卷與對話無限暢享' : 'Unlimited everything'}</div>
              </Link>
            </div>
          </section>

          {/* Transparent Ledger */}
          <section className="glass-card rounded-2xl p-5 border border-white/[0.07] space-y-3">
            <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-paper-300/75">
              {zh ? '靈犀積分帳本明細' : 'CREDIT LEDGER'}
            </h2>
            <div className="divide-y divide-white/[0.06]">
              {(wallet?.recentLedger || []).map((row) => (
                <div key={row.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="text-paper-100 truncate">{row.note || row.reason}</div>
                    <div className="text-[10px] font-mono text-paper-300/50">{row.createdAt}</div>
                  </div>
                  <div
                    className={`font-mono font-semibold whitespace-nowrap ${
                      row.delta >= 0 ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {row.delta >= 0 ? `+${row.delta}` : row.delta} ✦
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-pattern" />}>
      <AccountContent />
    </Suspense>
  );
}
