'use client';

import { useEffect, useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { getAnonymousId } from '@/lib/analytics';
import { syncServerEntitlements } from '@/lib/entitlements-client';
import { getProfile, saveProfile, UserProfile } from '@/lib/user-profile';
import { getSoulMemories, SoulMemoryItem } from '@/lib/soul-memory';
import { loadBondRoster, BondRosterPerson } from '@/lib/bond-roster';

interface CloudBundle {
  profile?: UserProfile | null;
  soulMemories?: SoulMemoryItem[];
  bondRoster?: BondRosterPerson[];
  syncedAt?: string;
}

function mergeSoulMemories(local: SoulMemoryItem[], remote: SoulMemoryItem[]): SoulMemoryItem[] {
  const seen = new Set<string>();
  const merged: SoulMemoryItem[] = [];
  for (const item of [...local, ...remote]) {
    if (!item || typeof item.summary !== 'string') continue;
    const key = `${item.kind}:${item.summary}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }
  return merged
    .sort((a, b) => (b.dateISO || '').localeCompare(a.dateISO || ''))
    .slice(0, 24);
}

function mergeBondRoster(local: BondRosterPerson[], remote: BondRosterPerson[]): BondRosterPerson[] {
  const realLocal = local.filter((p) => !p.isSampleArchetype);
  const realRemote = remote.filter((p) => !p.isSampleArchetype);
  const seen = new Set<string>();
  const merged: BondRosterPerson[] = [];
  for (const p of [...realLocal, ...realRemote]) {
    if (!p || !p.name) continue;
    const key = `${p.name}:${p.year}-${p.month}-${p.day}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(p);
  }
  return merged.slice(0, 16);
}

export default function AccountSyncCard({ compact = false }: { compact?: boolean }) {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [email, setEmail] = useState('');
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [syncedCount, setSyncedCount] = useState<{ memories: number; bonds: number } | null>(null);
  const [error, setError] = useState('');

  const syncCloudVault = async (remoteBundle?: CloudBundle | null) => {
    setSyncingCloud(true);
    try {
      const localProfile = getProfile();
      const localMemories = getSoulMemories();
      const localRoster = loadBondRoster();

      const mergedProfile = localProfile || remoteBundle?.profile || null;
      if (!localProfile && remoteBundle?.profile) {
        saveProfile(remoteBundle.profile);
      }

      const mergedMemories = mergeSoulMemories(localMemories, remoteBundle?.soulMemories || []);
      const mergedRoster = mergeBondRoster(localRoster, remoteBundle?.bondRoster || []);

      if (typeof window !== 'undefined') {
        if (mergedMemories.length > 0) {
          localStorage.setItem('daimon_soul_memory_v1', JSON.stringify(mergedMemories));
        }
        if (mergedRoster.length > 0) {
          localStorage.setItem('daimon_bond_roster_v1', JSON.stringify(mergedRoster));
        }
      }

      const nextBundle: CloudBundle = {
        profile: mergedProfile,
        soulMemories: mergedMemories,
        bondRoster: mergedRoster,
        syncedAt: new Date().toISOString(),
      };

      await fetch('/api/account/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextBundle),
      }).catch(() => {});

      setSyncedCount({ memories: mergedMemories.length, bonds: mergedRoster.length });
    } finally {
      setSyncingCloud(false);
    }
  };

  useEffect(() => {
    void fetch('/api/account/profile', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as {
          user?: { email?: string };
          profile?: CloudBundle | null;
        };
        if (data.user?.email) {
          setSignedInEmail(data.user.email);
          void syncServerEntitlements();
          void syncCloudVault(data.profile || null);
        }
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setSyncedCount(null);
  };

  if (signedInEmail) {
    return (
      <div className="rounded-2xl border border-gold-500/30 bg-gold-500/[0.06] p-4 flex items-center justify-between gap-3 text-left">
        <div className="min-w-0">
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 block">
            {zh ? '✦ 聖殿跨設備保險箱已雲端同步' : '✦ SANCTUARY CLOUD VAULT SYNCED'}
          </span>
          <p className="text-xs font-mono text-paper-100 truncate mt-0.5">{signedInEmail}</p>
          {syncedCount && (
            <p className="text-[10px] text-paper-300/65 mt-1">
              {zh
                ? `已同步 ${syncedCount.memories} 條靈魂記憶 · ${syncedCount.bonds} 位羈絆檔案與全部付費權益`
                : `${syncedCount.memories} soul memories · ${syncedCount.bonds} saved bonds & all unlocks synced`}
            </p>
          )}
        </div>
        {!compact && (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              disabled={syncingCloud}
              onClick={() => void syncCloudVault(null)}
              className="px-2.5 py-1.5 rounded-lg border border-gold-500/35 text-[11px] text-gold-300 hover:bg-gold-500/10"
            >
              {syncingCloud ? '…' : (zh ? '同步' : 'Sync')}
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="px-2.5 py-1.5 rounded-lg border border-white/15 text-[11px] text-paper-300/70 hover:text-paper-100"
            >
              {zh ? '登出' : 'Sign out'}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gold-500/25 bg-white/[0.025] p-4 text-left space-y-2.5">
      <div>
        <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 block">
          {zh ? '跨設備權益與靈魂記憶保險箱 · MAGIC LINK' : 'CROSS-DEVICE PASS & MEMORY VAULT'}
        </span>
        <p className="text-xs text-paper-200/80 mt-1 leading-relaxed">
          {zh
            ? '輸入郵箱接收一鍵登入連結，將本機命盤、靈魂記憶、羈絆星圖與已購買專卷永久同步至雲端，換手機也能秒速恢復。'
            : 'Bind your email via a passwordless magic link so your natal chart, soul memories, saved bonds, and unlocked passes sync across every device.'}
        </p>
      </div>

      {sent ? (
        <div className="rounded-xl border border-gold-500/35 bg-gold-500/10 p-3 text-xs text-gold-200 leading-relaxed">
          {zh
            ? `已發送一次性登入連結至 ${email}（15 分鐘內有效），點擊郵件連結即可完成跨設備綁定與雲端同步。`
            : `One-tap sign-in link sent to ${email} (valid for 15 minutes). Tap it in your inbox to bind and sync your vault.`}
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
