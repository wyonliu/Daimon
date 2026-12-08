import { NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
import {
  DAILY_CHECKIN_CREDITS,
  getWalletSummary,
  REFERRAL_INVITER_CREDITS,
  SKU_CREDIT_GRANT_ON_PURCHASE,
  SKU_CREDIT_REDEEM_COST,
  WELCOME_CREDITS,
} from '@/lib/server/credits';
import { listActivePaidSkus } from '@/lib/server/payments';

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req.cookies.get('daimon_session')?.value).catch(() => null);
  const anon = req.nextUrl.searchParams.get('anonymousId') || '';

  if (!user) {
    return Response.json({
      ok: true,
      signedIn: false,
      welcomeCredits: WELCOME_CREDITS,
      dailyCheckinCredits: DAILY_CHECKIN_CREDITS,
      referralCredits: REFERRAL_INVITER_CREDITS,
      skuRedeemCosts: SKU_CREDIT_REDEEM_COST,
      skuPurchaseGrants: SKU_CREDIT_GRANT_ON_PURCHASE,
    });
  }

  const [wallet, entitlements] = await Promise.all([
    getWalletSummary(user.id),
    listActivePaidSkus({ userId: user.id, anonymousId: anon }),
  ]);

  return Response.json({
    ok: true,
    signedIn: true,
    user,
    wallet,
    entitlements,
    welcomeCredits: WELCOME_CREDITS,
    dailyCheckinCredits: DAILY_CHECKIN_CREDITS,
    referralCredits: REFERRAL_INVITER_CREDITS,
    skuRedeemCosts: SKU_CREDIT_REDEEM_COST,
    skuPurchaseGrants: SKU_CREDIT_GRANT_ON_PURCHASE,
  });
}
