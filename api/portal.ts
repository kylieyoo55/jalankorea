// Halaman Stripe untuk mengelola langganan: batalkan, ganti kartu, lihat tagihan.
import { admin, json, originOf, stripe, userFrom } from './_lib';

export async function POST(req: Request): Promise<Response> {
  try {
    const user = await userFrom(req);
    if (!user) return json({ error: 'not_signed_in' }, 401);
    const { data: row } = await admin().from('subscriptions').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    if (!row?.stripe_customer_id) return json({ error: 'no_customer' }, 404);
    const session = await stripe().billingPortal.sessions.create({ customer: row.stripe_customer_id, return_url: `${originOf(req)}/` });
    return json({ url: session.url });
  } catch (e) {
    console.error('portal', e);
    return json({ error: 'server_error' }, 500);
  }
}
