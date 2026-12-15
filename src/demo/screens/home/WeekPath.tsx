// Jalan zig-zag satu minggu: tiap hari satu bulatan bergambar.
// - Gambar: 7 batu yang sama di setiap bab (batu bulat → batu loncatan → piala di hari ujian bab).
// - Terkunci = abu-abu. Hari pertama tiap bab tetap berwarna dan punya tombol "Lompat" (tes 20 soal).
import { useState } from 'react';
import type { Week } from '../../data/catalog';
import { useWeekDays } from '../../data/loader';
import { dayStatus, progOf } from '../../state/store';
import { Ch, I } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';
import DaySheet from './DaySheet';

const OFF = [0, 56, 84, 56, 0, -56, -84, -56];

// Tiap bab memakai urutan batu yang sama: hari pertama = batu bulat, lalu batu loncatan Canva, hari ujian bab = piala.
const STONES = ['stone-sprout', 'stone-book', 'stone-bear', 'stone-star', 'stone-flower'];
function stonePic(k: number, last: boolean): string {
  if (k === 0) return '/art/node.webp';
  if (last) return '/art/path/stone-trophy.webp';
  return `/art/path/${STONES[(k - 1) % STONES.length]}.webp`;
}

export default function WeekPath({ week, go }: { week: Week; go: Go }) {
  const { s, T } = useText(); const p = progOf(s);
  const days = useWeekDays(s.track, week);
  const [open, setOpen] = useState<number | null>(null);
  if (days === null) return <p className="py-6 text-center text-sm text-ink-mute">{T('Memuat...', 'Loading...')}</p>;
  const nums = Array.from({ length: week.to - week.from + 1 }, (_, k) => week.from + k);
  const byN = new Map(days.map((d) => [d.n, d]));
  return (
    <div className="relative pb-2 pt-4">
      {nums.map((n, k) => {
        const d = byN.get(n); const st = dayStatus(s, n, !!d); const off = OFF[k % OFF.length];
        const isCur = st === 'current'; const done = st === 'done' || st === 'skipped';
        const first = n === week.from; const isTest = n === week.to;
        const gray = (st === 'locked' && !first) || st === 'soon';
        const canSkip = first && st === 'locked' && n > p.start;
        return (
          <div key={n} className="relative">
            {k % 2 === 1 && d && <Ch c={d.chars[0]} cls={`absolute top-3 h-20 ${off > 0 ? 'left-2' : 'right-2'} ${gray ? 'opacity-40 grayscale' : 'anim-float'}`} />}
            <div className={`relative flex flex-col items-center py-3 ${isCur && k > 0 ? 'mt-6' : ''}`} style={{ transform: `translateX(${off}px)` }}>
              {isCur && <span className="anim-float absolute -top-4 z-10 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">{T('MULAI', 'START')}</span>}
              <div className="relative">
                <button onClick={() => setOpen(n)} aria-label={`${T('Hari', 'Day')} ${n}${st === 'locked' ? ` (${T('terkunci', 'locked')})` : ''}`}
                  className={`relative flex h-[88px] w-[100px] items-center justify-center transition active:translate-y-[3px]
                    ${gray ? 'opacity-45 grayscale' : ''} ${isCur ? 'anim-float drop-shadow-[0_0_14px_rgba(255,178,153,.95)]' : ''}`}>
                  <img src={stonePic(k, isTest)} alt="" draggable={false} className="h-full w-full select-none object-contain" />
                  {done && <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-mint text-white shadow"><I.check cls="h-4 w-4" /></span>}
                  {st === 'locked' && <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs shadow">🔒</span>}
                </button>
                {canSkip && (
                  <button onClick={() => go({ r: 'test', n, skip: true })}
                    className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-lav-dark px-3 py-1.5 text-xs font-bold text-white shadow-card ${off > 0 ? 'right-full mr-3' : 'left-full ml-3'}`}>
                    ⏭ {T('Lompat', 'Skip')}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {open !== null && <DaySheet n={open} day={byN.get(open)} week={week} onClose={() => setOpen(null)} go={(r) => { setOpen(null); go(r); }} />}
    </div>
  );
}
