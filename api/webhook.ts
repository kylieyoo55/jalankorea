// Stripe memberi tahu hasil pembayaran ke sini. Tanda tangan diperiksa sebelum apa pun disimpan.
import type Stripe from 'stripe';
import { saveSubscription, stripe } from './_lib';

export async function POST(req: Request): Promise<Response> {
  const s = stripe();
  let event: Stripe.Event;
  try {
    const body = await req.text();
    event = await s.webhooks.constructEventAsync(body, req.headers.get('stripe-signature') ?? '', process.env.STRIPE_WEBHOOK_SECRET ?? '');
  } catch {
    return new Response('bad signature', { status: 400 });
  }
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const cs = event.data.object;
        if (cs.mode === 'subscription' && cs.subscription) {
          await saveSubscription(await s.subscriptions.retrieve(typeof cs.subscription === 'string' ? cs.subscription : cs.subscription.id));
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await saveSubscription(event.data.object);
        break;
    }
    return new Response('ok');
  } catch (e) {
    console.error('webhook', event.type, e);
    return new Response('error', { status: 500 }); // Stripe akan mencoba lagi
  }
}
