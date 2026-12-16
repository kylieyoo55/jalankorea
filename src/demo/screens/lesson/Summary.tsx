// Ringkasan setelah pelajaran selesai: kata baru, XP, waktu, beruntun → ujian harian.
import { useEffect } from 'react';
import { dayLabel } from '../../data/catalog';
import { STAGE_NAME } from '../../data/chapter';
import type { Day, StageNo } from '../../data/types';
import { PASS, TEST_N } from '../../state/store';
import { sfx } from '../../sound/sfx';
import { B, Ch, Confetti, Screen } from '../../ui';
import { useText } from '../shared';

export default function Summary({ day, xp, min, words, chapterTest, onTest, onHome }: { day: Day; xp: number; min: number; words: number; chapterTest: boolean; onTest: () => void; onHome: () => void }) {
  const { s, T } = useText();
  useEffect(() => { sfx.win(); }, []);
  const rows: [string, string][] = [[T('Kata baru', 'New words'), String(words)], ['XP', `+${xp}`], [T('Waktu', 'Time'), `${min} ${T('mnt', 'min')}`], [T('Beruntun', 'Streak'), `${s.streak} ${T('hari', s.streak === 1 ? 'day' : 'days')} 🔥`]];
  const st = day.stage;
  const label = st ? (st >= 5 ? T('Mulai Ujian Akhir Bab', 'Start the Chapter Final Test') : T('Lanjut ke tahap berikutnya', 'Go to the next stage')) : chapterTest ? T('Mulai Ujian Bab', 'Start Chapter Test') : T('Mulai Ujian Pelajaran', 'Start Lesson Test');
  return (
    <Screen foot={<div className="space-y-2"><B onClick={onTest}>{label}</B><B v="ghost" onClick={onHome}>{T('Nanti saja', 'Later')}</B></div>}>
      <div className="relative flex flex-1 flex-col items-center pt-6 text-center">
        <Confetti />
        <h1 className="text-[28px] font-bold">{st ? <span className="kr">{STAGE_NAME[st].ko.replace(/ · .*/, '')} {T('selesai!', 'complete!')} 🎉</span> : <><span className="kr">{dayLabel(s.track, day.n)}</span> {T('selesai!', 'complete!')} 🎉</>}</h1>
        <div className="mt-2 flex -space-x-5">{day.chars.slice(0, 3).map((c) => <Ch key={c} c={c} pose="cheer" cls="anim-pop h-36" />)}</div>
        <div className="mt-4 w-full divide-y divide-line rounded-2xl bg-white shadow-card">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between px-5 py-3.5"><span className="text-ink-soft">{k}</span><b>{v}</b></div>)}
        </div>
        {s.streak >= 2 && (
          <div className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-peach-soft px-4 py-2 text-left">
            <img src="/art/pose/running-tiger.webp" alt="" draggable={false} className="anim-float h-16 select-none object-contain" />
            <p className="font-bold text-peach-dark">{T(`${s.streak} hari beruntun! Terus lari!`, `${s.streak}-day streak! Keep running!`)}</p>
          </div>
        )}
        {st ? <p className="mt-4 rounded-2xl bg-mint-soft px-4 py-3 text-sm">🔓 {st >= 5 ? T(`Ujian akhir bab terbuka: ${TEST_N} soal, maks. ${TEST_N - PASS} salah.`, `The chapter final test is open: ${TEST_N} questions, max ${TEST_N - PASS} mistakes.`) : <><span className="kr font-semibold">{STAGE_NAME[(st + 1) as StageNo].ko}</span> {T('terbuka!', 'unlocked!')}</>}</p>
          : <p className="mt-4 rounded-2xl bg-lav-soft px-4 py-3 text-sm">🔒 {T(`Lulus ujian (min. ${PASS}/${TEST_N}) untuk membuka `, `Pass the test (${PASS}/${TEST_N} or more) to unlock `)}<span className="kr font-semibold">{dayLabel(s.track, day.n + 1)}</span>.</p>}
      </div>
    </Screen>
  );
}
