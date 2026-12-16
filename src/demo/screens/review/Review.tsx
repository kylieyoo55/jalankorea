// Tab Tinjauan: bank kata, buku kesalahan, kata favorit, dan latihan ulang.
import { useState } from 'react';
import { LAST_DAY, dayLabel } from '../../data/catalog';
import { act } from '../../state/store';
import { Art, B, Emo, Empty, I, Segments, Stat } from '../../ui';
import type { Go } from '../routes';
import { say, useText } from '../shared';

export default function Review({ go }: { go: Go }) {
  const { s, T, t } = useText();
  const [seg, setSeg] = useState<'words' | 'wrong' | 'fav'>('words');
  const words = Object.entries(s.words); const wrong = Object.values(s.wrong).sort((a, b) => b.day - a.day); const fav = words.filter(([k]) => s.fav[k]);
  const list = seg === 'fav' ? fav : words;
  return (
    <div className="px-5 pb-6 pt-3">
      <h1 className="text-[24px] font-bold">{T('Tinjauan', 'Review')}</h1>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat n={words.length} l={T('Kata', 'Words')} c="bg-mint-soft" /><Stat n={wrong.length} l={T('Kesalahan', 'Mistakes')} c="bg-peach-soft" /><Stat n={fav.length} l="♥" c="bg-lav-soft" />
      </div>
      <B cls="mt-4" disabled={words.length < 4} onClick={() => go({ r: 'practice' })}><Art n="read" cls="h-7 w-7" /> {T('Pelajari kembali (10 soal)', 'Practice again (10 questions)')}</B>
      {words.length < 4 && <p className="mt-1 text-center text-xs text-ink-mute">{T('Pelajari minimal 4 kata dulu.', 'Learn at least 4 words first.')}</p>}
      <div className="mt-5"><Segments value={seg} onChange={setSeg} items={[['words', T('Bank kata', 'Word bank')], ['wrong', T('Buku kesalahan', 'Error book')], ['fav', T('Favorit', 'Saved')]]} /></div>
      <div className="mt-3 space-y-2">
        {seg === 'wrong' ? (wrong.length ? wrong.map((w) => (
          <div key={w.key} className="rounded-2xl border border-peach bg-white p-4">
            <p className="kr text-xs font-bold text-ink-mute">{w.day >= 1 && w.day <= LAST_DAY ? dayLabel(s.track, w.day) : ''}</p>
            <p className="font-semibold">{t(w.prompt)} {w.ko && !t(w.prompt).includes(w.ko) && <span className="kr">{w.ko}</span>}</p>
            <p className="mt-1 text-sm text-mint-dark">✓ {t(w.correct)}</p>
            <div className="mt-2 flex gap-2">
              {(w.audio || w.ko) && <button onClick={() => say(w.audio ?? w.ko ?? '')} className="flex h-10 items-center gap-1 rounded-xl bg-mint-soft px-3 text-sm font-semibold text-mint-dark"><I.volume cls="h-4 w-4" />{T('Dengar', 'Listen')}</button>}
              <button onClick={() => act.fixWrong(w.key)} className="h-10 rounded-xl border border-line px-3 text-sm font-semibold">{T('Sudah paham', 'Got it')}</button>
            </div>
          </div>
        )) : <Empty text={T('Belum ada kesalahan. Bagus!', 'No mistakes yet. Nice!')} />)
          : list.length ? list.map(([ko, w]) => (
            <div key={ko} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream"><Emo art={w.art} ko={ko} size={26} /></span>
              <div className="min-w-0 flex-1"><p className="kr truncate text-lg font-bold">{ko}</p><p className="truncate text-sm text-ink-soft">{t(w.m)}</p></div>
              <button onClick={() => say(ko)} aria-label={T('Dengar', 'Listen')} className="flex h-11 w-11 items-center justify-center rounded-full bg-mint-soft text-mint-dark"><I.volume cls="h-5 w-5" /></button>
              <button onClick={() => act.fav(ko)} aria-label="♥" className={`flex h-11 w-11 items-center justify-center rounded-full ${s.fav[ko] ? 'text-peach-dark' : 'text-ink-mute'}`}><I.heart fill={!!s.fav[ko]} cls="h-6 w-6" /></button>
            </div>
          )) : <Empty text={seg === 'fav' ? T('Tekan ♥ pada kartu kata untuk menyimpan.', 'Tap ♥ on a word card to save it.') : T('Kata yang kamu pelajari akan muncul di sini.', 'Words you learn will appear here.')} />}
      </div>
    </div>
  );
}
