// Bersama untuk fungsi server (file berawalan _ tidak menjadi URL di Vercel).
import Stripe from 'stripe';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const PLANS = {
  month: { idr: 93000, interval: 'month' as const, name: 'Jalan Korea · Bulanan' },
  year: { idr: 781000, interval: 'year' as const, name: 'Jalan Korea · Tahunan (hemat 30%)' },
};
export type PlanId = keyof typeof PLANS;

const need = (k: string) => { const v = process.env[k]; if (!v) throw new Error(`Missing env ${k}`); return v; };
export const stripe = () => new Stripe(need('STRIPE_SECRET_KEY'));
export const admin = (): SupabaseClient =>
  createClient(process.env.SUPABASE_URL ?? need('VITE_SUPABASE_URL'), need('SUPABASE_SECRET_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });

export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** Pengguna Supabase dari header Authorization: Bearer <access_token>. */
export async function userFrom(req: Request): Promise<{ id: string; email?: string } | null> {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  return error || !data.user ? null : { id: data.user.id, email: data.user.email ?? undefined };
}

export const originOf = (req: Request) => req.headers.get('origin') ?? new URL(req.url).origin;

/** Simpan status langganan Stripe ke tabel subscriptions. */
export async function saveSubscription(sub: Stripe.Subscription): Promise<void> {
  const userId = sub.metadata?.user_id;
  if (!userId) return;
  const item = sub.items.data[0];
  const end = item?.current_period_end ?? (sub as unknown as { current_period_end?: number }).current_period_end ?? null;
  const { error } = await admin().from('subscriptions').upsert({
    user_id: userId,
    status: sub.status,
    plan: sub.metadata?.plan ?? null,
    current_period_end: end ? new Date(end * 1000).toISOString() : null,
    cancel_at_period_end: sub.cancel_at_period_end,
    stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer.id,
    stripe_subscription_id: sub.id,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error('Supabase upsert failed: ' + error.message);
}
