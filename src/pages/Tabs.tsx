import { useState } from 'react';
import { actions, useStore } from '../lib/store';
import { meaning, tr } from '../lib/i18n';
import { VOCAB } from '../lib/data';
import { dueIds } from '../lib/srs';
import { speak } from '../lib/speech';
import { TOPICS, topicWords, knownCount, levelOf, type Topic } from '../lib/topics';
import { access, PAYMENTS_READY, PLANS, rupiah, type PlanId } from '../lib/access';
import { showLogin, signOut, useAuth } from '../lib/auth';
import { Anim, Bar, Btn, Card, CharImg, Full, I, IconBtn, Modal, Pill, Row, Screen, Sheet, TabHeader } from '../components/Ui';
import type { Vocab } from '../types';

const byId = new Map(VOCAB.map((w) => [w.id, w]));

// ---------------- S29 Ulang ----------------
export function ReviewTab({ startWords, go }: { startWords: (words: Vocab[], title: string) => void; go: (view: string) => void }) {
  const s = useStore(); const t = tr(s.lang);
  const due = dueIds(s.words).map((id) => byId.get(id)).filter((w): w is Vocab => !!w);
  const fav = Object.keys(s.fav).map((id) => byId.get(id)).filter((w): w is Vocab => !!w);
  const qDue = dueIds(s.srs).length; const wrong = Object.keys(s.wrong).length;
  return (
    <Screen>
      <TabHeader title={t('Ulang', 'Review')} />
      <section className="flex items-center gap-4 rounded-card bg-lav-soft p-4">
        <CharImg char="bear" cls="h-24 shrink-0" />
        <div className="flex-1">
          <p className="text-lg font-semibold">{due.length ? t(`${due.length} kata perlu diulang`, `${due.length} words to review`) : t('Semua kata sudah diulang', 'All caught up')}</p>
          <p className="mt-0.5 text-[13px] text-ink-soft">{t('Diulang pada hari ke-1, 3, 7, 14, dan 30 supaya tidak lupa.', 'Spaced over 1, 3, 7, 14 and 30 days so you don’t forget.')}</p>
          {due.length > 0 && <Btn cls="mt-3" full={false} onClick={() => startWords(due.slice(0, 15), t('Ulang kata', 'Word review'))}>{t('Mulai ulang', 'Start review')} ({Math.min(due.length, 15)})</Btn>}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Card onClick={() => go('review')}><I.cards cls="h-6 w-6 text-mint" /><b className="mt-2 block text-2xl">{qDue}</b><span className="text-sm text-ink-soft">{t('Ulangan pintar', 'Smart review')}</span></Card>
        <Card onClick={() => go('clinic')}><I.pulse cls="h-6 w-6 text-peach-dark" /><b className="mt-2 block text-2xl">{wrong}</b><span className="text-sm text-ink-soft">{t('Klinik titik lemah', 'Weak-spot clinic')}</span></Card>
      </div>

      <section>
        <div className="flex min-h-[44px] items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-base font-semibold"><I.heart cls="h-5 w-5 text-peach-dark" fill />{t('Kata favorit', 'Favourite words')} ({fav.length})</h2>
          {fav.length >= 2 && <button onClick={() => startWords(fav.slice(0, 20), t('Kata favorit', 'Favourite words'))} className="min-h-[44px] px-2 text-sm font-semibold text-mint-dark">{t('Latih', 'Practise')}</button>}
        </div>
        {fav.length === 0 ? <p className="rounded-card border border-dashed border-line p-4 text-center text-sm text-ink-mute">{t('Tekan ♥ pada kartu kata untuk menyimpannya di sini.', 'Tap ♥ on a word card to save it here.')}</p> : (
          <Card cls="divide-y divide-line p-0">
            {fav.map((w) => (
              <div key={w.id} className="flex min-h-[52px] items-center gap-3 px-4">
                <button onClick={() => speak(w.ko)} className="kr text-lg font-semibold">{w.ko}</button>
                <span className="flex-1 truncate text-sm text-ink-soft">{meaning(w, s.lang)}</span>
                <IconBtn label={t('Hapus dari favorit', 'Remove from favourites')} onClick={() => actions.toggleFav(w.id)} cls="text-peach-dark"><I.heart fill /></IconBtn>
              </div>
            ))}
          </Card>
        )}
      </section>
    </Screen>
  );
}

// ---------------- S30 Karakter ----------------
export function CharactersTab({ openTopic }: { openTopic: (id: string) => void }) {
  const s = useStore(); const t = tr(s.lang);
  const [open, setOpen] = useState<Topic | null>(null);
  return (
    <Screen>
      <TabHeader title={t('Karakter', 'Characters')} />
      <p className="-mt-2 text-sm text-ink-soft">{t('Enam teman yang menemanimu di Korea.', 'Six friends who guide you around Korea.')}</p>
      <div className="grid grid-cols-2 gap-3">
        {TOPICS.map((tp) => {
          const ws = topicWords(tp); const k = knownCount(ws, s.known);
          return (
            <button key={tp.id} onClick={() => setOpen(tp)} className="rounded-card p-3 text-center shadow-card" style={{ background: tp.bg }}>
              <CharImg char={tp.char} cls="mx-auto h-28" alt={tp.name} />
              <p className="mt-2 font-semibold">{tp.name}</p>
              <p className="text-xs text-ink-soft">{t(tp.charId, tp.charEn)}</p>
              <div className="mt-2"><Bar value={k / ws.length} color={tp.bar} track="rgba(255,255,255,.9)" h={5} /></div>
            </button>
          );
        })}
      </div>
      {open && (
        <Sheet label={open.name} onClose={() => setOpen(null)}>
          <div className="text-center">
            <div className="mx-auto flex h-36 w-36 items-end justify-center rounded-full" style={{ background: open.bg }}><CharImg char={open.char} cls="anim-float h-36" /></div>
            <h2 className="mt-3 text-2xl font-bold">{open.name}</h2>
            <p className="text-sm text-ink-soft">{t(open.charId, open.charEn)} · <span className="kr">{open.ko}</span></p>
            <p className="mt-3 text-sm">{t(open.introId, open.introEn)}</p>
            <p className="mt-2"><Pill>{knownCount(topicWords(open), s.known)} / {topicWords(open).length} {t('kata', 'words')}</Pill></p>
            <Btn cls="mt-5" onClick={() => { setOpen(null); openTopic(open.id); }}>{t(`Belajar bersama ${open.name}`, `Learn with ${open.name}`)}</Btn>
          </div>
        </Sheet>
      )}
    </Screen>
  );
}

// ---------------- S31 Profil ----------------
export function ProfileTab({ openPaywall, openSettings }: { openPaywall: () => void; openSettings?: () => void }) {
  const s = useStore(); const t = tr(s.lang); const au = useAuth();
  const lv = levelOf(s.xp); const acc = access(s.trialStart, s.paidUntil);
  const name = au.user?.name ?? au.user?.email;
  const best = s.exh.reduce((m, r) => Math.max(m, r.score), 0);
  return (
    <Screen>
      <TabHeader title={t('Profil', 'Profile')} right={openSettings && <IconBtn label={t('Pengaturan', 'Settings')} onClick={openSettings}><I.gear /></IconBtn>} />
      <Card cls="flex items-center gap-4">
        <span className="flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-full bg-peach-soft"><CharImg char="tiger" cls="h-14" /></span>
        <div className="min-w-0 flex-1">
          {au.status === 'signedIn' ? <>
            <p className="truncate text-lg font-semibold">{name}</p>
            <p className="text-[13px] text-ink-mute">{t('Progres tersimpan di akunmu', 'Progress saved to your account')}</p>
          </> : <>
            <p className="text-lg font-semibold">{t('Tamu', 'Guest')}</p>
            <p className="text-[13px] text-ink-mute">{t('Progres hanya di perangkat ini', 'Progress stays on this device')}</p>
          </>}
        </div>
        {au.status !== 'signedIn' && au.status !== 'disabled' && <Btn full={false} onClick={showLogin}>{t('Masuk', 'Sign in')}</Btn>}
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {[[<I.star cls="h-5 w-5 text-peach-dark" />, `Level ${lv.level}`, `${s.xp} XP`],
          [<I.flame cls="h-5 w-5 text-peach-dark" />, `${s.streak}`, t('Hari beruntun', 'Day streak')],
          [<I.book cls="h-5 w-5 text-mint" />, `${Object.keys(s.known).length}`, t('Kata dikuasai', 'Words learned')],
          [<I.doc cls="h-5 w-5 text-lav-dark" />, s.exh.length ? `${best}` : '–', t('Nilai ujian terbaik', 'Best exam score')]].map(([ic, v, l], k) => (
          <Card key={k}>{ic}<b className="mt-2 block text-xl tabular-nums">{v}</b><span className="text-xs text-ink-mute">{l}</span></Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between"><h2 className="font-semibold">{t('Langganan', 'Subscription')}</h2>{acc.paid ? <Pill>Premium</Pill> : acc.inTrial ? <Pill tone="lav">{t('Uji coba', 'Trial')}</Pill> : <Pill tone="gray">{t('Gratis', 'Free')}</Pill>}</div>
        <p className="mt-1 text-sm text-ink-soft">
          {acc.paid ? t(`Aktif sampai ${acc.paidUntil}`, `Active until ${acc.paidUntil}`)
            : acc.inTrial ? t(`Uji coba gratis, sisa ${acc.daysLeft} hari (sampai ${acc.trialEnds})`, `Free trial, ${acc.daysLeft} days left (until ${acc.trialEnds})`)
              : t('Uji coba gratis sudah selesai', 'Your free trial has ended')}
        </p>
        {!acc.paid && <Btn cls="mt-3" v="dark" onClick={openPaywall}>{t('Lihat paket langganan', 'See subscription plans')}</Btn>}
      </Card>
    </Screen>
  );
}

// ---------------- S32 Pengaturan ----------------
export function Settings({ back, redo }: { back: () => void; redo: () => void }) {
  const s = useStore(); const t = tr(s.lang); const au = useAuth();
  const [confirmRedo, setConfirmRedo] = useState(false);
  const Toggle = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? 'bg-mint' : 'bg-line'}`}><span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} /></button>
  );
  return (
    <Full onBack={back} title={t('Pengaturan', 'Settings')} cls="space-y-5 pt-2">
      <section>
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-ink-mute">{t('Umum', 'General')}</h2>
        <Card cls="divide-y divide-line p-0">
          <Row icon={<I.globe />} title={t('Bahasa', 'Language')} right={
            <div className="flex rounded-full bg-cream-deep p-1 text-sm font-semibold" role="group" aria-label="Language">
              {(['id', 'en'] as const).map((l) => <button key={l} onClick={() => actions.setLang(l)} className={`min-h-[36px] rounded-full px-3 ${s.lang === l ? 'bg-ink text-white' : 'text-ink-soft'}`}>{l === 'id' ? 'Indonesia' : 'English'}</button>)}
            </div>} />
          <Row icon={<I.volume />} title={t('Putar suara otomatis', 'Autoplay audio')} sub={t('Kata dibacakan saat kartu muncul', 'Words are read aloud on each card')} right={<Toggle label="autoplay" on={s.autoplay} onChange={(v) => actions.setPref({ autoplay: v })} />} />
          <Row icon={<I.play />} title={t('Efek suara', 'Sound effects')} right={<Toggle label="sfx" on={s.sfx} onChange={(v) => actions.setPref({ sfx: v })} />} />
        </Card>
      </section>
      <section>
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-ink-mute">{t('Belajar', 'Learning')}</h2>
        <Card cls="divide-y divide-line p-0">
          <Row icon={<I.target />} title={t('Ubah tujuan dan level', 'Change goal and level')} sub={t('Jawab ulang pertanyaan awal. Progres tetap tersimpan.', 'Answer the starting questions again. Progress is kept.')} onClick={() => setConfirmRedo(true)} />
        </Card>
      </section>
      <section>
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-ink-mute">{t('Akun', 'Account')}</h2>
        <Card cls="divide-y divide-line p-0">
          {au.status === 'signedIn' && <Row icon={<I.mail />} title={au.user?.email ?? au.user?.name ?? ''} sub={au.user?.provider === 'google' ? 'Google' : 'Email'} />}
          <Row icon={<I.doc />} title={t('Kebijakan privasi', 'Privacy policy')} onClick={() => window.open('/privacy.html', '_blank')} />
          <Row icon={<I.doc />} title={t('Syarat layanan', 'Terms of service')} onClick={() => window.open('/terms.html', '_blank')} />
          {au.status === 'signedIn'
            ? <Row icon={<I.logout />} title={t('Keluar', 'Sign out')} danger onClick={() => { void signOut(); back(); }} />
            : au.status !== 'disabled' && <Row icon={<I.user />} title={t('Masuk atau daftar', 'Sign in or sign up')} onClick={showLogin} />}
        </Card>
      </section>
      <p className="text-center text-xs text-ink-mute">Jalan Korea · {t('Bukan aplikasi resmi EPS-TOPIK / HRD Korea', 'Not an official EPS-TOPIK / HRD Korea app')}</p>
      {confirmRedo && <Modal label={t('Ubah tujuan', 'Change goal')} onClose={() => setConfirmRedo(false)}>
        <Anim name="target" cls="mx-auto h-24 w-24" />
        <h2 className="mt-2 text-xl font-bold">{t('Ubah tujuan dan level?', 'Change goal and level?')}</h2>
        <p className="mt-2 text-sm text-ink-soft">{t('Kata dan langkah yang sudah kamu pelajari tidak hilang.', 'Words and steps you have learned are kept.')}</p>
        <div className="mt-6 grid grid-cols-2 gap-3"><Btn v="secondary" onClick={() => setConfirmRedo(false)}>{t('Batal', 'Cancel')}</Btn><Btn onClick={() => { setConfirmRedo(false); actions.redoOnboard(); redo(); }}>{t('Ubah', 'Change')}</Btn></div>
      </Modal>}
    </Full>
  );
}

// ---------------- S34 Premium ----------------
export function Paywall({ back, onPaid }: { back: () => void; onPaid?: () => void }) {
  const s = useStore(); const t = tr(s.lang); const au = useAuth();
  const [plan, setPlan] = useState<PlanId>('year');
  const [needLogin, setNeedLogin] = useState(false);
  const acc = access(s.trialStart, s.paidUntil);
  const perMonthYear = Math.round(PLANS.year.idr / 12 / 100) * 100;
  const signedIn = au.status === 'signedIn' || au.status === 'disabled';
  const pay = () => { if (!signedIn) { setNeedLogin(true); return; } if (PAYMENTS_READY) onPaid?.(); };
  const opt = (id: PlanId, title: string, price: string, sub: string, badge?: string) => (
    <button onClick={() => setPlan(id)} aria-pressed={plan === id} className={`relative flex min-h-[72px] w-full items-center gap-3 rounded-card border-2 p-4 text-left ${plan === id ? 'border-mint bg-mint-soft' : 'border-line bg-white'}`}>
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${plan === id ? 'border-mint bg-mint text-white' : 'border-line'}`}>{plan === id && <I.check cls="h-4 w-4" />}</span>
      <span className="flex-1"><span className="block font-semibold">{title}</span><span className="block text-[13px] text-ink-soft">{sub}</span></span>
      <span className="text-lg font-bold">{price}</span>
      {badge && <span className="absolute -top-2.5 right-4 rounded-full bg-peach-dark px-2.5 py-0.5 text-[11px] font-bold text-white">{badge}</span>}
    </button>
  );
  return (
    <Full onClose={back} cls="space-y-5"
      foot={<div className="space-y-2">
        <Btn onClick={pay} disabled={signedIn && !PAYMENTS_READY}>{signedIn ? t('Lanjut ke pembayaran', 'Continue to payment') : t('Masuk dulu untuk berlangganan', 'Sign in to subscribe')}</Btn>
        {!PAYMENTS_READY && <p className="text-center text-[13px] text-ink-soft">{t('Pembayaran segera hadir. Sementara itu, semua materi bisa dipakai gratis.', 'Payments are coming soon. Until then, everything is free to use.')}</p>}
        <p className="text-center text-xs text-ink-mute">{t('Kartu · PayPal · Google Pay · Apple Pay. Batalkan kapan saja. Uang kembali penuh dalam 7 hari setelah pembayaran pertama.', 'Card · PayPal · Google Pay · Apple Pay. Cancel anytime. Full refund within 7 days of your first payment.')}</p>
      </div>}>
      <div className="flex items-end justify-center -space-x-4 pt-2">
        {['tiger', 'magpie', 'otter', 'rabbit', 'shiba'].map((c, i) => <CharImg key={c} char={c} cls={i === 2 ? 'h-24' : 'h-16'} />)}
      </div>
      <div className="text-center">
        <Pill tone="peach">Premium</Pill>
        <h1 className="mt-2 text-[24px] font-bold leading-tight">{t('Belajar tanpa batas bersama Jalan Korea', 'Unlimited learning with Jalan Korea')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{acc.inTrial ? t(`Uji coba gratismu masih ${acc.daysLeft} hari.`, `Your free trial has ${acc.daysLeft} days left.`) : t('Uji coba gratis 7 hari sudah selesai.', 'Your 7-day free trial has ended.')}</p>
      </div>
      <ul className="space-y-2 text-[15px]">
        {[t('811 kata di 6 situasi nyata di Korea', '811 words across 6 real situations in Korea'),
          t('1.000+ soal latihan dan ujian EPS-TOPIK', '1,000+ EPS-TOPIK practice and exam questions'),
          t('Pengulangan pintar agar tidak lupa', 'Smart review so you don’t forget'),
          t('Progres tersimpan di semua perangkat', 'Progress synced across devices')].map((x) => <li key={x} className="flex items-start gap-2"><I.check cls="mt-0.5 h-5 w-5 shrink-0 text-mint" />{x}</li>)}
      </ul>
      <div className="space-y-4">
        {opt('year', t('Tahunan', 'Yearly'), rupiah(PLANS.year.idr), t(`${rupiah(perMonthYear)}/bulan · ≈ US$${PLANS.year.usd}`, `${rupiah(perMonthYear)}/month · ≈ US$${PLANS.year.usd}`), t('Hemat 30%', 'Save 30%'))}
        {opt('month', t('Bulanan', 'Monthly'), rupiah(PLANS.month.idr), t(`per bulan · ≈ US$${PLANS.month.usd}`, `per month · ≈ US$${PLANS.month.usd}`))}
      </div>
      {needLogin && (
        <Sheet label={t('Masuk dulu', 'Sign in first')} onClose={() => setNeedLogin(false)}>
          <div className="text-center">
            <I.lock cls="mx-auto h-10 w-10 text-mint" />
            <h2 className="mt-2 text-xl font-bold">{t('Masuk dulu untuk berlangganan', 'Sign in to subscribe')}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t('Langganan disimpan di akunmu supaya bisa dipakai di semua perangkat. Progresmu di perangkat ini ikut tersimpan.', 'Your subscription is tied to your account so it works on every device. Your progress on this device comes with you.')}</p>
            <Btn cls="mt-5" onClick={showLogin}>{t('Masuk atau daftar', 'Sign in or sign up')}</Btn>
            <Btn cls="mt-2" v="ghost" onClick={() => setNeedLogin(false)}>{t('Nanti saja', 'Not now')}</Btn>
          </div>
        </Sheet>
      )}
    </Full>
  );
}

// ---------------- S35 Hasil pembayaran ----------------
export function PayResult({ ok, done, retry }: { ok: boolean; done: () => void; retry: () => void }) {
  const s = useStore(); const t = tr(s.lang); const acc = access(s.trialStart, s.paidUntil);
  return (
    <Full foot={ok ? <Btn onClick={done}>{t('Mulai belajar', 'Start learning')}</Btn> : <div className="space-y-2"><Btn onClick={retry}>{t('Coba lagi', 'Try again')}</Btn><Btn v="ghost" onClick={done}>{t('Kembali', 'Back')}</Btn></div>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <Anim name={ok ? 'success' : 'sad'} cls="anim-pop h-32 w-32" />
        <h1 className="mt-4 text-2xl font-bold">{ok ? t('Pembayaran berhasil!', 'Payment successful!') : t('Pembayaran gagal', 'Payment failed')}</h1>
        <p className="mt-2 max-w-xs text-sm text-ink-soft">{ok ? (acc.paidUntil ? t(`Premium aktif sampai ${acc.paidUntil}.`, `Premium is active until ${acc.paidUntil}.`) : t('Premium sudah aktif.', 'Premium is active.')) : t('Tidak ada uang yang ditarik. Coba lagi atau pakai cara bayar lain.', 'You were not charged. Try again or use another payment method.')}</p>
      </div>
    </Full>
  );
}
