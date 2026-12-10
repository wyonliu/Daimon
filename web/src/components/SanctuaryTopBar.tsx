'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/components/LocaleProvider';
import { isSanctuaryMember } from '@/lib/entitlements-client';
import {
  fetchCreditsState,
  WALLET_UPDATED_EVENT,
} from '@/lib/credits-client';

export default function SanctuaryTopBar() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [loaded, setLoaded] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [checkedInToday, setCheckedInToday] = useState<boolean>(true);
  const [member, setMember] = useState<boolean>(false);

  const refresh = async () => {
    setMember(isSanctuaryMember());
    const state = await fetchCreditsState();
    if (state) {
      setSignedIn(state.signedIn);
      setEmail(state.user?.email ?? null);
      setBalance(state.wallet?.balance ?? 0);
      setCheckedInToday(Boolean(state.wallet?.checkedInToday));
    }
    setLoaded(true);
  };

  useEffect(() => {
    void refresh();
    const handler = () => {
      void refresh();
    };
    window.addEventListener(WALLET_UPDATED_EVENT, handler);
    return () => window.removeEventListener(WALLET_UPDATED_EVENT, handler);
  }, [pathname]);

  if (pathname.startsWith('/success')) return null;

  return (
    <div className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#09090B]/90 backdrop-blur-md">
      <div className="max-w-4xl mx-auto px-4 h-10 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.22em] uppercase text-gold-300/90 hover:text-gold-200"
        >
          <span>✦</span>
          <span>DAIMON</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/vows" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-gold-500/30 bg-white/[0.03] text-[11px] text-gold-200 hover:border-gold-400 transition-colors"><span>◈</span><span>{zh ? '心願聖殿' : 'Vows'}</span></Link>
          {loaded && signedIn ? (
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gold-500/40 bg-gold-500/12 text-[11px] text-gold-200 hover:bg-gold-500/20 transition-colors press-effect"
            >
              <span className="font-mono font-semibold text-gold-300">✦ {balance}</span>
              <span>{zh ? '積分' : 'Credits'}</span>
              {member && (
                <span className="px-1.5 py-0.2 rounded bg-gold-400/20 text-[9px] text-gold-200">
                  VIP
                </span>
              )}
              {!checkedInToday && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-[9px] text-emerald-200">
                  {zh ? '簽到+5' : '+5'}
                </span>
              )}
              <span className="hidden sm:inline text-paper-300/60 max-w-[110px] truncate">
                · {email?.split('@')[0]}
              </span>
            </Link>
          ) : (
            <Link
              href={pathname && pathname !== '/account' ? `/account?next=${encodeURIComponent(pathname)}` : '/account'}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gold-500/35 bg-gold-500/10 text-[11px] text-gold-200 hover:bg-gold-500/20 transition-colors press-effect"
            >
              <span className="text-gold-300">✦</span>
              <span>{zh ? '登入 / 註冊領 +30 積分' : 'Sign In · Claim +30 ✦'}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
