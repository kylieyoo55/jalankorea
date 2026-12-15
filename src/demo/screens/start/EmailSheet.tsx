// Masuk / daftar dengan email (Supabase).
import { useState } from 'react';
import { signInWithEmail } from '../../../lib/auth';
import { act } from '../../state/store';
import { B, Sheet } from '../../ui';
import { useText } from '../shared';

export default function EmailSheet({ onClose }: { onClose: () => void }) {
  const { T } = useText();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signUp'); const [e, setE] = useState(''); const [p, setP] = useState('');
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setMsg('');
    const r = await signInWithEmail(e.trim(), p, mode); setBusy(false);
    const m: Record<string, string> = {
      invalid: T('Email atau kata sandi salah.', 'Wrong email or password.'), exists: T('Email sudah terdaftar. Silakan masuk.', 'Email already registered. Please sign in.'),
      weak: T('Kata sandi minimal 6 karakter.', 'Password must be at least 6 characters.'), unconfirmed: T('Email belum dikonfirmasi.', 'Email not confirmed yet.'),
      rate: T('Terlalu banyak percobaan. Tunggu sebentar.', 'Too many tries. Please wait.'), error: T('Terjadi kesalahan. Coba lagi.', 'Something went wrong. Try again.'),
      checkEmail: T('Cek email Anda untuk konfirmasi, lalu masuk.', 'Check your email to confirm, then sign in.'),
    };
    if (r === 'ok') act.set({ auth: 'email', email: e.trim() }); else setMsg(m[r]);
  };
  const ok = /\S+@\S+\.\S+/.test(e) && p.length >= 6;
  const input = 'mt-1 h-12 w-full rounded-xl border-2 border-line bg-white px-4 text-base outline-none focus:border-mint';
  return (
    <Sheet onClose={onClose}>
      <div className="mb-4 flex rounded-xl bg-cream p-1">{(['signUp', 'signIn'] as const).map((k) => <button key={k} onClick={() => setMode(k)} className={`h-10 flex-1 rounded-lg text-sm font-semibold ${mode === k ? 'bg-white shadow-card' : 'text-ink-soft'}`}>{k === 'signUp' ? T('Daftar', 'Sign up') : T('Masuk', 'Sign in')}</button>)}</div>
      <label className="block text-sm font-semibold">Email<input type="email" autoComplete="email" value={e} onChange={(x) => setE(x.target.value)} className={input} /></label>
      <label className="mt-3 block text-sm font-semibold">{T('Kata sandi', 'Password')}<input type="password" autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'} value={p} onChange={(x) => setP(x.target.value)} className={input} /></label>
      {msg && <p className="mt-3 text-sm text-peach-dark" role="alert">{msg}</p>}
      <B cls="mt-4" disabled={!ok || busy} onClick={go}>{busy ? '...' : mode === 'signUp' ? T('Daftar', 'Sign up') : T('Masuk', 'Sign in')}</B>
    </Sheet>
  );
}
