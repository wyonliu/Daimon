'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { recordVerifiedPurchase } from '@/lib/entitlements-client';
import { notifyWalletUpdated } from '@/lib/credits-client';
import { track } from '@/lib/analytics';
import AccountSyncCard from '@/components/AccountSyncCard';

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const orderId = searchParams.get('order') || '';
  const skuParam = searchParams.get('sku') || '';
  const rawReturn = searchParams.get('returnUrl') || '/';
  const safeReturn = rawReturn.startsWith('/') && !rawReturn.startsWith('//') ? rawReturn : '/';

  const [verifying, setVerifying] = useState(Boolean(orderId));
  const [verifiedSku, setVerifiedSku] = useState(skuParam);
  const [paidConfirmed, setPaidConfirmed] = useState(false);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!orderId) {
        setVerifying(false);
        return;
      }
      try {
        const res = await fetch('/api/orders/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
        const data = (await res.json()) as { paid?: boolean; sku?: string };
        if (!active) return;
        if (res.ok && data.paid && data.sku) {
          recordVerifiedPurchase(data.sku, orderId);
          notifyWalletUpdated();
          setVerifiedSku(data.sku);
          setPaidConfirmed(true);
          navigator.vibrate?.([15, 30, 20]);
          track('purchase_verified', { sku: data.sku, order_id: orderId });
        }
      } catch {
        // webhook reconciles server-side
      } finally {
        if (active) setVerifying(false);
      }
    }
    void verify();
    return () => {
      active = false;
    };
  }, [orderId]);

  useEffect(() => {
    if (!verifying && paidConfirmed) {
      const t = setTimeout(() => {
        router.push(safeReturn);
      }, 2200);
      return () => clearTimeout(t);
    }
  }, [verifying, paidConfirmed, router, safeReturn]);

  return (
    <main className="min-h-[100dvh] flex items-center justify-center px-5 bg-pattern">
      <section className="max-w-sm w-full pillar-card p-7 text-center glow-gold-soft">
        <div className="w-16 h-16 mx-auto mb-5 rounded-full border border-gold-500/45 bg-gold-500/10 flex items-center justify-center text-gold-300 font-serif text-2xl">
          {verifying ? '◌' : '✦'}
        </div>

        <p className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80 mb-2">
          {verifying
            ? (zh ? '正在核驗聖殿憑證' : 'VERIFYING SANCTUARY SEAL')
            : (zh ? '憑證已激活' : 'SEAL ACTIVATED')}
        </p>

        <h1 className="font-serif text-2xl text-paper-100 mb-2">
          {verifying
            ? (zh ? '正在確認你的解鎖權益…' : 'Confirming your unlock…')
            : paidConfirmed
              ? (zh ? '你的專屬全卷已解鎖' : 'Your Full Dossier Is Unlocked')
              : (zh ? '訂單處理中' : 'Order Received')}
        </h1>

        <p className="text-xs text-paper-300/70 leading-relaxed mb-6">
          {verifying
            ? (zh ? '正在與 Stripe 同步加密收據，請稍候一秒。' : 'Syncing encrypted receipt with Stripe…')
            : paidConfirmed
              ? (zh ? '權益已寫入本機與聖殿帳戶，正在帶你返回剛才的解讀頁面。' : 'Your entitlement is active. Returning you directly to your reading…')
              : (zh ? '扣款完成後權益即自動激活，你也可在設置頁綁定郵箱跨設備同步。' : 'Once payment settles, your entitlement activates automatically.')}
        </p>

        {verifiedSku && (
          <div className="mb-5 px-3 py-2 rounded-xl border border-white/[0.07] bg-white/[0.02] text-[11px] text-gold-300/90">
            {zh ? '已激活權益：' : 'Activated: '}
            <span className="font-mono">{verifiedSku}</span>
          </div>
        )}

        <div className="mb-5"><AccountSyncCard compact /></div>
        <button
          type="button"
          onClick={() => router.push(safeReturn)}
          className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-sm press-effect"
        >
          {zh ? '立即開啟已解鎖內容 →' : 'Open Unlocked Dossier Now →'}
        </button>
      </section>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<main className="min-h-[100dvh] bg-pattern" />}>
      <SuccessContent />
    </Suspense>
  );
}
