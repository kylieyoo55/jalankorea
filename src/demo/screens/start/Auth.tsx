// Masuk: Google, email, atau tanpa akun.
import { useState } from 'react';
import { getClient, getRemember, setRemember, supabaseConfigured } from '../../../lib/supabase';
import { act } from '../../state/store';
import { B, Ch, I, Screen } from '../../ui';
import { useText } from '../shared';
import EmailSheet from './EmailSheet';

export default function Auth() {
  const { T } = useText();
  const [email, setEmail] = useState(false); const [err, setErr] = useState('');
  const [remember, setRem] = useState(getRemember);
  const toggle = () => { setRem(!remember); setRemember(!remember); };
  const google = async () => {
    setRemember(remember);
    const c = await getClient();
    if (!c) { setErr(T('Login Google belum tersedia di sini.', 'Google login is not available here.')); return; }
    const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/' } });
    if (error) setErr(T('Gagal membuka halaman masuk. Coba lagi.', 'Could not open sign-in. Try again.'));
  };
  return (
    <Screen foot={<div className="space-y-3">
      {supabaseConfigured() && <B v="line" onClick={google}><span className="text-lg font-bold text-[#4285F4]">G</span>{T('Lanjut dengan Google', 'Continue with Google')}</B>}
      {supabaseConfigured() && <B v="line" onClick={() => { setRemember(remember); setEmail(true); }}><I.mail cls="h-5 w-5" />{T('Lanjut dengan Email', 'Continue with Email')}</B>}
      {supabaseConfigured() && <label className="flex cursor-pointer select-none items-center justify-center gap-2 py-1 text-[15px] font-semibold">
        <input type="checkbox" checked={remember} onChange={toggle} className="h-5 w-5 accent-[#48BCA2]" />
        {T('Ingat saya', 'Remember me')}
      </label>}
      <B onClick={() => act.set({ auth: 'guest' })}>{T('Mulai Tanpa Akun', 'Start without an account')}</B>
      {err && <p className="text-center text-sm text-peach-dark" role="alert">{err}</p>}
      <p className="text-center text-xs text-ink-mute">{T('Dengan melanjutkan, Anda setuju dengan ', 'By continuing you agree to the ')}<a className="underline" href="/terms.html" target="_blank" rel="noreferrer">{T('Ketentuan', 'Terms')}</a> & <a className="underline" href="/privacy.html" target="_blank" rel="noreferrer">{T('Privasi', 'Privacy')}</a></p>
    </div>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="flex items-end -space-x-6"><Ch c="tiger" cls="anim-float h-40" /><Ch c="rabbit" cls="anim-float h-32" /></div>
        <h1 className="mt-5 text-[26px] font-bold leading-tight">{T('Belajar bahasa Korea untuk EPS-TOPIK & TOPIK', 'Learn Korean for EPS-TOPIK & TOPIK')}</h1>
        <p className="mt-2 text-ink-soft">{T('Dari Hangul sampai mahir, langkah demi langkah bersama 6 teman hewan.', 'From Hangul to advanced, step by step with 6 animal friends.')}</p>
      </div>
      {email && <EmailSheet onClose={() => setEmail(false)} />}
    </Screen>
  );
}
