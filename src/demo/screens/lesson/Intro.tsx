// Layar pembuka pelajaran: judul hari, karakter, tujuan, isi pelajaran.
import { dayLabel } from '../../data/catalog';
import type { Day } from '../../data/types';
import type { Item } from '../../logic/lesson';
import { isQuiz } from '../../logic/lesson';
import { Art, B, Ch, poseSrc, sceneAct, sceneFor, sceneSrc } from '../../ui';
import { useText } from '../shared';

export default function Intro({ day, items, resumed, onStart }: { day: Day; items: Item[]; resumed: boolean; onStart: () => void }) {
  const { s, T, t } = useText();
  const hasRadio = items.some((x) => x.kind === 'radioPlay');
  const scene = sceneFor(day); const a = sceneAct(scene);
  const cards = items.reduce((k, x) => k + (x.kind === 'card' ? 1 : x.kind === 'cards' ? x.cards.length : 0), 0);
  return (
    <>
      <div className="flex flex-1 flex-col pt-2 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-mint-dark"><span className="kr">{day.stage ? day.ko : dayLabel(s.track, day.n)}</span></p>
        <h1 className="mt-1 text-[24px] font-bold leading-tight">{t(day.title)}</h1>
        {!day.stage && <p className="kr text-ink-mute">{day.ko}</p>}
        <div className="relative mt-5 flex h-56 items-end justify-center overflow-hidden rounded-[28px] bg-gradient-to-b from-[#DDF0F4] to-[#F3EEE5] bg-cover bg-center" style={scene ? { backgroundImage: `url(${sceneSrc(scene)})` } : undefined}>
          {!scene && <Art n={day.cover ?? 'read'} cls="absolute left-4 top-4 h-20 w-20" />}
          <div className="flex items-end -space-x-6">{day.chars.slice(0, 3).map((c) => { const p = a && poseSrc(a, c); return p ? <img key={c} src={p} alt="" draggable={false} className="anim-float h-40 select-none object-contain" /> : <Ch key={c} c={c} cls="anim-float h-40" />; })}</div>
        </div>
        <div className="mt-4 rounded-2xl bg-white p-4 text-left shadow-card">
          <p className="text-[15px]">💬 {t(day.intro)}</p>
          <p className="mt-2 text-sm text-ink-soft">🎯 {t(day.goal)}</p>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs font-semibold text-ink-soft">
          {cards > 0 && <span className="rounded-full bg-mint-soft px-3 py-1">{cards} {T('kartu', 'cards')}</span>}
          <span className="rounded-full bg-peach-soft px-3 py-1">{items.filter(isQuiz).length} {T('kuis', 'quizzes')}</span>
          {hasRadio && <span className="rounded-full bg-lav-soft px-3 py-1">{s.track === 'life' ? 'Radio Korea' : 'Radio TOPIK'}</span>}
        </div>
      </div>
      <B onClick={onStart}>{resumed ? T('Lanjutkan', 'Continue') : T('Mulai', 'Start')}</B>
    </>
  );
}
