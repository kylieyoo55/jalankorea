// Rencana belajar 2 tahun: 5 tahap, ditandai tempat mulai pelajar.
import { STAGES, START_DAY, stageGoal, weekOfDay, type Level, type Track } from '../../data/catalog';
import { Art } from '../../ui';
import { useText } from '../shared';

export default function PlanPreview({ track, level, daily }: { track: Track; level: Level; daily: number }) {
  const { T, t } = useText();
  const startWeek = weekOfDay(track, START_DAY[level]).w;
  return (
    <>
      <Art n="plan" cls="mx-auto mt-2 h-28" />
      <h1 className="pt-2 text-center text-[24px] font-bold leading-tight">{T('Rencana Belajar Anda', 'Your Study Plan')}</h1>
      <p className="text-center text-sm text-ink-soft">{T(`${daily} menit sehari · 104 minggu · lulus ujian tiap hari untuk lanjut`, `${daily} min a day · 104 weeks · pass each day's test to move on`)}</p>
      <div className="mt-4 space-y-2">{STAGES.map((st) => {
        const here = startWeek >= st.from && startWeek <= st.to; const past = startWeek > st.to;
        return (
          <div key={st.n} className={`flex items-center gap-3 rounded-2xl p-3 shadow-card ${here ? 'bg-mint text-white' : 'bg-white'} ${past ? 'opacity-60' : ''}`}>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${here ? 'bg-white text-mint-dark' : 'bg-cream text-ink-soft'}`}>{past ? '✓' : st.n}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">{t(st.name)} <span className={`text-xs font-normal ${here ? 'text-white/80' : 'text-ink-mute'}`}>· <span className="kr">챕터</span> {st.from}–{st.to}</span></p>
              <p className={`text-xs ${here ? 'text-white/90' : 'text-ink-soft'}`}>{t(stageGoal(st, track))}</p>
            </div>
            {here && <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[11px] font-bold text-mint-dark">{T('Mulai', 'Start')}</span>}
          </div>
        );
      })}</div>
      {START_DAY[level] > 1 && <p className="mt-3 rounded-2xl bg-lav-soft px-4 py-3 text-sm">💡 {T(`Anda mulai dari Hari ${START_DAY[level]}. Hari sebelumnya tetap bisa dibuka untuk mengulang.`, `You start at Day ${START_DAY[level]}. Earlier days stay open for review.`)}</p>}
    </>
  );
}
