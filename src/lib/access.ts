import { addDays, dstr } from './srs';

/** Uji coba gratis 7 hari, lalu langganan. */
export const TRIAL_DAYS = 7;
/**
 * Selama pembayaran belum tersambung, aplikasi tidak dikunci setelah uji coba
 * (agar tidak ada pengguna yang terkunci tanpa cara membayar). Ubah ke true setelah pembayaran aktif.
 */
export const PAYMENTS_READY = false;

export const PLANS = {
  month: { idr: 93000, usd: 6, days: 30 },
  year: { idr: 781000, usd: 50, days: 365 }, // 12 bulan dengan potongan 30%
} as const;
export type PlanId = keyof typeof PLANS;
export const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');

export interface Access { trialEnds: string; daysLeft: number; inTrial: boolean; paidUntil: string | null; paid: boolean; allowed: boolean }
export function access(trialStart: string, paidUntil: string | null, today: Date = new Date()): Access {
  const start = new Date(trialStart + 'T00:00:00');
  const trialEnds = addDays(TRIAL_DAYS, isNaN(start.getTime()) ? today : start);
  const t = dstr(today);
  const daysLeft = Math.max(0, Math.round((new Date(trialEnds + 'T00:00:00').getTime() - new Date(t + 'T00:00:00').getTime()) / 86400000));
  const inTrial = t < trialEnds;
  const paid = !!paidUntil && t <= paidUntil;
  return { trialEnds, daysLeft, inTrial, paidUntil, paid, allowed: paid || inTrial || !PAYMENTS_READY };
}
