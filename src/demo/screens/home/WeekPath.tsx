// Jalan zig-zag satu minggu: tiap hari satu bulatan bergambar.
// - Gambar: benda dari kartu hari itu (kalau ada), selain itu gambar 3D bergiliran; hari ujian bab = piala.
// - Terkunci = abu-abu. Hari pertama tiap bab tetap berwarna dan punya tombol "Lompat" (tes 20 soal).
import { useState } from 'react';
import type { Week } from '../../data/catalog';
import { useWeekDays } from '../../data/loader';
import type { Day } from '../../data/types';
import { dayStatus, progOf } from '../../state/store';
import { Ch, I, picFor } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';
import DaySheet from './DaySheet';

const OFF = [0, 56, 84, 56, 0, -56, -84, -56];

const ROTATE = [
  'obj/food-kimbap', 'cat/cat-market', 'obj/money-transit-card', 'obj/tool-hammer', 'cat/cat-love', 'obj/food-bibimbap',
  'obj/ppe-helmet', 'cat/cat-transport', 'obj/food-tteokbokki', 'obj/money-coins', 'cat/cat-pets', 'obj/tool-ladder',
  'obj/food-ramen', 'cat/cat-slang', 'obj/sign-emergency-exit', 'obj/food-triangle-kimbap', 'cat/cat-friends', 'obj/tool-forklift',
  'obj/food-kimchi', 'cat/cat-medical', 'obj/money-10000-won', 'obj/ppe-safety-vest', 'cat/cat-work-dinner', 'obj/food-banchan',
].map((p) => `/art/${p}.webp`);

/** Gambar bulatan hari n. */
function dayPic(n: number, d: Day | undefined, isTest: boolean): string {
  if (isTest) return '/art/trophy.webp';
  for (const s of d?.steps ?? []) if (s.kind === 'card' && !s.gram) { const p = picFor(s.art, s.ko); if (p) return p; }
  return ROTATE[(n * 7) % ROTATE.length];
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
                  className={`relative flex h-[78px] w-[78px] items-center justify-center rounded-full border-b-[6px] transition active:translate-y-[3px] active:border-b-2
                    ${gray ? 'border-[#C9C9C9] bg-[#E6E6E6] opacity-60 grayscale' : done ? 'border-mint-dark bg-mint-soft' : isCur ? 'border-peach-dark bg-white ring-4 ring-peach/60' : 'border-line bg-white'}
                    ${isCur ? 'anim-float drop-shadow-[0_0_14px_rgba(255,178,153,.9)]' : ''}`}>
                  <img src={dayPic(n, d, isTest)} alt="" draggable={false} className="h-[54px] w-[54px] select-none object-contain" />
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
