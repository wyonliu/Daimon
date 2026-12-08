'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { getAnonymousId } from '@/lib/analytics';
import { getStoredAttribution } from '@/lib/attribution';
import { recordVerifiedPurchase, syncServerEntitlements } from '@/lib/entitlements-client';
import {
  ClientWalletSummary,
  fetchCreditsState,
  notifyWalletUpdated,
  WALLET_UPDATED_EVENT,
} from '@/lib/credits-client';

export default function AccountSyncCard({ compact = false }: { compact?: boolean }) {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [wallet, setWallet] = useState<ClientWalletSummary | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const state = await fetchCreditsState();
    if (state?.signedIn && state.user) {
      setSignedInEmail(state.user.email);
      setWallet(state.wallet ?? null);
    } else {
      setSignedInEmail(null);
      setWallet(null);
    }
  };

  useEffect(() => {
    void load();
    const h = () => void load();
    window.addEventListener(WALLET_UPDATED_EVENT, h);
    return () => window.removeEventListener(WALLET_UPDATED_EVENT, h);
  }, []);

  const handleQuickAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'auto',
          email: email.trim().toLowerCase(),
          password,
          anonymousId: getAnonymousId(),
          referralCode: getStoredAttribution()?.ref || undefined,
          locale,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { email: string };
        recoveryKey?: string | null;
        wallet?: ClientWalletSummary;
        entitlements?: Array<{ sku: string; orderId?: string }>;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || (zh ? '登入或註冊失敗' : 'Sign-in failed'));
        return;
      }
      for (const ent of data.entitlements || []) {
        if (ent?.sku) recordVerifiedPurchase(ent.sku, ent.orderId);
      }
      if (data.recoveryKey) setRecoveryKey(data.recoveryKey);
      setSignedInEmail(data.user?.email ?? email);
      setWallet(data.wallet ?? null);
      notifyWalletUpdated();
      void syncServerEntitlements();
    } catch {
      setError(zh ? '網絡異常，請重試' : 'Network error');
    } finally {
      setSubmitting(false);
    }
  };

  if (signedInEmail) {
    return (
      <div className="rounded-2xl border border-gold-500/35 bg-gold-500/[0.07] p-4 space-y-2 text-left">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 block">
              {zh ? '✦ 主權金庫已同步' : '✦ SOVEREIGN VAULT ACTIVE'}
            </span>
            <p className="text-xs font-mono text-paper-100 truncate mt-0.5">{signedInEmail}</p>
          </div>
          <Link
            href="/account"
            className="px-3 py-1.5 rounded-xl bg-gold-500/20 border border-gold-500/45 text-xs font-mono text-gold-200 whitespace-nowrap"
          >
            ✦ {wallet?.balance ?? 0} {zh ? '積分金庫 →' : 'Credits →'}
          </Link>
        </div>
        {recoveryKey && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3 py-2 text-[11px] text-amber-200">
            {zh ? '請保存救援金鑰：' : 'Save Recovery Key: '}
            <code className="font-mono font-bold">{recoveryKey}</code>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gold-500/30 bg-white/[0.03] p-4 text-left space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 font-semibold">
          {zh ? '✦ 綁定主權帳號 · 立領 +30 ✦ 積分' : '✦ BIND ACCOUNT · CLAIM +30 ✦'}
        </span>
        {!compact && (
          <Link href="/account" className="text-[11px] text-gold-300 hover:underline">
            {zh ? '完整金庫 →' : 'Full Vault →'}
          </Link>
        )}
      </div>
      <p className="text-xs text-paper-200/80 leading-relaxed">
        {zh
          ? '輸入郵箱與密碼一鍵創建或登入（免等驗證郵件），永久同步已購權益並獲贈 +30 ✦ 靈犀積分。'
          : 'Enter email & password for instant sign-up/sign-in (no email wait), cross-device unlock sync, and +30 ✦ free Credits.'}
      </p>
      <form onSubmit={handleQuickAuth} className="space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="bg-void/80 border border-white/15 rounded-xl px-3 py-2 text-xs text-paper-100"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={zh ? '設置或輸入密碼 (≥6位)' : 'Password (min 6 chars)'}
            className="bg-void/80 border border-white/15 rounded-xl px-3 py-2 text-xs text-paper-100"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] text-xs font-semibold press-effect"
        >
          {submitting ? '…' : (zh ? '一鍵同步並領取 +30 ✦ 積分 →' : 'Sync Vault & Claim +30 ✦ →')}
        </button>
      </form>
      {error && <p className="text-[11px] text-red-300">{error}</p>}
    </div>
  );
}
