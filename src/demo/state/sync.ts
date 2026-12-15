// Simpan kemajuan ke Supabase untuk pengguna yang login (tabel jk_demo_progress, lihat supabase/demo_progress.sql).
// Pengguna tanpa akun: data hanya di perangkat. Bila tabel belum dibuat, sinkron diam-diam dimatikan.
import { getClient, supabaseConfigured, type SbClient } from '../../lib/supabase';
import { getDemo, replace, subscribe, type DemoState } from './store';

const TABLE = 'jk_demo_progress';
let started = false;
let userId: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let off = false;
let applying = false;

/** Bagian status yang tidak ikut disimpan di server. */
/** Tabel belum dibuat → matikan sinkron. Error lain (internet putus dll.) → coba lagi nanti. */
const missingTable = (e: { code?: string; message?: string }) => e.code === 'PGRST205' || e.code === '42P01' || /does not exist|could not find the table/i.test(e.message ?? '');
let retry: ReturnType<typeof setTimeout> | undefined;

const strip = (s: DemoState) => { const { auth: _a, email: _e, ...rest } = s; return rest; };

async function pull(c: SbClient, uid: string) {
  const { data, error } = await c.from(TABLE).select('data, updated_at').eq('user_id', uid).maybeSingle();
  if (error) {
    if (missingTable(error)) { off = true; console.warn('[sync] tabel kemajuan belum tersedia; hanya simpan di perangkat.'); }
    else { clearTimeout(retry); retry = setTimeout(() => { if (userId === uid) void pull(c, uid); }, 30000); }
    return;
  }
  const local = getDemo();
  const remote = data?.data as Partial<DemoState> | undefined;
  const remoteAt = data ? new Date(data.updated_at).getTime() : 0;
  if (remote && remoteAt > (local.savedAt || 0)) {
    applying = true;
    replace({ ...local, ...remote, auth: local.auth, email: local.email, savedAt: remoteAt } as DemoState);
    applying = false;
  } else await push(c, uid);
}

async function push(c: SbClient, uid: string) {
  if (off) return;
  const s = getDemo();
  const { error } = await c.from(TABLE).upsert({ user_id: uid, data: strip(s), updated_at: new Date(s.savedAt || Date.now()).toISOString() });
  if (error) {
    if (missingTable(error)) { off = true; console.warn('[sync] tabel kemajuan belum tersedia; hanya simpan di perangkat.'); }
    else { clearTimeout(retry); retry = setTimeout(() => { if (userId === uid) void push(c, uid); }, 30000); }
  }
}

/** Mulai sinkron sekali saat aplikasi dibuka. */
export function startSync() {
  if (started || !supabaseConfigured()) return;
  started = true;
  void getClient().then(async (c) => {
    if (!c) return;
    const go = async (uid: string | null) => { userId = uid; if (uid && !off) await pull(c, uid); };
    const { data } = await c.auth.getSession();
    await go(data.session?.user.id ?? null);
    c.auth.onAuthStateChange((_e, session) => { const uid = session?.user.id ?? null; if (uid !== userId) void go(uid); });
    subscribe(() => {
      if (applying || !userId || off) return;
      clearTimeout(timer);
      timer = setTimeout(() => { if (userId) void push(c, userId); }, 2500);
    });
    // simpan segera saat aplikasi ditutup / disembunyikan
    const flush = () => { if (userId && !off && timer) { clearTimeout(timer); timer = undefined; void push(c, userId); } };
    addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  }).catch(() => { /* abaikan */ });
}
