// Peta 2 tahun: 5 tahap → bab (챕터 1, 2, 3 …) dengan judul menarik. Bab yang dibuka menampilkan jalan node-nya.
import { useState } from 'react';
import { STAGES, stageGoal, weekOfDay, weeksFor } from '../../data/catalog';
import { progOf } from '../../state/store';
import { Bar, I } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';
import WeekPath from './WeekPath';

export default function StageMap({ go }: { go: Go }) {
  const { s, T, t } = useText(); const p = progOf(s);
  const weeks = weeksFor(s.track);
  const cur = weekOfDay(s.track, p.unlocked);
  const [stage, setStage] = useState(cur.stage);
  const [openW, setOpenW] = useState(cur.w);
  /** Hari selesai dalam rentang: lulus ujian, atau dilewati karena tingkat awal. */
  const passedIn = (from: number, to: number) => { let k = 0; for (let d = from; d <= to; d++) if (d < p.start || p.tests[d]?.passed) k++; return k; };
  return (
    <div className="mt-6 space-y-3">
      {STAGES.map((st) => {
        const ws = weeks.filter((w) => w.stage === st.n);
        const from = ws[0].from, to = ws[ws.length - 1].to;
        const done = passedIn(from, to);
        const isOpen = stage === st.n;
        return (
          <section key={st.n} className="overflow-hidden rounded-[24px] bg-white shadow-card">
            <button onClick={() => setStage(isOpen ? 0 : st.n)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-4 text-left">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${cur.stage === st.n ? 'bg-mint text-white' : cur.stage > st.n ? 'bg-mint-soft text-mint-dark' : 'bg-cream text-ink-mute'}`}>{st.n}</span>
              <span className="min-w-0 flex-1">
                <b className="block leading-tight">{t(st.name)}</b>
                <span className="block truncate text-xs text-ink-soft">{t(stageGoal(st, s.track))}</span>
                <span className="mt-1.5 block"><Bar v={done / (to - from + 1)} h={6} /></span>
              </span>
              <I.chev cls={`h-5 w-5 shrink-0 text-ink-mute transition ${isOpen ? 'rotate-90' : ''}`} />
            </button>
            {isOpen && <div className="border-t border-line px-3 pb-3">{ws.map((w) => {
              const wo = openW === w.w; const n = passedIn(w.from, w.to);
              return (
                <div key={w.w} className="border-b border-line last:border-0">
                  <button onClick={() => setOpenW(wo ? 0 : w.w)} aria-expanded={wo} className="flex w-full items-center gap-3 px-1 py-3 text-left">
                    <span className={`kr w-14 shrink-0 text-xs font-bold ${w.w === cur.w ? 'text-mint-dark' : 'text-ink-mute'}`}>챕터 {w.w}</span>
                    <span className="min-w-0 flex-1 leading-snug">
                      {w.hook ? <><b className="kr block text-[15px]">{w.hook}</b><span className="block text-xs text-ink-soft">{t(w.title)}</span></>
                        : <span className="text-[15px] font-semibold">{t(w.title)}</span>}
                    </span>
                    {!w.load ? <span className="shrink-0 rounded-full bg-cream px-2 py-0.5 text-[11px] font-bold text-ink-mute">{T('Segera', 'Soon')}</span>
                      : <span className="shrink-0 text-xs font-semibold text-ink-soft">{n}/{w.to - w.from + 1}</span>}
                  </button>
                  {wo && <WeekPath week={w} go={go} />}
                </div>
              );
            })}</div>}
          </section>
        );
      })}
    </div>
  );
}
