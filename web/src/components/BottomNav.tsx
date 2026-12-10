'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { useEffect, useState } from 'react';
import { hasProfile } from '@/lib/user-profile';

type NavItem = 'home' | 'daily' | 'oracle' | 'match' | 'decisions';

const NAV_ITEMS: { key: NavItem; fallbackZh: string; fallbackEn: string; href: string; icon: React.ReactNode }[] = [
  {
    key: 'home',
    fallbackZh: '本命',
    fallbackEn: 'Atlas',
    href: '/',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      </svg>
    ),
  },
  {
    key: 'daily',
    fallbackZh: '今日氣機',
    fallbackEn: 'Today',
    href: '/daily',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
      </svg>
    ),
  },
  {
    key: 'oracle',
    fallbackZh: '此刻問事',
    fallbackEn: 'Oracle',
    href: '/oracle',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 2.25c5.385 0 9.75 4.365 9.75 9.75s-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12 6.615 2.25 12 2.25zm0 4.5a5.25 5.25 0 100 10.5 5.25 5.25 0 000-10.5zm0 3.75a1.5 1.5 0 110 3 1.5 1.5 0 010-3z" />
      </svg>
    ),
  },
  {
    key: 'match',
    fallbackZh: '羈絆星圖',
    fallbackEn: 'Bond',
    href: '/bond',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
    ),
  },
  {
    key: 'decisions',
    fallbackZh: '重大抉擇',
    fallbackEn: 'Studio',
    href: '/decisions',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
      </svg>
    ),
  },
];

function getActiveItem(pathname: string): NavItem {
  if (pathname.startsWith('/daily') || pathname.startsWith('/journey')) return 'daily';
  if (pathname.startsWith('/oracle')) return 'oracle';
  if (pathname.startsWith('/match') || pathname.startsWith('/bond')) return 'match';
  if (pathname.startsWith('/decisions') || pathname.startsWith('/naming') || pathname.startsWith('/timing')) return 'decisions';
  return 'home';
}

export default function BottomNav() {
  const pathname = usePathname();
  const active = getActiveItem(pathname);
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const [profileReady, setProfileReady] = useState(false);

  useEffect(() => {
    setProfileReady(hasProfile());
  }, [pathname]);

  const hideOnPaths = ['/pay', '/pricing', '/success', '/match/invite'];
  if (hideOnPaths.some((p) => pathname.startsWith(p))) return null;
  if (pathname === '/' && !profileReady) return null;
  const showOnPaths = ['/', '/daily', '/journey', '/oracle', '/vows', '/match', '/bond', '/decisions', '/naming', '/settings', '/reading'];
  if (!showOnPaths.some((p) => (p === '/' ? pathname === '/' : pathname.startsWith(p)))) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.08] bg-void/95 backdrop-blur-xl safe-bottom">
      <div className="max-w-lg mx-auto flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.key;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all duration-200 press-effect ${
                isActive ? 'text-gold-400' : 'text-paper-300/50 hover:text-paper-100'
              }`}
            >
              {item.icon}
              <span className={`text-[10px] font-medium ${isActive ? 'text-gold-400' : 'text-paper-300/50'}`}>
                {zh ? item.fallbackZh : item.fallbackEn}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
