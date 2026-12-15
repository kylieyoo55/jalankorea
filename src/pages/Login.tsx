import { useState, type FormEvent } from 'react';
import { signIn, signInWithEmail, continueAsGuest, requestReset, updatePassword, useAuth, type EmailResult } from '../lib/auth';
import { useStore } from '../lib/store';
import { tr } from '../lib/i18n';
import { Btn, CharImg, Full, I } from '../components/Ui';

// Login Apple belum disiapkan di Supabase (perlu akun Apple Developer). Ubah ke true setelah disiapkan.
const APPLE_ENABLED = false;

const GoogleG = () => (
  <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
    <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);
const input = 'min-h-[52px] w-full rounded-card border-2 border-line bg-white px-4 text-[15px] text-ink outline-none focus:border-mint';

function PasswordInput({ value, onChange, auto, label }: { value: string; onChange: (v: string) => void; auto: string; label: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} required minLength={6} autoComplete={auto} value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} className={`${input} pr-12`} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan' : 'Tampilkan'} aria-pressed={show} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center text-ink-mute"><I.eye cls="h-5 w-5" /></button>
    </div>
  );
}

// ---------------- S04 Email: masuk / daftar ----------------
function EmailPage({ back, forgot, t }: { back: () => void; forgot: () => void; t: (id: string, en: string) => string }) {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [res, setRes] = useState<EmailResult | null>(null);
  const msg: Record<Exclude<EmailResult, 'ok'>, string> = {
    checkEmail: t('Cek emailmu dan klik tautan konfirmasi, lalu masuk di sini.', 'Check your email and click the confirmation link, then sign in here.'),
    invalid: t('Email atau kata sandi salah.', 'Wrong email or password.'),
    exists: t('Email ini sudah terdaftar. Silakan masuk.', 'This email is already registered. Please sign in.'),
    weak: t('Kata sandi minimal 6 karakter.', 'Password must be at least 6 characters.'),
    unconfirmed: t('Email belum dikonfirmasi. Cek kotak masukmu.', 'Email not confirmed yet. Check your inbox.'),
    rate: t('Terlalu banyak percobaan. Coba lagi beberapa menit lagi.', 'Too many attempts. Try again in a few minutes.'),
    error: t('Gagal masuk. Periksa internet lalu coba lagi.', 'Sign-in failed. Check your connection and try again.'),
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (busy) return;
    setBusy(true); setRes(null);
    const r = await signInWithEmail(email.trim(), pw, mode);
    setBusy(false); setRes(r);
    if (r === 'exists') setMode('signIn');
  };
  return (
    <Full onBack={back} title={mode === 'signIn' ? t('Masuk dengan email', 'Sign in with email') : t('Daftar dengan email', 'Sign up with email')}>
      <div className="mt-4 grid grid-cols-2 rounded-card bg-cream-deep p-1 text-sm font-semibold" role="tablist">
        {(['signIn', 'signUp'] as const).map((m) => <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setRes(null); }} className={`min-h-[44px] rounded-xl ${mode === m ? 'bg-white text-ink shadow-card' : 'text-ink-soft'}`}>{m === 'signIn' ? t('Masuk', 'Sign in') : t('Daftar', 'Sign up')}</button>)}
      </div>
      <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-3">
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" className={input} />
        <PasswordInput value={pw} onChange={setPw} auto={mode === 'signIn' ? 'current-password' : 'new-password'} label={t('Kata sandi', 'Password')} />
        {mode === 'signUp' && <p className="px-1 text-xs text-ink-mute">{t('Minimal 6 karakter', 'At least 6 characters')}</p>}
        {res && res !== 'ok' && <p role={res === 'checkEmail' ? 'status' : 'alert'} className={`rounded-card p-3 text-sm ${res === 'checkEmail' ? 'bg-mint-soft text-mint-dark' : 'bg-peach-soft text-peach-dark'}`}>{msg[res]}</p>}
        <Btn type="submit" disabled={busy}>{busy ? '…' : mode === 'signIn' ? t('Masuk', 'Sign in') : t('Buat akun', 'Create account')}</Btn>
      </form>
      {mode === 'signIn' && <button onClick={forgot} className="mt-4 min-h-[44px] text-sm font-semibold text-mint-dark">{t('Lupa kata sandi?', 'Forgot your password?')}</button>}
    </Full>
  );
}

// ---------------- S05 Atur ulang kata sandi ----------------
function ResetPage({ back, t, recovery }: { back: () => void; t: (id: string, en: string) => string; recovery: boolean }) {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [pw2, setPw2] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'saved' | 'rate' | 'error' | 'weak' | 'mismatch'>('idle');
  if (recovery) {
    const save = async (e: FormEvent) => {
      e.preventDefault(); if (pw !== pw2) { setState('mismatch'); return; }
      setState('busy'); const r = await updatePassword(pw); setState(r === 'ok' ? 'saved' : r);
    };
    return (
      <Full title={t('Kata sandi baru', 'New password')}>
        <form onSubmit={(e) => void save(e)} className="mt-6 space-y-3">
          <PasswordInput value={pw} onChange={setPw} auto="new-password" label={t('Kata sandi baru', 'New password')} />
          <PasswordInput value={pw2} onChange={setPw2} auto="new-password" label={t('Ulangi kata sandi', 'Repeat password')} />
          {state === 'mismatch' && <p role="alert" className="rounded-card bg-peach-soft p-3 text-sm text-peach-dark">{t('Kedua kata sandi tidak sama.', 'The passwords don’t match.')}</p>}
          {(state === 'weak' || state === 'error') && <p role="alert" className="rounded-card bg-peach-soft p-3 text-sm text-peach-dark">{state === 'weak' ? t('Kata sandi minimal 6 karakter.', 'Password must be at least 6 characters.') : t('Gagal menyimpan. Coba lagi.', 'Could not save. Try again.')}</p>}
          <Btn type="submit" disabled={state === 'busy'}>{t('Simpan', 'Save')}</Btn>
        </form>
      </Full>
    );
  }
  const send = async (e: FormEvent) => { e.preventDefault(); setState('busy'); const r = await requestReset(email.trim()); setState(r === 'ok' ? 'sent' : r); };
  return (
    <Full onBack={back} title={t('Lupa kata sandi', 'Forgot password')}>
      {state === 'sent' ? (
        <div className="mt-10 flex flex-col items-center text-center"><span className="flex h-20 w-20 items-center justify-center rounded-full bg-mint-soft text-mint"><I.mail cls="h-10 w-10" /></span>
          <h2 className="mt-5 text-xl font-bold">{t('Email terkirim', 'Email sent')}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t('Buka email kami dan tekan tautannya untuk membuat kata sandi baru.', 'Open our email and tap the link to set a new password.')}</p>
          <Btn v="secondary" cls="mt-8" onClick={back}>{t('Kembali ke masuk', 'Back to sign in')}</Btn></div>
      ) : (
        <form onSubmit={(e) => void send(e)} className="mt-6 space-y-3">
          <p className="text-sm text-ink-soft">{t('Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.', 'Enter your account email. We’ll send a link to set a new password.')}</p>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" className={input} />
          {(state === 'rate' || state === 'error') && <p role="alert" className="rounded-card bg-peach-soft p-3 text-sm text-peach-dark">{state === 'rate' ? t('Terlalu banyak percobaan. Coba lagi nanti.', 'Too many attempts. Try again later.') : t('Gagal mengirim. Coba lagi.', 'Could not send. Try again.')}</p>}
          <Btn type="submit" disabled={state === 'busy'}>{t('Kirim tautan', 'Send link')}</Btn>
        </form>
      )}
    </Full>
  );
}

// ---------------- S03 Masuk ----------------
export default function Login() {
  const s = useStore(); const a = useAuth(); const t = tr(s.lang);
  const [page, setPage] = useState<'main' | 'email' | 'reset'>('main');
  if (a.recovery || page === 'reset') return <ResetPage back={() => setPage('email')} t={t} recovery={!!a.recovery} />;
  if (page === 'email') return <EmailPage back={() => setPage('main')} forgot={() => setPage('reset')} t={t} />;
  return (
    <Full>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <CharImg char="tiger" cls="anim-float h-36" />
        <h1 className="mt-4 text-[26px] font-bold">{t('Masuk ke Jalan Korea', 'Sign in to Jalan Korea')}</h1>
        <p className="mt-2 max-w-xs text-sm text-ink-soft">{t('Progres tersimpan di akunmu dan bisa dibuka di HP lain.', 'Your progress is saved to your account and opens on any phone.')}</p>
      </div>
      <div className="space-y-3">
        <Btn v="secondary" onClick={() => void signIn('google')}><GoogleG />{t('Lanjutkan dengan Google', 'Continue with Google')}</Btn>
        {APPLE_ENABLED && <Btn v="dark" onClick={() => void signIn('apple')}>{t('Lanjutkan dengan Apple', 'Continue with Apple')}</Btn>}
        <Btn v="secondary" onClick={() => setPage('email')}><I.mail cls="h-5 w-5" />{t('Masuk dengan email', 'Sign in with email')}</Btn>
        <div className="flex items-center gap-3 py-1 text-xs font-medium text-ink-mute"><span className="h-px flex-1 bg-line" />{t('atau', 'or')}<span className="h-px flex-1 bg-line" /></div>
        <Btn v="ghost" onClick={continueAsGuest}>{t('Lanjut tanpa akun', 'Continue without an account')}</Btn>
        <p className="-mt-2 text-center text-xs text-ink-mute">{t('Progres hanya tersimpan di HP ini', 'Progress stays on this phone only')}</p>
        {a.error && <p role="alert" className="rounded-card bg-peach-soft p-3 text-sm text-peach-dark">{a.error}</p>}
        <p className="pt-2 text-center text-[11px] leading-relaxed text-ink-mute">
          {t('Dengan melanjutkan, kamu setuju dengan ', 'By continuing you agree to the ')}<a href="/terms.html" className="underline">{t('Syarat layanan', 'Terms')}</a>{t(' dan ', ' and ')}<a href="/privacy.html" className="underline">{t('Kebijakan privasi', 'Privacy policy')}</a>.
          {t(' Jalan Korea bukan lembaga resmi.', ' Jalan Korea is not an official body.')}
        </p>
      </div>
    </Full>
  );
}
