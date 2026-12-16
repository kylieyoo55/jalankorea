// Tab Profil: statistik, jalur & tingkat, bahasa, target harian, efek suara, ulang, keluar.
import { useState } from 'react';
import { getClient } from '../../../lib/supabase';
import { LAST_DAY, LEVEL_NAME, TRACK_NAME, dayLabel, weekOfDay, type Level, type Track } from '../../data/catalog';
import { act, progOf } from '../../state/store';
import { sfx } from '../../sound/sfx';
import { B, Ch, I, Pop, Stat, Switch } from '../../ui';
import { useText } from '../shared';

const Seg = <K extends string | number>({ value, items, onChange }: { value: K; items: [K, string][]; onChange: (k: K) => void }) => (
  <div className="flex rounded-lg bg-cream p-1">{items.map(([k, l]) => <button key={String(k)} onClick={() => onChange(k)} aria-pressed={value === k} className={`h-8 min-w-[44px] rounded-md px-2 text-sm font-bold ${value === k ? 'bg-white shadow-card' : 'text-ink-mute'}`}>{l}</button>)}</div>
);

export default function Profile() {
  const { s, T, t } = useText(); const p = progOf(s);
  const [reset, setReset] = useState(false);
  const passed = Object.values(p.tests).filter((x) => x.passed).length;
  const logout = async () => { try { const c = await getClient(); await c?.auth.signOut(); } catch { /* abaikan */ } act.set({ auth: null, email: undefined }); };
  const row = 'flex items-center justify-between gap-3 px-4 py-3';
  return (
    <div className="px-5 pb-6 pt-3">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-mint-soft"><Ch c={s.avatar} cls="h-20" /></span>
        <p className="mt-2 text-xl font-bold">{s.name || T('Teman', 'Friend')}</p>
        <p className="text-sm text-ink-mute">{s.auth === 'guest' ? T('Tanpa akun (data di perangkat ini)', 'No account (data on this device)') : s.email ?? 'Google'}</p>
        {s.auth !== 'guest' && <p className="mt-1 text-xs text-mint-dark">☁️ {T('Kemajuan disimpan ke akun Anda', 'Progress is saved to your account')}</p>}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Stat n={`⭐ ${s.xp}`} l="XP" c="bg-lav-soft" /><Stat n={`🔥 ${s.streak}`} l={T('Hari beruntun', 'Day streak')} c="bg-peach-soft" />
        <Stat n={Object.keys(s.words).length} l={T('Kata dipelajari', 'Words learned')} c="bg-mint-soft" /><Stat n={passed} l={T('Pelajaran lulus', 'Lessons passed')} c="bg-white" />
      </div>

      <h2 className="mt-5 text-sm font-bold uppercase tracking-wide text-ink-mute">{T('Belajar', 'Learning')}</h2>
      <div className="mt-2 divide-y divide-line overflow-hidden rounded-2xl bg-white shadow-card">
        <div className={row}><span>{T('Jalur', 'Track')}</span><Seg<Track> value={s.track} onChange={(k) => act.startTrack(k, s.level)} items={[['eps', 'EPS'], ['topik', 'TOPIK'], ['life', T('Hobi', 'Life')]]} /></div>
        <div className={row}><span>{T('Tingkat awal', 'Start level')}</span><Seg<Level> value={s.level} onChange={(k) => act.setLevel(k)} items={([1, 2, 3, 4] as Level[]).map((k) => [k, k === 1 ? '처음' : LEVEL_NAME[k]])} /></div>
        <p className="px-4 py-2 text-xs text-ink-mute">{t(TRACK_NAME[s.track])} · {T('mulai', 'starts at')} <span className="kr">챕터 {weekOfDay(s.track, p.start).w}</span>, {T('terbuka sampai', 'unlocked to')} <span className="kr">{dayLabel(s.track, Math.min(p.unlocked, LAST_DAY))}</span></p>
        <div className={row}><span className="flex items-center gap-2"><I.clock cls="h-5 w-5" />{T('Target harian', 'Daily goal')}</span><Seg value={s.daily} onChange={(m) => act.set({ daily: m })} items={[[15, '15'], [30, '30'], [60, '60']]} /></div>
      </div>

      <h2 className="mt-5 text-sm font-bold uppercase tracking-wide text-ink-mute">{T('Aplikasi', 'App')}</h2>
      <div className="mt-2 divide-y divide-line overflow-hidden rounded-2xl bg-white shadow-card">
        <div className={row}><span className="flex items-center gap-2"><I.globe cls="h-5 w-5" />{T('Bahasa', 'Language')}</span><Seg value={s.lang} onChange={(l) => act.chooseLang(l)} items={[['id', 'ID'], ['en', 'EN']]} /></div>
        <div className={row}><span className="flex items-center gap-2"><I.volume cls="h-5 w-5" />{T('Efek suara', 'Sound effects')}</span><Switch on={s.sfx} label={T('Efek suara', 'Sound effects')} onChange={() => { act.set({ sfx: !s.sfx }); if (!s.sfx) setTimeout(sfx.ok, 50); }} /></div>
        <button onClick={() => setReset(true)} className="flex w-full items-center gap-2 px-4 py-3.5 text-left"><I.trash cls="h-5 w-5" />{T('Hapus kemajuan & mulai lagi', 'Delete progress & start over')}</button>
        {s.auth !== 'guest' ? <button onClick={logout} className="flex w-full items-center gap-2 px-4 py-3.5 text-left text-peach-dark"><I.logout cls="h-5 w-5" />{T('Keluar', 'Log out')}</button>
          : <button onClick={() => act.set({ auth: null })} className="flex w-full items-center gap-2 px-4 py-3.5 text-left text-mint-dark"><I.user cls="h-5 w-5" />{T('Masuk untuk menyimpan kemajuan', 'Sign in to save your progress')}</button>}
      </div>
      {reset && <Pop onClose={() => setReset(false)}>
        <h2 className="mt-2 text-xl font-bold">{T('Hapus semua kemajuan?', 'Delete all progress?')}</h2>
        <p className="mt-1 text-sm text-ink-soft">{T('Semua hari, ujian, kata, dan XP akan dihapus.', 'All days, tests, words and XP will be deleted.')}</p>
        <B cls="mt-5" v="coral" onClick={() => { act.reset(); setReset(false); }}>{T('Hapus & mulai lagi', 'Delete & start over')}</B>
        <B cls="mt-2" v="line" onClick={() => setReset(false)}>{T('Batal', 'Cancel')}</B>
      </Pop>}
    </div>
  );
}
