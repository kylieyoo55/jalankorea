import { useSyncExternalStore } from 'react';
import { getClient, supabaseConfigured, type SbSession } from './supabase';
import { getState, resetState, subscribe, type AppState } from './store';

export type AuthStatus = 'disabled' | 'loading' | 'signedOut' | 'signedIn';
export interface AuthState { status: AuthStatus; user: { id: string; email?: string; name?: string; provider?: string } | null; guest: boolean; error: string | null; recovery?: boolean }
const GUEST_KEY = 'jalanGuest';
const readGuest = () => { try { return localStorage.getItem(GUEST_KEY) === '1'; } catch { return false; } };

let auth: AuthState = { status: supabaseConfigured() ? 'loading' : 'disabled', user: null, guest: readGuest(), error: null };
const listeners = new Set<() => void>();
const setAuth = (p: Partial<AuthState>) => { auth = { ...auth, ...p }; listeners.forEach((l) => l()); };
export const getAuth = () => auth;
export const useAuth = () => useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => auth, () => auth);

/** Perlu menampilkan layar masuk? Hanya jika Supabase aktif, belum masuk, dan belum memilih tamu. */
export const needsLogin = (a: AuthState) => a.status === 'signedOut' && !a.guest;

/** Gabungkan progres lokal dan server: yang lebih jauh (langkah, lalu XP) menang. Fungsi murni agar bisa diuji. */
export function mergeProgress(local: AppState, remote: Partial<AppState> | null | undefined): AppState {
  if (!remote || typeof remote !== 'object') return local;
  const rs = remote.step ?? 1, rx = remote.xp ?? 0;
  const remoteWins = rs > local.step || (rs === local.step && rx > local.xp);
  // uji coba selalu dihitung dari tanggal mulai paling awal, agar tidak bisa diulang dengan perangkat lain
  const trialStart = remote.trialStart && remote.trialStart < local.trialStart ? remote.trialStart : local.trialStart;
  // onboarding yang sudah selesai di salah satu sisi tidak ditanyakan lagi
  const onboard = local.onboard?.done || !remote.onboard?.done ? local.onboard : { ...local.onboard, ...remote.onboard };
  if (remoteWins) return { ...local, ...remote, lang: local.lang, trialStart, onboard: remote.onboard?.done ? { ...local.onboard, ...remote.onboard } : local.onboard } as AppState;
  if (onboard !== local.onboard) return { ...local, trialStart, onboard };
  return trialStart !== local.trialStart ? { ...local, trialStart } : local;
}

function toUser(s: SbSession | null) {
  if (!s) return null;
  const u = s.user;
  return { id: u.id, email: u.email, name: u.user_metadata?.full_name ?? u.user_metadata?.name, provider: u.app_metadata?.provider };
}
let started = false;
export async function initAuth(): Promise<void> {
  if (started) return; started = true;
  const c = await getClient();
  if (!c) { setAuth({ status: 'disabled' }); return; }
  const { data } = await c.auth.getSession();
  const u = toUser(data.session);
  setAuth({ status: u ? 'signedIn' : 'signedOut', user: u });
  if (u) void pullProgress();
  c.auth.onAuthStateChange((e, session) => {
    const nu = toUser(session);
    setAuth({ status: nu ? 'signedIn' : 'signedOut', user: nu, error: null, ...(e === 'PASSWORD_RECOVERY' ? { recovery: true } : {}) });
    if (nu) void pullProgress();
  });
  // simpan progres ke server (ditunda 2 detik setelah perubahan terakhir)
  let timer: ReturnType<typeof setTimeout> | undefined;
  subscribe(() => { if (auth.status !== 'signedIn') return; clearTimeout(timer); timer = setTimeout(() => { void pushProgress(); }, 2000); });
}
export async function signIn(provider: 'google' | 'apple'): Promise<void> {
  const c = await getClient();
  if (!c) { setAuth({ error: 'Login belum diaktifkan di server ini.' }); return; }
  const { error } = await c.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin + '/classic/' } });
  if (error) setAuth({ error: 'Gagal membuka halaman masuk. Coba lagi.' });
}
export type EmailResult = 'ok' | 'checkEmail' | 'invalid' | 'exists' | 'weak' | 'unconfirmed' | 'rate' | 'error';
function emailError(e: { code?: string; message: string }): EmailResult {
  const c = e.code ?? '', m = e.message.toLowerCase();
  if (c === 'invalid_credentials' || m.includes('invalid login')) return 'invalid';
  if (c === 'user_already_exists' || m.includes('already registered')) return 'exists';
  if (c === 'weak_password' || m.includes('password should')) return 'weak';
  if (c === 'email_not_confirmed' || m.includes('not confirmed')) return 'unconfirmed';
  if (c.includes('rate_limit') || m.includes('rate limit')) return 'rate';
  return 'error';
}
/** Masuk atau daftar dengan email dan kata sandi. */
export async function signInWithEmail(email: string, password: string, mode: 'signIn' | 'signUp'): Promise<EmailResult> {
  try {
    const c = await getClient();
    if (!c) return 'error';
    if (mode === 'signIn') {
      const { error } = await c.auth.signInWithPassword({ email, password });
      return error ? emailError(error) : 'ok';
    }
    const { data, error } = await c.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    if (error) return emailError(error);
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return 'exists';
    return data.session ? 'ok' : 'checkEmail';
  } catch { return 'error'; }
}
export async function signOut(): Promise<void> {
  const c = await getClient(); if (c) await c.auth.signOut();
  try { localStorage.removeItem(GUEST_KEY); } catch { /* abaikan */ }
  setAuth({ status: c ? 'signedOut' : 'disabled', user: null, guest: false });
}
export function continueAsGuest(): void { try { localStorage.setItem(GUEST_KEY, '1'); } catch { /* abaikan */ } setAuth({ guest: true }); }
export function showLogin(): void { try { localStorage.removeItem(GUEST_KEY); } catch { /* abaikan */ } setAuth({ guest: false }); }

export async function pushProgress(): Promise<boolean> {
  try {
    const c = await getClient(); if (!c || !auth.user) return false;
    const { error } = await c.from('user_progress').upsert({ user_id: auth.user.id, data: getState(), updated_at: new Date().toISOString() });
    return !error;
  } catch { return false; }
}
export async function pullProgress(): Promise<void> {
  try {
    const c = await getClient(); if (!c || !auth.user) return;
    const { data } = await c.from('user_progress').select('data, updated_at').eq('user_id', auth.user.id).maybeSingle();
    const merged = mergeProgress(getState(), data?.data as Partial<AppState> | undefined);
    if (merged !== getState()) resetState(merged); else await pushProgress();
  } catch { /* progres lokal tetap aman */ }
}

/** S05 langkah 1: kirim tautan atur ulang kata sandi. */
export async function requestReset(email: string): Promise<'ok' | 'rate' | 'error'> {
  try {
    const c = await getClient(); if (!c) return 'error';
    const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/classic/' });
    return error ? (emailError(error) === 'rate' ? 'rate' : 'error') : 'ok';
  } catch { return 'error'; }
}
/** S05 langkah 2: simpan kata sandi baru setelah membuka tautan dari email. */
export async function updatePassword(password: string): Promise<'ok' | 'weak' | 'error'> {
  try {
    const c = await getClient(); if (!c) return 'error';
    const { error } = await c.auth.updateUser({ password });
    if (error) return emailError(error) === 'weak' ? 'weak' : 'error';
    setAuth({ recovery: false }); return 'ok';
  } catch { return 'error'; }
}
