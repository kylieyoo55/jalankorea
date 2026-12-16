// Tes level 10 soal untuk pelajar yang belum tahu tingkatnya.
// Soal makin sulit: 3 baca Hangul → 3 pemula → 2 menengah → 2 mahir. Hasil dihitung otomatis dari jawaban per tingkat.
import { useState, type ReactNode } from 'react';
import { LEVEL_NAME, START_CH, type Level } from '../../data/catalog';
import { L } from '../../data/types';
import { sfx } from '../../sound/sfx';
import { B, Bar, Ch, I, Screen } from '../../ui';
import { useText } from '../shared';

type P = [string, string];
type Tier = 'hangul' | 'beg' | 'mid' | 'adv';
interface Q { tier: Tier; p: P; ko: string; o: (string | P)[]; a: number }

export const PLACEMENT: Q[] = [
  { tier: 'hangul', p: ['Bagaimana cara membaca huruf ini?', 'How do you read this?'], ko: '가', o: ['na', 'ga', 'ma', 'ra'], a: 1 },
  { tier: 'hangul', p: ['Bagaimana cara membaca kata ini?', 'How do you read this word?'], ko: '나무', o: ['gamu', 'nabu', 'namu', 'damu'], a: 2 },
  { tier: 'hangul', p: ['Bagaimana cara membaca kata ini?', 'How do you read this word?'], ko: '학교', o: ['hakgyo', 'hapgyo', 'hangu', 'hakdo'], a: 0 },
  { tier: 'beg', p: ['Apa artinya?', 'What does it mean?'], ko: '물', o: [['api', 'fire'], ['nasi', 'rice'], ['rumah', 'house'], ['air', 'water']], a: 3 },
  { tier: 'beg', p: ['Isi yang kosong.', 'Fill in the blank.'], ko: '저는 학생___.', o: ['을', '이에요', '는', '예요'], a: 1 },
  { tier: 'beg', p: ['Isi yang kosong. ("kemarin")', 'Fill in the blank. ("yesterday")'], ko: '어제 친구를 ___.', o: ['만나요', '만날 거예요', '만났어요', '만나세요'], a: 2 },
  { tier: 'mid', p: ['Isi yang kosong.', 'Fill in the blank.'], ko: '비가 오___ 우산을 가져가세요.', o: ['어서', '니까', '지만', '는데'], a: 1 },
  { tier: 'mid', p: ['Isi yang kosong. (kutipan)', 'Fill in the blank. (reported speech)'], ko: '친구가 내일 온___ 했어요.', o: ['다고', '자고', '냐고', '라고'], a: 0 },
  { tier: 'adv', p: ['Isi yang kosong. (hasil buruk)', 'Fill in the blank. (bad result)'], ko: '버스를 놓치는 ___ 지각했어요.', o: ['덕분에', '반면에', '김에', '바람에'], a: 3 },
  { tier: 'adv', p: ['Apa arti ungkapan ini?', 'What does this expression mean?'], ko: '손이 크다', o: [['tangannya besar', 'has big hands'], ['murah hati, suka memberi banyak', 'generous, gives a lot'], ['pandai memasak', 'good at cooking'], ['malas bekerja', 'lazy at work']], a: 1 },
];

/** Tentukan tingkat dari jawaban: benar per tingkat → tingkat awal yang disarankan. */
export function placeLevel(picks: number[]): Level {
  const ok = (t: Tier) => PLACEMENT.filter((q, k) => q.tier === t && picks[k] === q.a).length;
  if (ok('hangul') < 2) return 1;
  if (ok('beg') < 2 || ok('mid') < 1) return 2;
  if (ok('mid') < 2 || ok('adv') < 1) return 3;
  return 4;
}

export default function Placement({ top, onDone, onBack }: { top: ReactNode; onDone: (lv: Level) => void; onBack: () => void }) {
  const { T, t } = useText();
  const [picks, setPicks] = useState<number[]>([]);
  const i = picks.length; const done = i >= PLACEMENT.length;
  const lv = done ? placeLevel(picks) : 1;
  const score = picks.filter((pk, k) => pk === PLACEMENT[k].a).length;

  if (done) return (
    <Screen top={top} foot={<div className="space-y-2">
      <B onClick={() => onDone(lv)}>{T('Mulai dari ', 'Start at ')}<span className="kr">챕터 {START_CH[lv]}</span></B>
      <B v="ghost" onClick={onBack}>{T('Pilih sendiri', 'Choose myself')}</B>
    </div>}>
      <div className="flex flex-1 flex-col items-center pt-4 text-center">
        <Ch c="tiger" pose="cheer" cls="anim-pop h-36" />
        <p className="mt-3 text-sm font-semibold text-ink-soft">{T('Hasil tes level', 'Level test result')} · {score}/{PLACEMENT.length}</p>
        <h1 className="kr mt-1 text-[30px] font-bold">{LEVEL_NAME[lv]}</h1>
        <p className="mt-2 rounded-2xl bg-mint-soft px-4 py-3 text-[15px]">{T('Kami sarankan mulai dari ', 'We recommend starting at ')}<b className="kr">챕터 {START_CH[lv]}</b>.
          {' '}{lv === 1 ? T('Kita mulai dari huruf Hangul.', "We'll begin with the Hangul alphabet.") : lv === 2 ? T('Kata & kalimat pertama.', 'First words & sentences.') : lv === 3 ? T('Tata bahasa menengah.', 'Intermediate grammar.') : T('Ungkapan & tulisan tingkat mahir.', 'Advanced expressions & writing.')}</p>
        <p className="mt-3 text-xs text-ink-mute">{T('Bab sebelumnya tetap bisa dibuka untuk mengulang. Tingkat bisa diubah di Profil.', 'Earlier chapters stay open for review. You can change the level in Profile.')}</p>
      </div>
    </Screen>
  );

  const q = PLACEMENT[i];
  return (
    <Screen top={<div className="flex min-h-[48px] items-center gap-3">
      <button onClick={() => (i ? setPicks(picks.slice(0, -1)) : onBack())} aria-label={T('Kembali', 'Back')} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full"><I.back /></button>
      <div className="flex-1"><Bar v={i / PLACEMENT.length} /></div><span className="w-12 text-right text-sm font-semibold text-ink-mute">{i + 1}/{PLACEMENT.length}</span>
    </div>}>
      <div key={i} className="rise flex flex-1 flex-col pt-2">
        <p className="text-center text-sm font-semibold text-mint-dark">{T('Tes level', 'Level test')}</p>
        <p className="mt-1 text-center text-[17px] font-bold">{t(L(...q.p))}</p>
        <p className="kr mt-4 rounded-3xl bg-white py-6 text-center text-[32px] font-bold shadow-card">{q.ko}</p>
        <div className="mt-5 space-y-3">{q.o.map((o, k) => (
          <button key={k} onClick={() => { sfx.tap(); setPicks([...picks, k]); }} className="flex min-h-[56px] w-full items-center rounded-2xl border-2 border-line bg-white px-4 text-left text-[17px] font-semibold active:border-mint active:bg-mint-soft">
            <span className={typeof o === 'string' ? 'kr' : ''}>{typeof o === 'string' ? o : t(L(...o))}</span>
          </button>
        ))}</div>
        <button onClick={() => setPicks([...picks, ...Array(PLACEMENT.length - i).fill(-1)])} className="mt-4 text-center text-sm text-ink-mute underline">{T('Tidak tahu lagi, lihat hasil', "I don't know the rest, show my result")}</button>
      </div>
    </Screen>
  );
}
