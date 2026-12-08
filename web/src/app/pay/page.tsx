'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { getAnonymousId, track } from '@/lib/analytics';
import { OFFERS, OFFER_ALIASES } from '@/lib/pay-offers';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';
import {
  captureUrlAttribution,
  DEFAULT_LAUNCH_PROMO,
  getStoredAttribution,
  setActivePromoCode,
} from '@/lib/attribution';

function computeDiscountPrice(priceStr: string): string {
  const num = parseFloat(priceStr.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num)) return priceStr;
  return `$${(num * 0.8).toFixed(2)}`;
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
    const check = () => {
      if (selectedSku === 'chat-pack') {
        setAlreadyUnlocked(isSanctuaryMember());
      } else {
        setAlreadyUnlocked(hasSkuAccess(selectedSku));
      }
    };
    check();
    void syncServerEntitlements().then(check);
  }, [selectedSku]);

  const offer = OFFERS[selectedSku] || OFFERS['sanctuary-year'];
  const discountedPrice =
    promoEnabled && promoCode === DEFAULT_LAUNCH_PROMO
      ? computeDiscountPrice(offer.price)
      : offer.price;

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
            || (zh ? '暫無法發起安全結帳，請稍後重試。' : 'Unable to start secure checkout right now. Please try again.'),
        );
        setLoading(false);
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError(zh ? '網絡連接異常，請重試。' : 'Network connection interrupted. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[100dvh] flex flex-col justify-between px-4 pt-5 pb-8 bg-pattern max-w-md mx-auto">
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => router.push(returnUrl.startsWith('/') ? returnUrl : '/pricing')}
            className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 text-xs tracking-wider uppercase text-paper-300/75 hover:text-gold-400"
          >
            <span>←</span>
            <span>{zh ? '返回' : 'Back'}</span>
          </button>
          <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
            DAIMON SANCTUARY
          </span>
          <Link
            href="/pricing"
            className="min-h-[44px] px-2 -mr-2 inline-flex items-center text-xs text-paper-300/60 hover:text-gold-400"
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
          className={`w-full mb-4 rounded-xl px-3.5 py-2.5 border text-left flex items-center justify-between transition-all ${
            promoEnabled
              ? 'border-gold-400/50 bg-gold-500/15 text-gold-200'
              : 'border-white/10 bg-white/[0.02] text-paper-300/65'
          }`}
        >
          <div className="text-xs">
            <span className="font-semibold">
              {promoEnabled
                ? (zh ? `✦ 首發週 8 折禮遇碼 ${promoCode} 已自動套用` : `✦ Launch 20% Off (${promoCode}) Auto-Applied`)
                : (zh ? `點此啟用首發 8 折優惠碼 (${promoCode})` : `Tap to apply 20% Launch Offer (${promoCode})`)}
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-void/70 text-gold-300">
            {promoEnabled ? '-20%' : 'OFF'}
          </span>
        </button>

        {offer.isSub && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.08] mb-4">
            <button
              type="button"
              onClick={() => { navigator.vibrate?.(6); setSelectedSku('sanctuary-year'); }}
              className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                selectedSku === 'sanctuary-year'
                  ? 'bg-gold-500/20 text-gold-200 border border-gold-500/40'
                  : 'text-paper-300/65 hover:text-paper-100'
              }`}
            >
              {zh ? '年卡 · 折上再省 37%' : 'Annual · Extra -37%'}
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
              {zh ? '靈活月卡' : 'Monthly Pass'}
            </button>
          </div>
        )}

        <section className="pillar-card p-6 glow-gold-soft relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-gold-500/35 bg-gold-500/10 text-[10px] tracking-[0.18em] uppercase text-gold-300 mb-3">
            {zh ? offer.badgeZh : offer.badgeEn}
          </div>

          <h1 className="font-serif text-2xl text-paper-100 leading-snug">
            {zh ? offer.titleZh : offer.titleEn}
          </h1>

          <div className="mt-4 pb-4 border-b border-white/[0.08] flex items-baseline gap-2.5 flex-wrap">
            <span className="font-serif text-4xl text-gold-300">{discountedPrice}</span>
            {discountedPrice !== offer.price && (
              <span className="text-sm font-mono text-paper-300/45 line-through">{offer.price}</span>
            )}
            <span className="text-xs text-paper-300/65">
              {zh ? offer.periodZh : offer.periodEn}
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            {(zh ? offer.bulletsZh : offer.bulletsEn).map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-paper-200/90 leading-relaxed">
                <span className="text-gold-400 mt-0.5 text-xs">◆</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {!offer.isSub && (
          <button
            type="button"
            onClick={() => {
              navigator.vibrate?.(8);
              setSelectedSku('sanctuary-year');
            }}
            className="mt-3.5 w-full text-left rounded-2xl border border-gold-500/25 bg-gold-500/[0.05] hover:bg-gold-500/[0.09] p-4 transition-all press-effect"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] tracking-[0.16em] uppercase text-gold-300 font-medium">
                {zh ? '或升級全年無限暢享 · 聖殿年卡' : 'Or Unlock Everything · Sanctuary Annual'}
              </span>
              <span className="text-sm font-serif text-gold-300">
                {promoEnabled ? '$47.99/yr →' : '$59.99/yr →'}
              </span>
            </div>
            <p className="mt-1 text-xs text-paper-300/65 leading-relaxed">
              {zh
                ? '包含本次專卷 + 全站合盤、大運時間軸與無限次守護靈深度推演（首發折後僅 $3.99/月）。'
                : 'Includes this dossier plus unlimited Daimon conversations, all Bond modes, and 80-year timing ($3.99/mo with DAIMON20).'}
            </p>
          </button>
        )}

        {offer.isSub && selectedSku !== normalizedKey && !OFFERS[normalizedKey]?.isSub && (
          <button
            type="button"
            onClick={() => setSelectedSku(normalizedKey)}
            className="mt-3 w-full min-h-[44px] py-2.5 text-center text-xs text-paper-300/65 hover:text-gold-300"
          >
            {zh
              ? `← 僅購買單次「${OFFERS[normalizedKey].titleZh}」`
              : `← Just unlock "${OFFERS[normalizedKey].titleEn}" once`}
          </button>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] py-2 px-1.5">
            <div className="text-[10px] text-gold-400 font-semibold">Apple Pay</div>
            <div className="text-[10px] text-paper-300/55 mt-0.5">{zh ? 'Stripe 加密' : 'Stripe Live'}</div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] py-2 px-1.5">
            <div className="text-[10px] text-gold-400 font-semibold">{zh ? '秒級解鎖' : 'Instant'}</div>
            <div className="text-[10px] text-paper-300/55 mt-0.5">{zh ? '付畢即開' : 'Zero Wait'}</div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] py-2 px-1.5">
            <div className="text-[10px] text-gold-400 font-semibold">{zh ? '跨端恢復' : 'Cloud Vault'}</div>
            <div className="text-[10px] text-paper-300/55 mt-0.5">{zh ? '換機不丟' : 'Sync Anytime'}</div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}
      </div>

      <div className="mt-6 pt-2">
        {alreadyUnlocked ? (
          <button
            type="button"
            onClick={() => router.push(returnUrl.startsWith('/') ? returnUrl : '/reading')}
            className="w-full min-h-[54px] rounded-2xl bg-gold-500/20 border border-gold-400/60 text-gold-200 font-semibold text-sm tracking-wide press-effect"
          >
            {zh ? '✦ 你已擁有此權益 · 直接開啟 →' : '✦ Already Unlocked · Open Dossier →'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCheckout}
            disabled={loading}
            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#C9A96E] via-[#DEC18B] to-[#B89456] text-[#09090B] font-semibold text-sm tracking-wide shadow-lg glow-gold press-effect disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading
              ? (zh ? '正在連接 Stripe 安全收銀台…' : 'Connecting to Stripe Secure Checkout…')
              : (zh ? `立即安全解鎖 · ${discountedPrice}` : `Continue to Secure Checkout · ${discountedPrice}`)}
          </button>
        )}

        <p className="mt-3 text-[11px] text-center text-paper-300/50 leading-relaxed">
          {zh
            ? '由 Stripe 加密處理（支援 Apple Pay、Google Pay 與全球信用卡）。訂閱可隨時一鍵取消。'
            : 'Encrypted by Stripe (Apple Pay, Google Pay & cards). Cancel subscriptions anytime in one tap.'}
        </p>

        <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-paper-300/45">
          <Link href="/terms" className="hover:text-gold-400 py-1">{zh ? '服務條款' : 'Terms'}</Link>
          <span>·</span>
          <Link href="/privacy" className="hover:text-gold-400 py-1">{zh ? '隱私政策' : 'Privacy'}</Link>
          <span>·</span>
          <Link href="/refund" className="hover:text-gold-400 py-1">{zh ? '退款說明' : 'Refunds'}</Link>
        </div>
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
