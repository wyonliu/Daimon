'use client';

import { useEffect, useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { getAnonymousId } from '@/lib/analytics';
import { syncServerEntitlements } from '@/lib/entitlements-client';

export default function AccountSyncCard({ compact = false }: { compact?: boolean }) {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [email, setEmail] = useState('');
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    void fetch('/api/account/profile', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { user?: { email?: string } };
        if (data.user?.email) {
          setSignedInEmail(data.user.email);
          void syncServerEntitlements();
        }
      })
      .catch(() => {});
  }, []);

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean.includes('@')) {
      setError(zh ? '請輸入有效電子郵箱' : 'Please enter a valid email address');
      return;
    }
    setSending(true);
    setError('');
    try {
      navigator.vibrate?.(8);
      const res = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: clean,
          anonymousId: getAnonymousId(),
        }),
      });
      if (!res.ok) {
        setError(zh ? '發送失敗，請稍後再試' : 'Unable to send magic link right now');
      } else {
        setSent(true);
      }
    } catch {
      setError(zh ? '網絡異常，請重試' : 'Network error, please try again');
    } finally {
      setSending(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setSignedInEmail(null);
  };

  if (signedInEmail) {
    return (
      <div className="rounded-2xl border border-gold-500/30 bg-gold-500/[0.06] p-4 flex items-center justify-between gap-3 text-left">
        <div className="min-w-0">
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 block">
            {zh ? '✦ 聖殿跨設備保險箱已綁定' : '✦ SANCTUARY VAULT LINKED'}
          </span>
          <p className="text-xs font-mono text-paper-100 truncate mt-0.5">{signedInEmail}</p>
        </div>
        {!compact && (
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="px-3 py-1.5 rounded-lg border border-white/15 text-[11px] text-paper-300/70 hover:text-paper-100"
          >
            {zh ? '登出' : 'Sign out'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gold-500/25 bg-white/[0.025] p-4 text-left space-y-2.5">
      <div>
        <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 block">
          {zh ? '跨設備權益保險箱 · MAGIC LINK' : 'CROSS-DEVICE PASS VAULT'}
        </span>
        <p className="text-xs text-paper-200/80 mt-1 leading-relaxed">
          {zh
            ? '輸入郵箱接收一鍵登入連結，將本機購買的專卷與聖殿年卡永久綁定，換手機也能秒速恢復。'
            : 'Bind your email via a passwordless magic link so your unlocked dossiers and Sanctuary Pass sync across every device.'}
        </p>
      </div>

      {sent ? (
        <div className="rounded-xl border border-gold-500/35 bg-gold-500/10 p-3 text-xs text-gold-200 leading-relaxed">
          {zh
            ? `已發送一次性登入連結至 ${email}（15 分鐘內有效），點擊郵件連結即可完成跨設備綁定。`
            : `One-tap sign-in link sent to ${email} (valid for 15 minutes). Tap it in your inbox to bind your account.`}
        </div>
      ) : (
        <form onSubmit={handleSendLink} className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={zh ? 'your@email.com' : 'you@domain.com'}
            className="flex-1 min-w-0 bg-void/80 border border-white/12 rounded-xl px-3 py-2 text-xs text-paper-100 placeholder-paper-300/40 focus:border-gold-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-3.5 min-h-[40px] rounded-xl bg-gold-500/20 border border-gold-500/45 text-gold-200 text-xs font-semibold whitespace-nowrap press-effect disabled:opacity-50"
          >
            {sending ? '…' : (zh ? '綁定郵箱' : 'Send Link')}
          </button>
        </form>
      )}

      {error && <p className="text-[11px] text-red-300">{error}</p>}
    </div>
  );
}
