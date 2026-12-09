'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { getAnonymousId, track } from '@/lib/analytics';
import { OFFERS, OFFER_ALIASES } from '@/lib/pay-offers';
import {
  hasSkuAccess,
  isSanctuaryMember,
  recordVerifiedPurchase,
  syncServerEntitlements,
} from '@/lib/entitlements-client';
import {
  captureUrlAttribution,
  DEFAULT_LAUNCH_PROMO,
  getStoredAttribution,
  setActivePromoCode,
} from '@/lib/attribution';
import {
  fetchCreditsState,
  notifyWalletUpdated,
  WALLET_UPDATED_EVENT,
} from '@/lib/credits-client';

function parseCents(priceStr: string): number {
  const num = parseFloat(priceStr.replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) ? Math.round(num * 100) : 0;
}

function computeClientCreditOffset(payableCents: number, balance: number) {
  if (payableCents <= 50 || balance <= 0) {
    return { creditsUsed: 0, discountCents: 0, finalCents: payableCents };
  }
  const maxHalf = Math.floor(payableCents * 0.5);
  const maxAboveFloor = Math.max(0, payableCents - 50);
  const maxDiscount = Math.min(maxHalf, maxAboveFloor);
  const creditsUsed = Math.max(0, Math.min(Math.floor(balance), Math.floor(maxDiscount / 2)));
  const discountCents = creditsUsed * 2;
  return { creditsUsed, discountCents, finalCents: payableCents - discountCents };
}

function PaySheetContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const rawSku = searchParams.get('sku') || searchParams.get('plan') || 'sanctuary-year';
  const normalizedKey = OFFERS[rawSku] ? rawSku : (OFFER_ALIASES[rawSku] || 'sanctuary-year');
  const [selectedSku, setSelectedSku] = useState<string>(normalizedKey);
  const returnUrl = searchParams.get('returnUrl') || '/pricing';

  const [promoEnabled, setPromoEnabled] = useState<boolean>(true);
  const [promoCode, setPromoCode] = useState<string>(DEFAULT_LAUNCH_PROMO);
  const [useCreditsOffset, setUseCreditsOffset] = useState<boolean>(true);
  const [signedIn, setSignedIn] = useState<boolean>(false);
  const [creditBalance, setCreditBalance] = useState<number>(0);
  const [redeemCosts, setRedeemCosts] = useState<Record<string, number>>({});
  const [purchaseGrants, setPurchaseGrants] = useState<Record<string, number>>({});
  const [redeeming, setRedeeming] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [alreadyUnlocked, setAlreadyUnlocked] = useState(false);

  useEffect(() => {
    const attr = captureUrlAttribution() || getStoredAttribution();
    if (attr?.promo) {
      setPromoCode(attr.promo);
      setPromoEnabled(true);
    }
    setSelectedSku(normalizedKey);
    track('checkout_sheet_viewed', { sku: normalizedKey, return_url: returnUrl });
  }, [normalizedKey, returnUrl]);

  useEffect(() => {
    const loadCreditsAndEntitlements = async () => {
      const check = () => {
        if (selectedSku === 'chat-pack' || selectedSku === 'credits-300' || selectedSku === 'credits-800') {
          setAlreadyUnlocked(selectedSku === 'chat-pack' ? isSanctuaryMember() : false);
        } else {
          setAlreadyUnlocked(hasSkuAccess(selectedSku));
        }
      };
      check();
      const [state] = await Promise.all([fetchCreditsState(), syncServerEntitlements()]);
      if (state) {
        setSignedIn(state.signedIn);
        setCreditBalance(state.wallet?.balance ?? 0);
        setRedeemCosts(state.skuRedeemCosts || {});
        setPurchaseGrants(state.skuPurchaseGrants || {});
      }
      check();
    };
    void loadCreditsAndEntitlements();
    const h = () => void loadCreditsAndEntitlements();
    window.addEventListener(WALLET_UPDATED_EVENT, h);
    return () => window.removeEventListener(WALLET_UPDATED_EVENT, h);
  }, [selectedSku]);

  const offer = OFFERS[selectedSku] || OFFERS['sanctuary-year'];
  const baseCents = parseCents(offer.price);
  const afterPromoCents =
    promoEnabled && promoCode === DEFAULT_LAUNCH_PROMO
      ? Math.round(baseCents * 0.8)
      : baseCents;

  const isPureCreditPack = selectedSku === 'credits-300' || selectedSku === 'credits-800';
  const fullRedeemCost = redeemCosts[selectedSku] || 0;
  const canRedeemFullFree = signedIn && fullRedeemCost > 0 && creditBalance >= fullRedeemCost;

  const offsetCalc =
    signedIn && !offer.isSub && !isPureCreditPack && creditBalance > 0
      ? computeClientCreditOffset(afterPromoCents, creditBalance)
      : { creditsUsed: 0, discountCents: 0, finalCents: afterPromoCents };

  const finalPayableCents =
    useCreditsOffset && offsetCalc.creditsUsed > 0 ? offsetCalc.finalCents : afterPromoCents;
  const finalPriceStr = `$${(finalPayableCents / 100).toFixed(2)}`;
  const bonusCreditsOnPurchase = purchaseGrants[selectedSku] || 0;

  const handleFullCreditRedeem = async () => {
    setRedeeming(true);
    setError('');
    try {
      navigator.vibrate?.([12, 24, 12]);
      const res = await fetch('/api/credits/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku: offer.sku, anonymousId: getAnonymousId() }),
      });
      const data = (await res.json()) as { ok?: boolean; orderId?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || (zh ? '積分兌換失敗' : 'Credit redemption failed'));
        setRedeeming(false);
        return;
      }
      recordVerifiedPurchase(offer.sku, data.orderId);
      notifyWalletUpdated();
      track('credits_redeemed_sku', { sku: offer.sku, cost: fullRedeemCost });
      router.push(returnUrl.startsWith('/') && returnUrl !== '/pricing' ? returnUrl : '/reading');
    } catch {
      setError(zh ? '網絡連接異常，請重試' : 'Network error');
      setRedeeming(false);
    }
  };

  const handleCheckout = async () => {
    setLoading(true);
    setError('');
    try {
      navigator.vibrate?.(12);
      const anonymousId = getAnonymousId();
      const attr = getStoredAttribution();
      const activePromo = promoEnabled ? promoCode.trim().toUpperCase() : '';
      if (activePromo) setActivePromoCode(activePromo);

      track('checkout_initiated', {
        sku: offer.sku,
        ...(activePromo ? { promo: activePromo } : {}),
        credits_offset: useCreditsOffset ? offsetCalc.creditsUsed : 0,
      });

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku: offer.sku,
          anonymousId,
          returnUrl,
          locale,
          promoCode: activePromo,
          useCreditsOffset: Boolean(useCreditsOffset && offsetCalc.creditsUsed > 0),
          attribution: {
            utmSource: attr?.lastSource || attr?.firstSource,
            utmMedium: attr?.lastMedium || attr?.firstMedium,
            utmCampaign: attr?.lastCampaign || attr?.firstCampaign,
            ref: attr?.ref,
          },
        }),
      });
      const data = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !data.checkoutUrl) {
        setError(
          data.error
            || (zh ? '暫無法發起安全結帳，請稍後重試。' : 'Unable to start secure checkout right now.'),
        );
        setLoading(false);
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError(zh ? '網絡連接異常，請重試。' : 'Network connection interrupted.');
      setLoading(false);
    }
  };

  const currentPayPath = `/pay?sku=${encodeURIComponent(selectedSku)}&promo=DAIMON20&returnUrl=${encodeURIComponent(returnUrl)}`;

  return (
    <main className="min-h-[calc(100dvh-40px)] flex flex-col justify-between px-4 pt-4 pb-8 bg-pattern max-w-md mx-auto">
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => router.push(returnUrl.startsWith('/') ? returnUrl : '/pricing')}
            className="min-h-[40px] px-2 -ml-2 inline-flex items-center gap-1.5 text-xs tracking-wider uppercase text-paper-300/75 hover:text-gold-400"
          >
            <span>←</span>
            <span>{zh ? '返回' : 'Back'}</span>
          </button>
          <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
            DAIMON CHECKOUT
          </span>
          <Link
            href="/pricing"
            className="min-h-[40px] px-2 -mr-2 inline-flex items-center text-xs text-paper-300/60 hover:text-gold-400"
          >
            {zh ? '全部方案' : 'All Plans'}
          </Link>
        </div>

        {/* Launch Week 20% Off Auto-Privilege Strip */}
        <button
          type="button"
          onClick={() => {
            navigator.vibrate?.(6);
            setPromoEnabled((v) => !v);
          }}
          className={`w-full mb-2.5 rounded-xl px-3.5 py-2.5 border text-left flex items-center justify-between transition-all ${
            promoEnabled
              ? 'border-gold-400/50 bg-gold-500/15 text-gold-200'
              : 'border-white/10 bg-white/[0.02] text-paper-300/65'
          }`}
        >
          <span className="text-xs font-semibold">
            {promoEnabled
              ? (zh ? `✦ 首發週 8 折碼 ${promoCode} 已自動套用` : `✦ Launch 20% Off (${promoCode}) Applied`)
              : (zh ? `點此啟用首發 8 折優惠碼 (${promoCode})` : `Tap to apply 20% Launch Offer (${promoCode})`)}
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-void/70 text-gold-300">
            {promoEnabled ? '-20%' : 'OFF'}
          </span>
        </button>

        {/* Credits Offset / Sign-up Bonus Banner */}
        {!signedIn ? (
          <Link
            href={`/account?next=${encodeURIComponent(currentPayPath)}`}
            className="w-full mb-3.5 rounded-xl px-3.5 py-2.5 border border-emerald-400/35 bg-emerald-500/10 text-emerald-200 text-xs flex items-center justify-between hover:bg-emerald-500/15 transition-colors"
          >
            <span>
              {!offer.isSub && !isPureCreditPack
                ? (zh
                    ? '✦ 免費註冊帳號立領 +30 ✦ 積分，本單可再直減 $0.60'
                    : '✦ Free sign-up gives +30 ✦ Credits (extra -$0.60 off now)')
                : (zh
                    ? '✦ 免郵件註冊綁定跨端權益，再送 +30 ✦ 免費靈犀積分'
                    : '✦ Free sign-up syncs access across devices + gifts +30 ✦ Credits')}
            </span>
            <span className="font-semibold whitespace-nowrap ml-2">{zh ? '領取 →' : 'Claim →'}</span>
          </Link>
        ) : offsetCalc.creditsUsed > 0 && !canRedeemFullFree ? (
          <button
            type="button"
            onClick={() => {
              navigator.vibrate?.(6);
              setUseCreditsOffset((v) => !v);
            }}
            className={`w-full mb-3.5 rounded-xl px-3.5 py-2.5 border text-left flex items-center justify-between transition-all ${
              useCreditsOffset
                ? 'border-emerald-400/50 bg-emerald-500/12 text-emerald-200'
                : 'border-white/10 bg-white/[0.02] text-paper-300/65'
            }`}
          >
            <span className="text-xs">
              {zh
                ? `✦ 使用帳戶 ${offsetCalc.creditsUsed} ✦ 積分折現立減 -$${(offsetCalc.discountCents / 100).toFixed(2)}`
                : `✦ Apply ${offsetCalc.creditsUsed} ✦ Credits (-$${(offsetCalc.discountCents / 100).toFixed(2)})`}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-void/70 text-emerald-300">
              {useCreditsOffset ? '已抵扣' : '未用'}
            </span>
          </button>
        ) : null}

        {offer.isSub && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.08] mb-3.5">
            <button
              type="button"
              onClick={() => { navigator.vibrate?.(6); setSelectedSku('sanctuary-year'); }}
              className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                selectedSku === 'sanctuary-year'
                  ? 'bg-gold-500/20 text-gold-200 border border-gold-500/40'
                  : 'text-paper-300/65 hover:text-paper-100'
              }`}
            >
              {zh ? '年卡 · 再送 +300✦' : 'Annual · +300✦ Bonus'}
            </button>
            <button
              type="button"
              onClick={() => { navigator.vibrate?.(6); setSelectedSku('sanctuary-month'); }}
              className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                selectedSku === 'sanctuary-month'
                  ? 'bg-gold-500/20 text-gold-200 border border-gold-500/40'
                  : 'text-paper-300/65 hover:text-paper-100'
              }`}
            >
              {zh ? '月卡 · 送 +100✦' : 'Monthly · +100✦'}
            </button>
          </div>
        )}

        <section className="pillar-card p-6 glow-gold-soft relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-gold-500/35 bg-gold-500/10 text-[10px] tracking-[0.18em] uppercase text-gold-300">
              {zh ? offer.badgeZh : offer.badgeEn}
            </span>
            {fullRedeemCost > 0 && (
              <span className="text-[11px] font-mono text-gold-300/85">
                {zh ? `或 ${fullRedeemCost} ✦ 全額免付` : `or ${fullRedeemCost} ✦ free`}
              </span>
            )}
          </div>

          <h1 className="font-serif text-2xl text-paper-100 leading-snug">
            {zh ? offer.titleZh : offer.titleEn}
          </h1>

          <div className="mt-4 pb-4 border-b border-white/[0.08] flex items-baseline gap-2.5 flex-wrap">
            <span className="font-serif text-4xl text-gold-300">{finalPriceStr}</span>
            {finalPayableCents < baseCents && (
              <span className="text-sm font-mono text-paper-300/45 line-through">{offer.price}</span>
            )}
            <span className="text-xs text-paper-300/65">
              {zh ? offer.periodZh : offer.periodEn}
            </span>
          </div>

          {bonusCreditsOnPurchase > 0 && (
            <div className="mt-3 rounded-xl bg-gold-500/10 border border-gold-500/25 px-3 py-2 text-xs text-gold-200">
              {zh
                ? `✦ 付款成功即自動向你的聖殿金庫充入 +${bonusCreditsOnPurchase} ✦ 靈犀積分`
                : `✦ Includes +${bonusCreditsOnPurchase} ✦ Daimon Credits credited immediately upon payment`}
            </div>
          )}

          <ul className="mt-4 space-y-2.5">
            {(zh ? offer.bulletsZh : offer.bulletsEn).map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-paper-200/90 leading-relaxed">
                <span className="text-gold-400 mt-0.5 text-xs">◆</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {error && (
          <div className="mt-4 rounded-xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}
      </div>

      <div className="mt-5 pt-2 space-y-2.5">
        {alreadyUnlocked ? (
          <button
            type="button"
            onClick={() => router.push(returnUrl.startsWith('/') ? returnUrl : '/reading')}
            className="w-full min-h-[54px] rounded-2xl bg-gold-500/20 border border-gold-400/60 text-gold-200 font-semibold text-sm tracking-wide press-effect"
          >
            {zh ? '✦ 你已擁有此權益 · 直接開啟 →' : '✦ Already Unlocked · Open Dossier →'}
          </button>
        ) : (
          <>
            {canRedeemFullFree && (
              <button
                type="button"
                disabled={redeeming}
                onClick={() => void handleFullCreditRedeem()}
                className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-emerald-400 via-gold-300 to-gold-400 text-[#09090B] font-bold text-sm tracking-wide shadow-lg press-effect disabled:opacity-60"
              >
                {redeeming
                  ? (zh ? '正在用靈犀積分解鎖…' : 'Redeeming Credits…')
                  : (zh
                      ? `✦ 用 ${fullRedeemCost} 積分 0 元立即解鎖（餘額 ${creditBalance} ✦）`
                      : `✦ Redeem ${fullRedeemCost} ✦ for $0 Instant Unlock`)}
              </button>
            )}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={loading}
              className={`w-full min-h-[54px] rounded-2xl font-semibold text-sm tracking-wide press-effect disabled:opacity-60 flex items-center justify-center gap-2 ${
                canRedeemFullFree
                  ? 'border border-gold-500/40 bg-white/[0.03] text-gold-200'
                  : 'bg-gradient-to-r from-[#C9A96E] via-[#DEC18B] to-[#B89456] text-[#09090B] shadow-lg glow-gold'
              }`}
            >
              {loading
                ? (zh ? '正在連接 Stripe 安全收銀台…' : 'Connecting to Stripe Secure Checkout…')
                : (zh ? `Stripe 安全付款解鎖 · ${finalPriceStr}` : `Pay via Stripe · ${finalPriceStr}`)}
            </button>
          </>
        )}

        <p className="text-[11px] text-center text-paper-300/50 leading-relaxed">
          {zh
            ? '由 Stripe 加密處理（支援 Apple Pay、Google Pay 與全球信用卡）。未完成付款不會扣除任何積分。'
            : 'Encrypted by Stripe (Apple Pay, Google Pay & cards). Credits are never deducted unless payment completes.'}
        </p>
      </div>
    </main>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<main className="min-h-[100dvh] bg-pattern" />}>
      <PaySheetContent />
    </Suspense>
  );
}
