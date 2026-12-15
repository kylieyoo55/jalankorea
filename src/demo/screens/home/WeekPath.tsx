// Jalan zig-zag satu minggu: tiap hari satu batu loncatan.
import { useState } from 'react';
import type { Week } from '../../data/catalog';
import { weeksFor } from '../../data/catalog';
import { useWeekDays } from '../../data/loader';
import { dayStatus, progOf } from '../../state/store';
import { Art, Ch, I } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';
import DaySheet from './DaySheet';

const OFF = [0, 56, 84, 56, 0, -56, -84, -56];

export default function WeekPath({ week, go }: { week: Week; go: Go }) {
  const { s, T } = useText(); const p = progOf(s);
  const days = useWeekDays(s.track, week);
  const prevWeek = weeksFor(s.track).find((w) => w.w === week.w - 1);
  const [open, setOpen] = useState<number | null>(null);
  if (days === null) return <p className="py-6 text-center text-sm text-ink-mute">{T('Memuat...', 'Loading...')}</p>;
  const nums = Array.from({ length: week.to - week.from + 1 }, (_, k) => week.from + k);
  const byN = new Map(days.map((d) => [d.n, d]));
  const has = (n: number) => byN.has(n) || (n < week.from && !!prevWeek?.load);
  return (
    <div className="relative pb-2 pt-4">
      {nums.map((n, k) => {
        const d = byN.get(n); const st = dayStatus(s, n, !!d); const off = OFF[k % OFF.length];
        const isCur = st === 'current';
        const art = st === 'locked' || st === 'soon' ? 'node-lock' : st === 'done' || st === 'skipped' ? 'node' : p.lessonDone[n] || n === week.to ? 'node-test' : 'node-lesson';
        return (
          <div key={n} className="relative">
            {k % 2 === 1 && d && <Ch c={d.chars[0]} cls={`absolute top-3 h-20 ${off > 0 ? 'left-2' : 'right-2'} ${st === 'locked' ? 'opacity-50 grayscale' : 'anim-float'}`} />}
            <div className={`relative flex flex-col items-center py-2 ${isCur && k > 0 ? 'mt-6' : ''}`} style={{ transform: `translateX(${off}px)` }}>
              {isCur && <span className="anim-float absolute -top-5 z-10 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">{T('MULAI', 'START')}</span>}
              <button onClick={() => setOpen(n)} aria-label={`${T('Hari', 'Day')} ${n}`} className={`relative flex h-[84px] w-[96px] items-center justify-center transition active:translate-y-[3px] ${isCur ? 'drop-shadow-[0_0_14px_rgba(255,178,153,.9)]' : ''} ${st === 'soon' ? 'opacity-50' : ''}`}>
                <Art n={art} cls={`h-full w-full ${isCur ? 'anim-float' : ''}`} />
                {(st === 'done' || st === 'skipped') && <span className="absolute inset-x-0 top-[18%] flex justify-center text-white"><I.check cls="h-9 w-9 drop-shadow" /></span>}
              </button>
              <p className={`mt-1 text-xs font-semibold ${st === 'locked' || st === 'soon' ? 'text-ink-mute' : ''}`}>{T('Hari', 'Day')} {n}{n === week.to ? ' 🏁' : ''}</p>
            </div>
          </div>
        );
      })}
      {open !== null && <DaySheet n={open} day={byN.get(open)} week={week} prevExists={open > week.from ? byN.has(open - 1) : has(open - 1)} onClose={() => setOpen(null)} go={(r) => { setOpen(null); go(r); }} />}
    </div>
  );
}
