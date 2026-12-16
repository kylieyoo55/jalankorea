import type { AnswerLog } from '../types';

// Opsional: bila VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY diisi, login, progres, dan log jawaban memakai Supabase.
// Tanpa konfigurasi, semua fungsi tidak melakukan apa-apa dan aplikasi tetap jalan dengan penyimpanan lokal.
export interface SbUser { id: string; email?: string; user_metadata?: { full_name?: string; name?: string; avatar_url?: string }; app_metadata?: { provider?: string } }
export interface SbSession { user: SbUser }
export interface SbAuthError { message: string; code?: string; status?: number }
export interface SbClient {
  from: (t: string) => {
    insert: (rows: unknown[]) => Promise<{ error: unknown }>;
    upsert: (row: unknown) => Promise<{ error: unknown }>;
    select: (cols: string) => { eq: (c: string, v: string) => { maybeSingle: () => Promise<{ data: { data: unknown; updated_at: string } | null; error: unknown }> } };
  };
  auth: {
    getUser: () => Promise<{ data: { user: SbUser | null } }>;
    getSession: () => Promise<{ data: { session: SbSession | null } }>;
    onAuthStateChange: (cb: (event: string, session: SbSession | null) => void) => { data: { subscription: { unsubscribe: () => void } } };
    signInWithOAuth: (o: { provider: 'google' | 'apple'; options?: { redirectTo?: string } }) => Promise<{ error: unknown }>;
    signInWithPassword: (o: { email: string; password: string }) => Promise<{ data: { session: SbSession | null }; error: SbAuthError | null }>;
    signUp: (o: { email: string; password: string; options?: { emailRedirectTo?: string } }) => Promise<{ data: { session: SbSession | null; user: (SbUser & { identities?: unknown[] }) | null }; error: SbAuthError | null }>;
    signOut: () => Promise<{ error: unknown }>;
    resetPasswordForEmail: (email: string, o?: { redirectTo?: string }) => Promise<{ error: SbAuthError | null }>;
    updateUser: (o: { password: string }) => Promise<{ error: SbAuthError | null }>;
  };
}
let client: SbClient | null | undefined;
export const supabaseConfigured = () => !!(import.meta.env?.VITE_SUPABASE_URL && import.meta.env?.VITE_SUPABASE_ANON_KEY);

// "Ingat saya" (remember me): bila dimatikan, sesi login hanya disimpan sampai browser/tab ditutup (sessionStorage).
const REMEMBER_KEY = 'jalanRemember';
const ls = () => (typeof localStorage === 'undefined' ? null : localStorage);
export const getRemember = () => ls()?.getItem(REMEMBER_KEY) !== '0';
/** Simpan pilihan "ingat saya". Dipanggil sebelum login; klien Supabase dibuat ulang dengan penyimpanan yang sesuai. */
export function setRemember(on: boolean) {
  ls()?.setItem(REMEMBER_KEY, on ? '1' : '0');
  client = undefined;
}

export async function getClient(): Promise<SbClient | null> {
  if (client !== undefined) return client;
  const url = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !key) return (client = null);
  const { createClient } = await import('@supabase/supabase-js');
  const storage = !getRemember() && typeof sessionStorage !== 'undefined' ? sessionStorage : undefined;
  return (client = createClient(url, key, storage ? { auth: { storage } } : undefined) as unknown as SbClient);
}
export async function syncLogs(logs: AnswerLog[], mode: 'LESSON' | 'SRS_REVIEW' | 'MOCK_EXAM'): Promise<boolean> {
  try {
    const c = await getClient();
    if (!c || !logs.length) return false;
    const { data } = await c.auth.getUser();
    if (!data.user) return false;
    const rows = logs.map((l) => ({ user_id: data.user!.id, question_code: l.questionId, selected_option: l.selected, is_correct: l.correct, time_spent_sec: l.timeSec, attempt_mode: mode }));
    const { error } = await c.from('user_question_logs').insert(rows);
    return !error;
  } catch { return false; }
}
