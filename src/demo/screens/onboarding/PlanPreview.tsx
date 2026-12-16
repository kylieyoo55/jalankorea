// Rencana belajar 2 tahun: 5 tahap, ditandai tempat mulai pelajar. Tombol "Mulai" langsung memulai belajar.
import { STAGES, START_CH, stageGoal, type Level, type Track } from '../../data/catalog';
import { Art } from '../../ui';
import { useText } from '../shared';

export default function PlanPreview({ track, level, daily, onStart }: { track: Track; level: Level; daily: number; onStart: () => void }) {
  const { T, t } = useText();
  const startCh = START_CH[level];
  return (
    <>
      <Art n="plan" cls="mx-auto mt-2 h-28" />
      <h1 className="pt-2 text-center text-[24px] font-bold leading-tight">{T('Rencana Belajar Anda', 'Your Study Plan')}</h1>
      <p className="text-center text-sm text-ink-soft">{T(`${daily} menit sehari · 104 챕터 · lulus ujian akhir tiap bab untuk lanjut`, `${daily} min a day · 104 chapters · pass each chapter's final test to move on`)}</p>
      <div className="mt-4 space-y-2">{STAGES.map((st) => {
        const here = startCh >= st.from && startCh <= st.to; const past = startCh > st.to;
        const body = <>
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${here ? 'bg-white text-mint-dark' : 'bg-cream text-ink-soft'}`}>{past ? '✓' : st.n}</span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight">{t(st.name)} <span className={`text-xs font-normal ${here ? 'text-white/80' : 'text-ink-mute'}`}>· <span className="kr">챕터</span> {st.from}–{st.to}</span></p>
            <p className={`text-xs ${here ? 'text-white/90' : 'text-ink-soft'}`}>{t(stageGoal(st, track))}</p>
          </div>
        </>;
        return here
          ? <button key={st.n} onClick={onStart} className="flex w-full items-center gap-3 rounded-2xl bg-mint p-3 text-left text-white shadow-card active:translate-y-[1px]">
              {body}<span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-mint-dark">{T('Mulai ▶', 'Start ▶')}</span>
            </button>
          : <div key={st.n} className={`flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card ${past ? 'opacity-60' : ''}`}>{body}</div>;
      })}</div>
      {startCh > 1 && <p className="mt-3 rounded-2xl bg-lav-soft px-4 py-3 text-sm">💡 {T(`Anda mulai dari `, 'You start at ')}<span className="kr">챕터 {startCh}</span>{T('. Bab sebelumnya tetap bisa dibuka untuk mengulang.', '. Earlier chapters stay open for review.')}</p>}
    </>
  );
}
