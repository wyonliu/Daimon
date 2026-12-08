import { NextRequest } from 'next/server';
import { createCheckoutSession, paymentsConfigured } from '@/lib/server/payments';
import { getSessionUser } from '@/lib/server/auth';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'checkout', 10);
  if (blocked) return blocked;

  if (!paymentsConfigured()) {
    return Response.json({ error: 'Payments are not live yet' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const sku = typeof body.sku === 'string' ? body.sku : '';
    const anonymousId = typeof body.anonymousId === 'string' ? body.anonymousId : '';
    const returnUrl = typeof body.returnUrl === 'string' ? body.returnUrl : '/pricing';
    const locale = typeof body.locale === 'string' ? body.locale : 'en';
    const promoCode = typeof body.promoCode === 'string' ? body.promoCode : '';
    const useCreditsOffset = Boolean(body.useCreditsOffset);
    const rawAttr = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};
    const attribution = {
      utmSource: typeof rawAttr.utmSource === 'string' ? rawAttr.utmSource : undefined,
      utmMedium: typeof rawAttr.utmMedium === 'string' ? rawAttr.utmMedium : undefined,
      utmCampaign: typeof rawAttr.utmCampaign === 'string' ? rawAttr.utmCampaign : undefined,
      ref: typeof rawAttr.ref === 'string' ? rawAttr.ref : undefined,
    };

    const user = await getSessionUser(req.cookies.get('daimon_session')?.value).catch(() => null);

    const result = await createCheckoutSession({
      sku,
      userId: user?.id ?? null,
      userEmail: user?.email ?? null,
      anonymousId,
      returnUrl,
      locale,
      promoCode,
      useCreditsOffset,
      attribution,
    });
    if ('error' in result) {
      return Response.json({ error: result.error }, { status: 400 });
    }
    return Response.json({
      checkoutUrl: result.checkoutUrl,
      orderId: result.orderId,
      promoApplied: Boolean(result.promoApplied),
      creditsOffsetUsed: result.creditsOffsetUsed ?? 0,
      creditDiscountCents: result.creditDiscountCents ?? 0,
      effectiveCents: result.effectiveCents,
    });
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
}
