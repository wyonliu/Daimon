import { NextRequest } from 'next/server';
import { verifyStripeSignature, handleStripeEvent, paymentsConfigured } from '@/lib/server/payments';

/**
 * Stripe Webhook：订单状态与权益的唯一服务端入口。
 * 验签失败一律 400；验签通过才处理事件（幂等）。
 */
export async function POST(req: NextRequest) {
  if (!paymentsConfigured()) {
    return Response.json({ error: 'Payments not configured' }, { status: 503 });
  }
  const rawBody = await req.text();
  if (rawBody.length > 256_000) {
    return Response.json({ error: 'Payload too large' }, { status: 413 });
  }
  const signature = req.headers.get('stripe-signature') || '';
  const valid = await verifyStripeSignature(rawBody, signature);
  if (!valid) {
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }
  const result = await handleStripeEvent(rawBody);
  if ('error' in result) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({ received: true, handled: result.handled });
}
