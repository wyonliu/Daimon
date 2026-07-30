'use client';

/**
 * High-ticket premium gate (USD-oriented) for the one-time deep reports
 * (auspicious timing, naming). The free preview shows the ranked result; the
 * full master report + details sit behind this gate. Payment provider is wired
 * by the operator — `onUnlock` routes to checkout.
 */
export default function PremiumGate({
  title,
  subtitle,
  points,
  price,
  priceNote,
  cta,
  onUnlock,
}: {
  title: string;
  subtitle: string;
  points: string[];
  price: string;
  priceNote?: string;
  cta: string;
  onUnlock: () => void;
}) {
  return (
    <div className="relative">
      {/* fade from the locked content above */}
      <div className="reading-fade h-28 -mt-28 relative z-10" />
      <div className="relative z-20 rounded-2xl border border-gold-500/25 bg-gradient-to-b from-void-lighter/95 to-void p-6 sm:p-8">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center">
            <svg className="w-6 h-6 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
        </div>

        <div className="text-center mb-5">
          <h3 className="text-lg font-bold text-gray-100">{title}</h3>
          <p className="text-xs text-gold-500/70 mt-1">{subtitle}</p>
        </div>

        <ul className="space-y-2.5 max-w-sm mx-auto mb-6">
          {points.map((p, i) => (
            <li key={i} className="flex items-start gap-2.5 text-left">
              <svg className="w-4 h-4 mt-0.5 text-gold-500/70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm text-gray-300 leading-relaxed">{p}</span>
            </li>
          ))}
        </ul>

        <button
          onClick={onUnlock}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-base press-effect btn-shimmer block text-center"
        >
          {cta} — <span className="font-display">{price}</span>
        </button>
        {priceNote && <p className="text-center text-[11px] text-gray-500 mt-2.5">{priceNote}</p>}

        <div className="flex items-center justify-center gap-3 text-[10px] text-gray-600 mt-4">
          <span>Secure checkout</span><span>·</span><span>Instant delivery</span>
        </div>
      </div>
    </div>
  );
}
