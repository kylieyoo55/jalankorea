// Hasil setelah pelajaran selesai. Salah ≥ 30% = gagal (node berikutnya tetap terkunci).
// Lulus atau gagal, pelajar kembali ke peta batu dan mengetuk batu berikutnya sendiri.
import { useEffect } from 'react';
import { dayLabel } from '../../data/catalog';
import { STAGE_NAME } from '../../data/chapter';
import type { Day, StageNo } from '../../data/types';
import { LESSON_MAX_WRONG } from '../../state/store';
import { sfx } from '../../sound/sfx';
import { B, Ch, Confetti, Screen } from '../../ui';
import { useText } from '../shared';

interface Props { day: Day; xp: number; min: number; words: number; ok: number; bad: number; passed: boolean; onMap: () => void; onRetry: () => void }

export default function Summary({ day, xp, min, words, ok, bad, passed, onMap, onRetry }: Props) {
  const { s, T } = useText();
  useEffect(() => { if (passed) sfx.win(); else sfx.lose(); }, [passed]);
  const total = ok + bad; const pct = total ? Math.round((bad / total) * 100) : 0; const maxPct = Math.round(LESSON_MAX_WRONG * 100);
  const st = day.stage; const name = st ? STAGE_NAME[st].ko.replace(/ · .*/, '') : dayLabel(s.track, day.n);
  const rows: [string, string][] = [
    [T('Benar', 'Correct'), `${ok}/${total}`],
    [T('Salah', 'Wrong'), `${bad} (${pct}%)`],
    [T('Kata baru', 'New words'), String(words)], ['XP', `+${xp}`], [T('Waktu', 'Time'), `${min} ${T('mnt', 'min')}`],
  ];
  const nextName = st && st < 5 ? STAGE_NAME[(st + 1) as StageNo].ko : st === 5 ? '최종 테스트' : null;

  if (!passed) return (
    <Screen bg="#EE7D5C" foot={<div className="space-y-2">
      <B v="white" onClick={onMap}>{T('Kembali ke peta pelajaran', 'Back to the lesson map')}</B>
      <B v="dark" cls="!border-0 !bg-ink" onClick={onRetry}>{T('Ulangi sekarang', 'Try again now')}</B>
    </div>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center text-white">
        <h1 className="text-[28px] font-bold leading-tight"><span className="kr">{name}</span> {T('belum lulus', 'not passed yet')}</h1>
        <p className="mt-5 text-[56px] font-bold leading-none">{pct}%<span className="ml-2 text-2xl text-white/80">{T('salah', 'wrong')}</span></p>
        <p className="mt-3 text-white/95">{T(`${bad} dari ${total} soal salah. Lulus bila salah di bawah ${maxPct}%.`, `${bad} of ${total} answers were wrong. You pass with less than ${maxPct}% wrong.`)}</p>
        <p className="mt-1 text-white/85">{T('Batu berikutnya masih terkunci. Ulangi pelajaran ini dari awal.', 'The next stone stays locked. Redo this lesson from the start.')}</p>
        <div className="relative mt-6 rounded-full bg-white/15 p-4"><Ch c={day.chars[0]} pose="sad" cls="h-36" /><span className="absolute -bottom-1 -right-1 flex h-12 w-12 items-center justify-center rounded-full bg-ink text-2xl">🔒</span></div>
      </div>
    </Screen>
  );

  return (
    <Screen foot={<B onClick={onMap}>{T('Kembali ke peta pelajaran', 'Back to the lesson map')}</B>}>
      <div className="relative flex flex-1 flex-col items-center pt-6 text-center">
        <Confetti />
        <h1 className="text-[28px] font-bold"><span className="kr">{name}</span> {T('lulus!', 'passed!')} 🎉</h1>
        <div className="mt-2 flex -space-x-5">{day.chars.slice(0, 3).map((c) => <Ch key={c} c={c} pose="cheer" cls="anim-pop h-36" />)}</div>
        <div className="mt-4 w-full divide-y divide-line rounded-2xl bg-white shadow-card">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between px-5 py-3.5"><span className="text-ink-soft">{k}</span><b>{v}</b></div>)}
        </div>
        <p className="mt-4 w-full rounded-2xl bg-mint-soft px-4 py-3 text-sm">🔓 {st
          ? <>{nextName && <span className="kr font-semibold">{nextName}</span>} {T('terbuka! Ketuk batu berikutnya di peta.', 'is unlocked! Tap the next stone on the map.')}</>
          : T('Ujian pelajaran terbuka! Ketuk batu ini di peta untuk ujian.', 'The lesson test is open! Tap this stone on the map to take it.')}</p>
      </div>
    </Screen>
  );
}
