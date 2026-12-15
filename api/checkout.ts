// Membuat halaman pembayaran Stripe (kartu, Apple Pay, Google Pay) untuk langganan.
import { PLANS, admin, json, originOf, stripe, userFrom, type PlanId } from './_lib';

export async function POST(req: Request): Promise<Response> {
  try {
    const user = await userFrom(req);
    if (!user) return json({ error: 'not_signed_in' }, 401);
    const { plan } = (await req.json().catch(() => ({}))) as { plan?: string };
    if (plan !== 'month' && plan !== 'year') return json({ error: 'bad_plan' }, 400);
    const p = PLANS[plan as PlanId];
    const s = stripe(); const db = admin();

    // satu pelanggan Stripe per akun
    const { data: row } = await db.from('subscriptions').select('stripe_customer_id, status').eq('user_id', user.id).maybeSingle();
    if (row && ['active', 'trialing', 'past_due'].includes(row.status)) return json({ error: 'already_subscribed' }, 409);
    let customer = row?.stripe_customer_id as string | undefined;
    if (!customer) {
      const c = await s.customers.create({ email: user.email, metadata: { user_id: user.id } });
      customer = c.id;
      await db.from('subscriptions').upsert({ user_id: user.id, status: 'none', stripe_customer_id: customer, updated_at: new Date().toISOString() });
    }

    const origin = originOf(req);
    const session = await s.checkout.sessions.create({
      mode: 'subscription',
      customer,
      client_reference_id: user.id,
      line_items: [{
        quantity: 1,
        price_data: { currency: 'idr', unit_amount: p.idr * 100, recurring: { interval: p.interval }, product_data: { name: p.name } },
      }],
      subscription_data: { metadata: { user_id: user.id, plan } },
      allow_promotion_codes: true,
      locale: 'auto',
      success_url: `${origin}/?paid=1`,
      cancel_url: `${origin}/?paid=0`,
    });
    return json({ url: session.url });
  } catch (e) {
    console.error('checkout', e);
    return json({ error: 'server_error' }, 500);
  }
}
